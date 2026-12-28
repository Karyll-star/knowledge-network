#!/usr/bin/env python3
"""Sync board snapshot to GitHub repo Karyll-star/knowledge-network.
Usage: sync-to-github.py <board-export.json>
The export is artifact get_board output: {"data": {"entries": [...], "terms": [...]}} or bare data.
Writes data/board.json + public/data/board.json locally, uploads changed snapshot files via Contents API.
"""
import base64, json, os, sys, urllib.request, urllib.error
sys.path.insert(0, "/opt/muse/skills/custom-connector-setup/bin")
from dynamic_credentials import add_surrogate_to_request, read_json_response

REPO = "Karyll-star/knowledge-network"
ROOT = os.path.expanduser("~/workspace/knowledge-network")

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

def main():
    with open(sys.argv[1]) as f:
        raw = json.load(f)
    data = raw.get("data", raw)
    snapshot = json.dumps(data, ensure_ascii=False, indent=1)
    for rel in ("data/board.json", "public/data/board.json"):
        p = os.path.join(ROOT, rel)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        with open(p, "w") as f:
            f.write(snapshot)
        s, d = call("GET", f"/repos/{REPO}/contents/{rel}")
        body = {"message": "sync board snapshot", "content": base64.b64encode(snapshot.encode()).decode()}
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
