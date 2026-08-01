"""GitHub REST API service.

Fetches comprehensive repository metadata in parallel:
  - Repository details (name, owner, description, stars, forks, license, etc.)
  - Languages
  - Contributors
  - README
  - Folder structure (recursive tree, depth-limited)
  - Recent commits

Handles rate-limit errors with a dedicated exception that the API layer
converts into a 429 with a helpful message.
"""
from __future__ import annotations

import asyncio
import re
from typing import Any, Dict, List, Optional, Tuple

import httpx

from ..config import settings

GITHUB_API = "https://api.github.com"
GITHUB_VERSION = "2022-11-28"


class GitHubError(Exception):
    """Base GitHub service error."""

    def __init__(self, message: str, status_code: int = 400):
        super().__init__(message)
        self.message = message
        self.status_code = status_code


class RateLimitError(GitHubError):
    def __init__(self, message: str = "GitHub API rate limit exceeded"):
        super().__init__(message, status_code=429)


class RepoNotFoundError(GitHubError):
    def __init__(self, repo: str):
        super().__init__(f"Repository '{repo}' not found or is private.", status_code=404)


# ------------------------------------------------------------
# URL parsing
# ------------------------------------------------------------
_REPO_URL_RE = re.compile(
    r"^https?://github\.com/(?P<owner>[^/\s]+)/(?P<repo>[^/\s#?]+?)(?:\.git)?/?(?:[?#].*)?$",
    re.IGNORECASE,
)


def parse_repo_url(url: str) -> Tuple[str, str]:
    """Return (owner, repo) from a GitHub URL or 'owner/repo' string."""
    url = (url or "").strip()
    if not url:
        raise GitHubError("Repository URL is required.", 400)
    m = _REPO_URL_RE.match(url)
    if m:
        return m.group("owner"), m.group("repo")
    # owner/repo shortcut
    short = re.match(r"^([A-Za-z0-9_.\-]+)/([A-Za-z0-9_.\-]+?)(?:\.git)?$", url)
    if short:
        return short.group(1), short.group(2)
    raise GitHubError(
        "Invalid GitHub URL. Expected format: https://github.com/owner/repo", 400
    )


# ------------------------------------------------------------
# HTTP client
# ------------------------------------------------------------
def _headers() -> Dict[str, str]:
    h = {
        "Accept": "application/vnd.github+json",
        "X-GitHub-Api-Version": GITHUB_VERSION,
        "User-Agent": "RepoDoctor-AI/1.0",
    }
    if settings.github_token:
        h["Authorization"] = f"Bearer {settings.github_token}"
    return h


def _check_response(resp: httpx.Response) -> None:
    if resp.status_code == 404:
        raise RepoNotFoundError("the repository")
    if resp.status_code == 403:
        # Could be rate limit or private repo
        remaining = resp.headers.get("X-RateLimit-Remaining")
        if remaining == "0":
            reset = resp.headers.get("X-RateLimit-Reset")
            msg = "GitHub API rate limit exceeded."
            if reset:
                try:
                    import time
                    wait = max(0, int(reset) - int(time.time()))
                    mins, secs = divmod(wait, 60)
                    msg += f" Resets in {mins}m {secs}s. Add a GITHUB_TOKEN to raise the limit to 5000/hour."
                except Exception:
                    pass
            raise RateLimitError(msg)
        raise GitHubError("GitHub API access forbidden (possibly a private repo).", 403)
    if resp.status_code == 429:
        raise RateLimitError()
    if resp.status_code >= 400:
        try:
            data = resp.json()
            msg = data.get("message", "GitHub API error")
        except Exception:
            msg = "GitHub API error"
        raise GitHubError(f"GitHub API error ({resp.status_code}): {msg}", resp.status_code)


# ------------------------------------------------------------
# Fetchers
# ------------------------------------------------------------
async def _get(client: httpx.AsyncClient, path: str, **params) -> Any:
    url = f"{GITHUB_API}{path}"
    resp = await client.get(url, headers=_headers(), params=params)
    _check_response(resp)
    if resp.status_code == 204 or not resp.content:
        return None
    return resp.json()


async def fetch_repo_meta(client: httpx.AsyncClient, owner: str, repo: str) -> Dict[str, Any]:
    data = await _get(client, f"/repos/{owner}/{repo}")
    return {
        "name": data.get("name", repo),
        "full_name": data.get("full_name", f"{owner}/{repo}"),
        "owner": data.get("owner", {}).get("login", owner),
        "owner_avatar": data.get("owner", {}).get("avatar_url", ""),
        "description": data.get("description") or "",
        "html_url": data.get("html_url", f"https://github.com/{owner}/{repo}"),
        "homepage": data.get("homepage") or "",
        "stars": data.get("stargazers_count", 0),
        "forks": data.get("forks_count", 0),
        "watchers": data.get("watchers_count", 0),
        "open_issues": data.get("open_issues_count", 0),
        "default_branch": data.get("default_branch", "main"),
        "license": (data.get("license") or {}).get("name") if data.get("license") else None,
        "topics": data.get("topics", []) or [],
        "language": data.get("language"),
        "created_at": data.get("created_at"),
        "updated_at": data.get("updated_at"),
        "pushed_at": data.get("pushed_at"),
        "size": data.get("size", 0),
        "archived": data.get("archived", False),
        "disabled": data.get("disabled", False),
    }


async def fetch_languages(client: httpx.AsyncClient, owner: str, repo: str) -> Dict[str, int]:
    return await _get(client, f"/repos/{owner}/{repo}/languages")


