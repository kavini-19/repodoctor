"""Heuristic demo analysis - used when no Gemini API key is configured.

Produces a fully-formed analysis using only repo metadata, so the user can
explore every feature of the app without any external AI dependency.
"""
from __future__ import annotations

from typing import Any, Dict, List


def _score_docs(repo: Dict[str, Any]) -> int:
    score = 0
    if repo.get("readme_length", 0) > 500:
        score += 40
    elif repo.get("readme_length", 0) > 100:
        score += 25
    elif repo.get("readme_length", 0) > 0:
        score += 10
    if repo.get("description"):
        score += 15
    if repo.get("homepage"):
        score += 10
    if repo.get("topics"):
        score += min(20, len(repo["topics"]) * 5)
    if repo.get("license"):
        score += 15
    return min(100, score)


def _score_maintainability(repo: Dict[str, Any]) -> int:
    score = 50
    # Languages: more languages can mean more complexity
    n_langs = len(repo.get("languages", []))
    if n_langs <= 3:
        score += 15
    elif n_langs <= 6:
        score += 5
    else:
        score -= 10
    # Folder organization
    top = repo.get("folder_structure", [])
    has_tests = any(
        "test" in (n.get("name", "").lower()) for n in top
    )
    has_docs = any(
        n.get("name", "").lower() in ("docs", "doc", "documentation") for n in top
    )
    has_ci = any(
        n.get("name", "").lower() == ".github" for n in top
    )
    if has_tests:
        score += 15
    if has_docs:
        score += 10
    if has_ci:
        score += 10
    # Too many open issues is bad
    open_issues = repo.get("open_issues", 0)
    if open_issues > 200:
        score -= 15
    elif open_issues > 50:
        score -= 5
    return max(0, min(100, score))


def _score_security(repo: Dict[str, Any]) -> int:
    score = 55
    if repo.get("license"):
        score += 10
    if not repo.get("disabled"):
        score += 10
    if not repo.get("archived"):
        score += 10
    top = repo.get("folder_structure", [])
    has_github = any(n.get("name", "").lower() == ".github" for n in top)
    if has_github:
        score += 15
    return max(0, min(100, score))


def _score_activity(repo: Dict[str, Any]) -> int:
    commits = repo.get("commits_count", 0)
    contributors = repo.get("contributors_count", 0)
    score = 30
    if commits >= 30:
        score += 30
    elif commits >= 10:
        score += 20
    elif commits >= 3:
        score += 10
    if contributors >= 10:
        score += 25
    elif contributors >= 3:
        score += 15
    elif contributors >= 1:
        score += 5
    # Recent push
    pushed = repo.get("pushed_at") or ""
    if pushed:
        # ISO date - if year > current-1, active
        year_str = pushed[:4]
        try:
            y = int(year_str)
            if y >= 2024:
                score += 15
            elif y >= 2022:
                score += 5
        except ValueError:
            pass
    return max(0, min(100, score))


def _detect_technologies(repo: Dict[str, Any]) -> List[str]:
    techs = []
    lang_map = {l["name"]: l["percentage"] for l in repo.get("languages", [])}
    for lang in lang_map:
        techs.append(lang)

    # Detect frameworks from file names
    tree = repo.get("folder_structure", [])
    all_names = " ".join(_flatten_names(tree)).lower()
    pkg_files = {
        "package.json": "Node.js / npm",
        "requirements.txt": "Python (pip)",
        "pyproject.toml": "Python (Poetry/PEP 517)",
        "go.mod": "Go modules",
        "Cargo.toml": "Rust (Cargo)",
        "pom.xml": "Java (Maven)",
        "build.gradle": "Java (Gradle)",
        "Gemfile": "Ruby (Bundler)",
        "composer.json": "PHP (Composer)",
        "Dockerfile": "Docker",
        "docker-compose.yml": "Docker Compose",
        ".github": "GitHub Actions",
    }
    for fname, label in pkg_files.items():
        if fname.replace(".yml", "") in all_names or fname in all_names:
            techs.append(label)
    # Dedup
    seen = set()
    out = []
    for t in techs:
        if t and t not in seen:
            seen.add(t)
            out.append(t)
    return out[:15]


def _flatten_names(nodes: List[Dict[str, Any]]) -> List[str]:
    out = []
    for n in nodes:
        out.append(n.get("name", ""))
        if n.get("children"):
            out.extend(_flatten_names(n["children"]))
    return out


