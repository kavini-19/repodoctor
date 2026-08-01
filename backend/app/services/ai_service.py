"""Gemini AI service.

Generates structured health analysis for a GitHub repository, and powers the
contextual AI chat. Falls back gracefully to a heuristic demo analysis when no
API key is configured (clearly flagged in the UI).
"""
from __future__ import annotations

import json
import re
from typing import Any, Dict, List, Optional

from ..config import settings


class AIServiceError(Exception):
    pass


# ============================================================
# Prompt construction
# ============================================================
def _compress_repo_for_prompt(repo: Dict[str, Any]) -> str:
    """Render a focused text snapshot of the repo for the LLM."""
    lines: List[str] = []
    lines.append(f"# Repository: {repo.get('full_name', '')}")
    lines.append(f"Owner: {repo.get('owner', '')}")
    lines.append(f"Description: {repo.get('description', '(none)') or '(none)'}")
    lines.append(f"Primary language: {repo.get('primary_language', 'unknown')}")
    lines.append(
        f"Stars: {repo.get('stars', 0)} | Forks: {repo.get('forks', 0)} | "
        f"Open issues: {repo.get('open_issues', 0)} | Watchers: {repo.get('watchers', 0)}"
    )
    lines.append(f"Contributors: {repo.get('contributors_count', 0)}")
    lines.append(f"License: {repo.get('license') or 'None'}")
    lines.append(f"Default branch: {repo.get('default_branch', 'main')}")
    if repo.get("topics"):
        lines.append(f"Topics: {', '.join(repo['topics'])}")

    if repo.get("languages"):
        lang_str = ", ".join(
            f"{l['name']} ({l['percentage']}%)" for l in repo["languages"][:10]
        )
        lines.append(f"Languages: {lang_str}")

    # Folder structure - render as indented tree
    def render_tree(nodes: List[Dict[str, Any]], depth: int = 0, max_depth: int = 3) -> List[str]:
        out: List[str] = []
        if depth > max_depth:
            return out
        for n in nodes[:60]:
            prefix = "  " * depth + ("+ " if n.get("type") == "tree" else "- ")
            out.append(f"{prefix}{n['name']}")
            if n.get("type") == "tree" and n.get("children"):
                out.extend(render_tree(n["children"], depth + 1, max_depth))
        return out

    if repo.get("folder_structure"):
        lines.append("Folder structure:")
        lines.extend(render_tree(repo["folder_structure"]))

    # Recent commits
    if repo.get("commits"):
        lines.append("Recent commits:")
        for c in repo["commits"][:15]:
            lines.append(f"  [{c.get('sha', '')[:7]}] {c.get('message', '')[:80]} ({c.get('author', '')})")

    # README excerpt
    if repo.get("readme"):
        readme_excerpt = repo["readme"][:5000]
        lines.append("README excerpt:")
        lines.append(readme_excerpt)

    return "\n".join(lines)


ANALYSIS_SYSTEM = """You are RepoDoctor, an expert software engineering lead performing a health check on a GitHub repository.
You analyze repository metadata, structure, languages, README, and commit history, then produce a structured health report.

You MUST respond with a SINGLE JSON object (no markdown fences, no commentary outside JSON) matching this schema:
{
  "summary": "2-3 sentence executive summary of what the repository is and its overall health.",
  "scores": {
    "overall": <0-100 integer>,
    "documentation": <0-100 integer>,
    "maintainability": <0-100 integer>,
    "security": <0-100 integer>,
    "activity": <0-100 integer>
  },
  "score_reasons": {
    "overall": "one short sentence",
    "documentation": "one short sentence",
    "maintainability": "one short sentence",
    "security": "one short sentence",
    "activity": "one short sentence"
  },
  "technologies": ["list of detected technologies/frameworks/tools"],
  "strengths": ["list of 3-5 concrete strengths"],
  "problems": [
    {
      "title": "short problem title",
      "description": "what is wrong",
      "why_it_matters": "impact on the project",
      "solution": "practical, actionable AI solution",
      "priority": "High|Medium|Low",
      "estimated_time": "e.g., '2-4 hours', '1-2 days'"
    }
  ],
  "checklist": [
    {"item": "best-practice statement", "done": true_or_false}
  ],
  "roadmap": [
    {
      "phase": "Phase 1: Immediate",
      "title": "short title",
      "items": ["actionable items"],
      "duration": "e.g., '1 week'"
    }
  ],
  "recommendations": ["3-6 actionable AI recommendations"],
  "future_scope": [
    {"feature": "name", "description": "what it does", "benefit": "value to user"}
  ]
}

Score guidelines:
- 90-100: Excellent, production-ready
- 75-89: Good, minor improvements needed
- 60-74: Fair, several issues
- 40-59: Poor, needs significant work
- 0-39: Critical issues

Be concrete and specific to THIS repository. Do not give generic advice."""