async def fetch_contributors(client: httpx.AsyncClient, owner: str, repo: str) -> List[Dict[str, Any]]:
    data = await _get(client, f"/repos/{owner}/{repo}/contributors", per_page=30)
    out = []
    for c in data or []:
        out.append({
            "login": c.get("login", ""),
            "avatar": c.get("avatar_url", ""),
            "html_url": c.get("html_url", ""),
            "contributions": c.get("contributions", 0),
        })
    return out


async def fetch_readme(client: httpx.AsyncClient, owner: str, repo: str) -> str:
    headers = {**_headers(), "Accept": "application/vnd.github.raw"}
    url = f"{GITHUB_API}/repos/{owner}/{repo}/readme"
    resp = await client.get(url, headers=headers)
    if resp.status_code == 404:
        return ""
    _check_response(resp)
    return resp.text or ""


async def fetch_tree(client: httpx.AsyncClient, owner: str, repo: str, branch: str) -> Dict[str, Any]:
    try:
        data = await _get(
            client, f"/repos/{owner}/{repo}/git/trees/{branch}", recursive="1"
        )
    except GitHubError:
        # Fallback to contents endpoint (paginated less efficient)
        return {"tree": [], "truncated": True}
    tree = data.get("tree", []) if data else []
    return {"tree": tree, "truncated": data.get("truncated", False) if data else False}


def _build_folder_structure(tree: List[Dict[str, Any]], max_items: int = 200) -> List[Dict[str, Any]]:
    """Convert flat GitHub tree into a nested folder structure (depth-limited)."""
    # Sort by path
    paths = []
    for item in tree:
        if item.get("type") not in ("blob", "tree"):
            continue
        paths.append((item["path"], item["type"]))
    paths.sort(key=lambda x: x[0])

    root: Dict[str, Any] = {"name": "root", "type": "tree", "children": []}
    count = 0
    for path, item_type in paths:
        if count >= max_items:
            break
        parts = path.split("/")
        node = root
        for i, part in enumerate(parts):
            is_last = i == len(parts) - 1
            children = node.setdefault("children", [])
            existing = next((c for c in children if c["name"] == part), None)
            if existing:
                node = existing
            elif is_last:
                children.append({
                    "name": part,
                    "type": item_type,
                    "path": path,
                })
                count += 1
                break
            else:
                # Intermediate folder, doesn't exist yet
                new_node = {
                    "name": part,
                    "type": "tree",
                    "path": "/".join(parts[: i + 1]),
                    "children": [],
                }
                children.append(new_node)
                node = new_node
    return root.get("children", [])


async def fetch_commits(client: httpx.AsyncClient, owner: str, repo: str, per_page: int = 30) -> List[Dict[str, Any]]:
    data = await _get(client, f"/repos/{owner}/{repo}/commits", per_page=per_page)
    out = []
    for c in data or []:
        commit = c.get("commit", {})
        author = commit.get("author", {}) or {}
        out.append({
            "sha": c.get("sha", "")[:7],
            "message": (commit.get("message") or "").split("\n")[0][:160],
            "author": author.get("name") or (c.get("author") or {}).get("login", "unknown"),
            "date": author.get("date"),
            "html_url": c.get("html_url", ""),
        })
    return out


# ------------------------------------------------------------
# Public API
# ------------------------------------------------------------
async def get_repository_data(repo_url: str) -> Dict[str, Any]:
    owner, repo = parse_repo_url(repo_url)
    timeout = httpx.Timeout(20.0, connect=10.0)
    async with httpx.AsyncClient(timeout=timeout, follow_redirects=True) as client:
        meta_task = fetch_repo_meta(client, owner, repo)
        langs_task = fetch_languages(client, owner, repo)
        contribs_task = fetch_contributors(client, owner, repo)
        readme_task = fetch_readme(client, owner, repo)

        # Fetch meta first to learn the default branch for the tree
        meta = await meta_task
        branch = meta["default_branch"]
        tree_task = fetch_tree(client, owner, repo, branch)
        commits_task = fetch_commits(client, owner, repo)

        languages, contributors, readme, tree_data, commits = await asyncio.gather(
            langs_task, contribs_task, readme_task, tree_task, commits_task,
            return_exceptions=True,
        )

    # Re-raise exceptions for the critical meta-related ones
    for r in (languages, contributors, readme, tree_data, commits):
        if isinstance(r, RateLimitError):
            raise r
        if isinstance(r, RepoNotFoundError):
            raise r

    # Soft-fail the optional ones
    if isinstance(languages, Exception):
        languages = {}
    if isinstance(contributors, Exception):
        contributors = []
    if isinstance(readme, Exception):
        readme = ""
    if isinstance(commits, Exception):
        commits = []
    if isinstance(tree_data, Exception):
        tree_data = {"tree": [], "truncated": True}

    total_bytes = sum(languages.values()) if isinstance(languages, dict) else 0
    lang_dist = []
    if isinstance(languages, dict) and total_bytes > 0:
        for lang, b in sorted(languages.items(), key=lambda x: -x[1]):
            lang_dist.append({
                "name": lang,
                "bytes": b,
                "percentage": round(b * 100 / total_bytes, 1),
            })

    folder_structure = _build_folder_structure(tree_data.get("tree", []))

    # Prefer the canonical owner/name from the GitHub API response
    # (handles redirects like facebook/react -> react/react)
    canonical_owner = meta.get("owner") or owner
    canonical_name = meta.get("name") or repo

    return {
        **meta,
        "owner": canonical_owner,
        "repo": canonical_name,
        "languages": lang_dist,
        "primary_language": meta.get("language") or (lang_dist[0]["name"] if lang_dist else None),
        "contributors": contributors,
        "contributors_count": len(contributors),
        "readme": readme[:15000],  # Cap README size for AI context
        "readme_length": len(readme),
        "folder_structure": folder_structure,
        "tree_truncated": tree_data.get("truncated", False),
        "commits": commits,
        "commits_count": len(commits),
    }