def _build_problems(repo: Dict[str, Any], scores: Dict[str, int]) -> List[Dict[str, Any]]:
    problems = []

    if scores["documentation"] < 60:
        problems.append({
            "title": "Documentation needs improvement",
            "description": f"README is {repo.get('readme_length', 0)} characters, which may be insufficient for new contributors.",
            "why_it_matters": "Poor documentation raises the barrier for new contributors and makes onboarding harder.",
            "solution": "Expand the README with installation, usage, contributing, and examples sections. Add diagrams or screenshots.",
            "priority": "High" if scores["documentation"] < 40 else "Medium",
            "estimated_time": "2-4 hours",
        })

    if not repo.get("license"):
        problems.append({
            "title": "No license declared",
            "description": "The repository does not include a LICENSE file.",
            "why_it_matters": "Without a license, others cannot legally use, modify, or distribute your code.",
            "solution": "Add a LICENSE file (MIT or Apache 2.0 are good defaults). GitHub can generate one for you.",
            "priority": "High",
            "estimated_time": "15 minutes",
        })

    top = repo.get("folder_structure", [])
    top_names = {n.get("name", "").lower() for n in top}
    has_tests_dir = any("test" in n for n in top_names)
    if not has_tests_dir:
        problems.append({
            "title": "No visible test directory",
            "description": "No top-level tests/ or __tests__ directory was detected.",
            "why_it_matters": "Without tests, regressions are easy to introduce and refactoring is risky.",
            "solution": "Add a tests/ directory with unit and integration tests. Aim for >70% coverage on critical paths.",
            "priority": "High",
            "estimated_time": "1-3 days",
        })

    if not any(n == ".github" for n in top_names):
        problems.append({
            "title": "No CI/CD configuration",
            "description": "No .github/workflows directory found.",
            "why_it_matters": "Without CI, broken code can be merged to main unnoticed.",
            "solution": "Add a GitHub Actions workflow that runs tests and linting on every PR.",
            "priority": "Medium",
            "estimated_time": "2-4 hours",
        })

    if repo.get("open_issues", 0) > 50:
        problems.append({
            "title": f"High open issue count ({repo.get('open_issues')})",
            "description": "There are many open issues, suggesting the backlog is growing faster than triage.",
            "why_it_matters": "A large open-issue count discourages new contributors and signals slow maintenance.",
            "solution": "Triage issues weekly: close stale ones, label by priority, and assign owners.",
            "priority": "Medium",
            "estimated_time": "Ongoing (1h/week)",
        })

    if repo.get("contributors_count", 0) <= 1:
        problems.append({
            "title": "Bus factor of 1",
            "description": "Only one contributor was detected.",
            "why_it_matters": "Single-maintainer projects are fragile - the project stalls if the maintainer leaves.",
            "solution": "Add a CONTRIBUTING.md, document the architecture, and actively recruit co-maintainers.",
            "priority": "Medium",
            "estimated_time": "1 week",
        })

    if not problems:
        problems.append({
            "title": "Minor: Add examples directory",
            "description": "Examples make it easier for new users to get started.",
            "why_it_matters": "Examples reduce time-to-first-success for new users.",
            "solution": "Create an examples/ directory with 2-3 small, well-commented examples.",
            "priority": "Low",
            "estimated_time": "1-2 hours",
        })

    return problems[:5]


def _build_checklist(repo: Dict[str, Any]) -> List[Dict[str, Any]]:
    top = repo.get("folder_structure", [])
    top_names = {n.get("name", "").lower() for n in top}
    return [
        {"item": "Has a README", "done": repo.get("readme_length", 0) > 100},
        {"item": "Has a LICENSE", "done": bool(repo.get("license"))},
        {"item": "Has a tests directory", "done": any("test" in n for n in top_names)},
        {"item": "Has CI/CD (.github)", "done": ".github" in top_names},
        {"item": "Has docs directory", "done": any(n in ("docs", "doc") for n in top_names)},
        {"item": "Has CONTRIBUTING.md", "done": "contributing.md" in top_names},
        {"item": "Has CODE_OF_CONDUCT.md", "done": "code_of_conduct.md" in top_names},
        {"item": "Has CHANGELOG.md", "done": "changelog.md" in top_names},
        {"item": "Has description set", "done": bool(repo.get("description"))},
        {"item": "Has topics set", "done": bool(repo.get("topics"))},
        {"item": "Has homepage set", "done": bool(repo.get("homepage"))},
        {"item": "Recently pushed", "done": (repo.get("pushed_at") or "")[:4] in ("2024", "2025", "2026")},
    ]


def _build_roadmap(scores: Dict[str, int], repo: Dict[str, Any]) -> List[Dict[str, Any]]:
    return [
        {
            "phase": "Phase 1: Immediate (Week 1)",
            "title": "Quick wins",
            "items": [
                "Add or fix LICENSE if missing",
                "Improve README with installation and usage sections",
                "Triage open issues and close stale ones",
            ],
            "duration": "3-5 days",
        },
        {
            "phase": "Phase 2: Short-term (Weeks 2-4)",
            "title": "Test & CI foundation",
            "items": [
                "Add unit tests for critical paths",
                "Set up GitHub Actions CI workflow",
                "Add code linting (ESLint, ruff, etc.)",
            ],
            "duration": "2-4 weeks",
        },
        {
            "phase": "Phase 3: Medium-term (Months 2-3)",
            "title": "Documentation & quality",
            "items": [
                "Write CONTRIBUTING.md and CODE_OF_CONDUCT.md",
                "Add inline API documentation",
                "Set up Dependabot for dependency updates",
            ],
            "duration": "1-2 months",
        },
        {
            "phase": "Phase 4: Long-term (Months 3+)",
            "title": "Scale & sustainability",
            "items": [
                "Recruit additional maintainers",
                "Define a release process and versioning",
                "Add performance benchmarks and monitoring",
            ],
            "duration": "Ongoing",
        },
    ]