# ============================================================
# Gemini client
# ============================================================
def _get_model():
    if not settings.has_gemini:
        return None
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.gemini_api_key)
        return genai.GenerativeModel(
            settings.gemini_model,
            system_instruction=ANALYSIS_SYSTEM,
            generation_config={
                "temperature": 0.4,
                "top_p": 0.9,
                "max_output_tokens": 4096,
            },
        )
    except Exception as e:
        raise AIServiceError(f"Failed to initialize Gemini: {e}")


def _extract_json(text: str) -> Dict[str, Any]:
    """Extract a JSON object from possibly-noisy LLM output."""
    text = text.strip()
    # Strip markdown fences
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    # Find first { and last }
    start = text.find("{")
    end = text.rfind("}")
    if start == -1 or end == -1 or end < start:
        raise AIServiceError("No JSON object found in AI response")
    candidate = text[start : end + 1]
    try:
        return json.loads(candidate)
    except json.JSONDecodeError:
        # Try a permissive cleanup
        candidate = re.sub(r",\s*([}\]])", r"\1", candidate)  # trailing commas
        try:
            return json.loads(candidate)
        except json.JSONDecodeError as e:
            raise AIServiceError(f"Invalid JSON from AI: {e}")


def _clamp_scores(analysis: Dict[str, Any]) -> Dict[str, Any]:
    scores = analysis.get("scores", {}) or {}
    for k in ("overall", "documentation", "maintainability", "security", "activity"):
        v = scores.get(k, 0)
        try:
            v = int(v)
        except (TypeError, ValueError):
            v = 0
        scores[k] = max(0, min(100, v))
    analysis["scores"] = scores
    return analysis


def _normalize_analysis(raw: Dict[str, Any], repo: Dict[str, Any]) -> Dict[str, Any]:
    """Ensure all expected keys exist."""
    raw = _clamp_scores(raw)
    raw.setdefault("summary", "No summary available.")
    raw.setdefault("score_reasons", {})
    raw.setdefault("technologies", [])
    raw.setdefault("strengths", [])
    raw.setdefault("problems", [])
    raw.setdefault("checklist", [])
    raw.setdefault("roadmap", [])
    raw.setdefault("recommendations", [])
    raw.setdefault("future_scope", [])

    # Ensure each problem has all fields
    norm_problems = []
    for p in raw["problems"]:
        if not isinstance(p, dict):
            continue
        norm_problems.append({
            "title": str(p.get("title", "Untitled problem")),
            "description": str(p.get("description", "")),
            "why_it_matters": str(p.get("why_it_matters", "")),
            "solution": str(p.get("solution", "")),
            "priority": str(p.get("priority", "Medium")).capitalize(),
            "estimated_time": str(p.get("estimated_time", "N/A")),
        })
    raw["problems"] = norm_problems[:8]

    # Ensure checklist items
    norm_checklist = []
    for c in raw["checklist"]:
        if isinstance(c, dict):
            norm_checklist.append({
                "item": str(c.get("item", "")),
                "done": bool(c.get("done", False)),
            })
        elif isinstance(c, str):
            norm_checklist.append({"item": c, "done": False})
    raw["checklist"] = norm_checklist

    # Normalize roadmap
    norm_roadmap = []
    for r in raw["roadmap"]:
        if not isinstance(r, dict):
            continue
        items = r.get("items", [])
        if isinstance(items, str):
            items = [items]
        norm_roadmap.append({
            "phase": str(r.get("phase", "Phase")),
            "title": str(r.get("title", "")),
            "items": [str(i) for i in items],
            "duration": str(r.get("duration", "")),
        })
    raw["roadmap"] = norm_roadmap

    # Future scope defaults
    if not raw["future_scope"]:
        raw["future_scope"] = [
            {"feature": "Pull Request Review", "description": "AI-assisted PR review with suggestions", "benefit": "Catch issues before merge"},
            {"feature": "Security Vulnerability Detection", "description": "Automated CVE scanning", "benefit": "Reduce security risk"},
            {"feature": "Code Smell Detection", "description": "Identify code smells and anti-patterns", "benefit": "Improve maintainability"},
            {"feature": "Change Impact Analysis", "description": "Predict impact of changes", "benefit": "Safer refactors"},
            {"feature": "Automatic Test Case Suggestions", "description": "AI-generated test cases", "benefit": "Better coverage"},
            {"feature": "Technical Debt Tracking", "description": "Track and prioritize tech debt", "benefit": "Sustainable velocity"},
            {"feature": "CI/CD Recommendations", "description": "Optimize pipeline", "benefit": "Faster, safer releases"},
            {"feature": "Multi-Repository Comparison", "description": "Compare health across repos", "benefit": "Portfolio insights"},
        ]

    return raw


