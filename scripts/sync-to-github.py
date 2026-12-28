#!/usr/bin/env python3
"""Sync board snapshot to GitHub repo Karyll-star/knowledge-network.
Usage: sync-to-github.py <board-export.json>
The export is artifact get_board output: {"data": {"entries": [...], "terms": [...]}} or bare data.
Writes data/board.json + public/data/board.json locally, uploads changed snapshot files via Contents API.
"""
import base64, hashlib, json, os, sys, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

REPO = "Karyll-star/knowledge-network"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STATE = os.path.join(ROOT, ".sync-state.json")

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        raise RuntimeError("redirect refused")

def call(method, path, body=None):
    req = urllib.request.Request(
        "https://api.github.com" + path, method=method,
        data=json.dumps(body).encode() if body is not None else None,
        headers={"Accept": "application/vnd.github+json", "Content-Type": "application/json"})
    add_surrogate_to_request(req, "custom.github", allowed_hosts=["api.github.com"])
    try:
        with urllib.request.build_opener(NoRedirect()).open(req, timeout=60) as r:
            return r.status, read_json_response(r)
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read().decode() or "{}")

def git_blob_sha(data_bytes):
    header = f"blob {len(data_bytes)}\0".encode()
    return hashlib.sha1(header + data_bytes).hexdigest()

def pull_first():
    """Pull user-side GitHub changes before pushing (standing rule 2026-12-28).
    State file records last-seen remote blob shas. A file is pulled only when
    remote changed since last sync and local did not; both-changed is reported
    as conflict and local is kept. Board snapshots are excluded (overwritten)."""
    state = {}
    if os.path.exists(STATE):
        with open(STATE, encoding="utf-8") as f:
            state = json.load(f)
    s, d = call("GET", f"/repos/{REPO}/git/trees/main?recursive=1")
    if s != 200:
        print("pull check failed", s); return []
    pulled, new_state = [], {}
    for t in d.get("tree", []):
        if t["type"] != "blob":
            continue
        new_state[t["path"]] = t["sha"]
        if t["path"] in ("data/board.json", "public/data/board.json"):
            continue
        p = os.path.join(ROOT, t["path"])
        local = None
        if os.path.exists(p):
            with open(p, "rb") as f:
                local = git_blob_sha(f.read())
        if local == t["sha"]:
            continue
        if state.get(t["path"]) == t["sha"]:
            continue  # remote unchanged; local edit wins, will push
        if local is not None and state.get(t["path"]) not in (None, local):
            print("CONFLICT both changed, keep local:", t["path"]); continue
        s2, d2 = call("GET", f"/repos/{REPO}/contents/{t['path']}")
        if s2 != 200:
            print("pull failed", t["path"], s2); continue
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "wb") as f:
            f.write(base64.b64decode(d2["content"]))
        pulled.append(t["path"]); print("pulled", t["path"])
    with open(STATE, "w", encoding="utf-8") as f:
        json.dump(new_state, f)
    return pulled

def main():
    pull_first()
    with open(sys.argv[1], encoding="utf-8") as f:
        raw = json.load(f)
    data = raw.get("data", raw)
    targets = (
        ("data/board.json", json.dumps(data, ensure_ascii=False, indent=1)),
        ("public/data/board.json", json.dumps(data, ensure_ascii=False, separators=(",", ":"))),
    )
    for rel, content in targets:
        p = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        content_bytes = content.encode("utf-8")
        with open(p, "wb") as f:
            f.write(content_bytes)
        s, d = call("GET", f"/repos/{REPO}/contents/{rel}")
        if s == 200 and d.get("sha") == git_blob_sha(content_bytes):
            print(rel, "unchanged")
            continue
        body = {"message": "sync board snapshot", "content": base64.b64encode(content_bytes).decode()}
        if s == 200:
            body["sha"] = d["sha"]
        s, d = call("PUT", f"/repos/{REPO}/contents/{rel}", body)
        print(rel, s)
        if s not in (200, 201):
            print(json.dumps(d)[:300]); return 1
    print("synced", len(data.get("entries", [])), "entries,", len(data.get("terms", [])), "terms")
    return 0

if __name__ == "__main__":
    sys.exit(main())