def generate_demo_analysis(repo: Dict[str, Any]) -> Dict[str, Any]:
    """Generate a fully-formed analysis using only heuristics."""
    scores = {
        "documentation": _score_docs(repo),
        "maintainability": _score_maintainability(repo),
        "security": _score_security(repo),
        "activity": _score_activity(repo),
    }
    scores["overall"] = round(
        sum(scores.values()) / 4
    )

    score_reasons = {
        "overall": f"Composite of documentation, maintainability, security, and activity scores.",
        "documentation": (
            f"README length: {repo.get('readme_length',0)} chars; "
            f"license: {'yes' if repo.get('license') else 'no'}; topics: {len(repo.get('topics',[]))}."
        ),
        "maintainability": (
            f"{len(repo.get('languages',[]))} languages detected; "
            f"{'tests directory found' if any('test' in n.get('name','').lower() for n in repo.get('folder_structure',[])) else 'no tests directory'}."
        ),
        "security": (
            f"License: {repo.get('license') or 'none'}; archived: {repo.get('archived')}; disabled: {repo.get('disabled')}."
        ),
        "activity": (
            f"{repo.get('commits_count',0)} recent commits; "
            f"{repo.get('contributors_count',0)} contributors; last push: {(repo.get('pushed_at') or '')[:10]}."
        ),
    }

    summary = (
        f"{repo.get('full_name','This repository')} is a "
        f"{repo.get('primary_language','mixed-language')} project with "
        f"{repo.get('stars',0)} stars, {repo.get('forks',0)} forks, and "
        f"{repo.get('contributors_count',0)} contributors. "
        f"It has a health score of {scores['overall']}/100, indicating "
        f"{'excellent' if scores['overall']>=80 else 'good' if scores['overall']>=60 else 'fair' if scores['overall']>=40 else 'poor'} health. "
        f"The {repo.get('license') or 'unlicensed'} repository has {repo.get('open_issues',0)} open issues."
    )

    strengths = []
    if repo.get("stars", 0) >= 100:
        strengths.append(f"Strong community interest ({repo['stars']} stars)")
    if repo.get("contributors_count", 0) >= 3:
        strengths.append(f"Active contributor base ({repo['contributors_count']} contributors)")
    if repo.get("license"):
        strengths.append(f"Clear licensing ({repo['license']})")
    if repo.get("readme_length", 0) > 1000:
        strengths.append("Comprehensive README documentation")
    if scores["activity"] >= 70:
        strengths.append("Recent commit activity")
    if not strengths:
        strengths.append("Public and accessible on GitHub")
        strengths.append("Has a description set" if repo.get("description") else "Located on GitHub")

    return {
        "summary": summary,
        "scores": scores,
        "score_reasons": score_reasons,
        "technologies": _detect_technologies(repo),
        "strengths": strengths[:5],
        "problems": _build_problems(repo, scores),
        "checklist": _build_checklist(repo),
        "roadmap": _build_roadmap(scores, repo),
        "recommendations": [
            "Expand the README with clear installation and usage sections",
            "Add unit tests for critical code paths and integrate them into CI",
            "Set up GitHub Actions to run tests on every pull request",
            "Add a CONTRIBUTING.md to guide new contributors",
            "Enable Dependabot to keep dependencies up-to-date",
            "Tag releases with semantic versioning (v1.0.0)",
        ],
        "future_scope": [
            {"feature": "Pull Request Review", "description": "AI-assisted PR review with suggestions", "benefit": "Catch issues before merge"},
            {"feature": "Security Vulnerability Detection", "description": "Automated CVE scanning", "benefit": "Reduce security risk"},
            {"feature": "Code Smell Detection", "description": "Identify code smells and anti-patterns", "benefit": "Improve maintainability"},
            {"feature": "Change Impact Analysis", "description": "Predict impact of changes", "benefit": "Safer refactors"},
            {"feature": "Automatic Test Case Suggestions", "description": "AI-generated test cases", "benefit": "Better coverage"},
            {"feature": "Technical Debt Tracking", "description": "Track and prioritize tech debt", "benefit": "Sustainable velocity"},
            {"feature": "CI/CD Recommendations", "description": "Optimize pipeline", "benefit": "Faster, safer releases"},
            {"feature": "Multi-Repository Comparison", "description": "Compare health across repos", "benefit": "Portfolio insights"},
        ],
        "_demo": True,
    }