def analyze_repository(repo: Dict[str, Any]) -> Dict[str, Any]:
    """Run the AI analysis. Falls back to demo mode if no key."""
    if not settings.has_gemini:
        from .demo_service import generate_demo_analysis
        return generate_demo_analysis(repo)

    try:
        model = _get_model()
        prompt = (
            "Analyze the following GitHub repository and respond with the JSON health report.\n\n"
            + _compress_repo_for_prompt(repo)
        )
        resp = model.generate_content(prompt)
        text = resp.text if hasattr(resp, "text") else str(resp)
        raw = _extract_json(text)
        return _normalize_analysis(raw, repo)
    except AIServiceError:
        raise
    except Exception as e:
        # On any AI failure, fall back to demo analysis (clearly flagged)
        from .demo_service import generate_demo_analysis
        demo = generate_demo_analysis(repo)
        demo["_ai_error"] = str(e)
        demo["_fallback"] = True
        return demo


# ============================================================
# Chat
# ============================================================
CHAT_SYSTEM = """You are RepoDoctor AI, an expert engineering assistant.
The user has analyzed a specific GitHub repository and is asking you questions about it.
Use the repository metadata and analysis context provided below to give grounded, specific answers.
Be concrete, actionable, and concise. Use Markdown formatting (lists, code blocks, headings) where helpful.
If asked about something not in the context, say so and give general guidance.
"""


def _build_chat_context(repo: Dict[str, Any], analysis: Dict[str, Any]) -> str:
    lines = ["# Repository context", _compress_repo_for_prompt(repo)]
    lines.append("\n# AI Health Analysis")
    lines.append(f"Summary: {analysis.get('summary', '')}")
    scores = analysis.get("scores", {})
    lines.append(
        f"Scores: Overall={scores.get('overall',0)}, Docs={scores.get('documentation',0)}, "
        f"Maintainability={scores.get('maintainability',0)}, Security={scores.get('security',0)}, "
        f"Activity={scores.get('activity',0)}"
    )
    if analysis.get("strengths"):
        lines.append("Strengths: " + "; ".join(analysis["strengths"][:5]))
    if analysis.get("problems"):
        lines.append("Top problems:")
        for p in analysis["problems"][:5]:
            lines.append(f"  - [{p.get('priority','?')}] {p.get('title','')}: {p.get('solution','')}")
    if analysis.get("recommendations"):
        lines.append("Recommendations: " + "; ".join(analysis["recommendations"][:5]))
    return "\n".join(lines)


def chat_with_repo(
    repo: Dict[str, Any],
    analysis: Dict[str, Any],
    message: str,
    history: Optional[List[Dict[str, str]]] = None,
) -> str:
    """Run a chat turn. Falls back to a heuristic reply if no Gemini key."""
    if not settings.has_gemini:
        return _demo_chat_reply(repo, analysis, message)

    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel(
            settings.gemini_model,
            system_instruction=CHAT_SYSTEM,
            generation_config={"temperature": 0.5, "max_output_tokens": 1500},
        )

        context = _build_chat_context(repo, analysis)
        convo = model.start_chat()
        convo.send_message(f"Context for this conversation:\n{context}")
        # Replay history
        for h in (history or [])[-6:]:
            role = h.get("role", "user")
            content = h.get("content", "")
            if role == "user" and content:
                convo.send_message(content)
        resp = convo.send_message(message)
        return resp.text if hasattr(resp, "text") else str(resp)
    except Exception as e:
        return _demo_chat_reply(repo, analysis, message, error=str(e))


# ============================================================
# Demo fallback (no API key)
# ============================================================
def _demo_chat_reply(
    repo: Dict[str, Any],
    analysis: Dict[str, Any],
    message: str,
    error: Optional[str] = None,
) -> str:
    msg = (message or "").lower()
    full = repo.get("full_name", "this repository")
    scores = analysis.get("scores", {})
    overall = scores.get("overall", 0)

    if "explain" in msg and ("repo" in msg or "project" in msg or "this" in msg):
        return (
            f"## About {full}\n\n"
            f"{analysis.get('summary', 'No summary available.')}\n\n"
            f"**Owner:** {repo.get('owner','')}\n\n"
            f"**Primary language:** {repo.get('primary_language','unknown')}\n\n"
            f"**Health score:** {overall}/100\n\n"
            f"**Open issues:** {repo.get('open_issues',0)} | **Stars:** {repo.get('stars',0)} | "
            f"**Forks:** {repo.get('forks',0)} | **Contributors:** {repo.get('contributors_count',0)}\n\n"
            + ("*Note: AI chat is running in demo mode. Set GEMINI_API_KEY for full AI responses.*\n" if not error else f"*AI error: {error}. Showing demo reply.*\n")
        )
    if "fix first" in msg or "first" in msg and "fix" in msg:
        problems = analysis.get("problems", [])
        if problems:
            high = next((p for p in problems if p.get("priority") == "High"), problems[0])
            return (
                f"## What to fix first\n\n"
                f"**{high.get('title','')}** (priority: {high.get('priority','Medium')})\n\n"
                f"{high.get('why_it_matters','')}\n\n"
                f"**Suggested action:** {high.get('solution','')}\n\n"
                f"**Estimated time:** {high.get('estimated_time','N/A')}\n"
            )
        return "No problems detected in the analysis."
    if "improve" in msg or "production" in msg:
        recs = analysis.get("recommendations", [])
        return (
            "## Improvement recommendations\n\n"
            + "\n".join(f"- {r}" for r in recs[:6])
            + "\n\n*Demo mode: configure GEMINI_API_KEY for personalized AI advice.*"
        )
    if "folder" in msg or "structure" in msg or "architecture" in msg:
        return (
            f"## Folder structure of {full}\n\n"
            f"The repository contains {len(repo.get('folder_structure',[]))} top-level entries. "
            f"A well-organized project typically separates source, tests, docs, and configuration. "
            f"Review the folder tree on the dashboard for specifics, and consider:\n\n"
            f"- Grouping by feature/domain (not by file type)\n"
            f"- Separating `src/`, `tests/`, `docs/`, `config/`\n"
            f"- Using a top-level README and CONTRIBUTING.md\n"
        )
    # Generic fallback
    return (
        f"**Demo reply for {full}**\n\n"
        f"I see your question: \"{message}\"\n\n"
        f"Health score: **{overall}/100**. "
        f"{analysis.get('summary','')}\n\n"
        f"*Configure GEMINI_API_KEY in the backend .env to enable full AI chat responses.*"
    )
