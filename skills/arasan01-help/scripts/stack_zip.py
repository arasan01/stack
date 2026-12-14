"""Plan and verify Stack ZIP installs. No network or account writes."""

import argparse
import hashlib
import json
import re
import sys
import tarfile
from pathlib import Path
from zipfile import BadZipFile, ZipFile, is_zipfile

INDEX = "skills/arasan01-help/references/release-index.json"
COMPAT = ".codex-plugin/plugin.json"
REQUIRED = {"plugin.json", "hooks/hooks.json", "assets/stack-icon.png",
            "skills/arasan01-help/SKILL.md", "skills/arasan01-mode/SKILL.md",
            "skills/arasan01-help/scripts/stack_zip.py"}


def require(ok, message):
    if not ok:
        raise ValueError(message)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def version(value):
    require(re.fullmatch(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)", value), "invalid version")
    return tuple(map(int, value.split(".")))


def read_files(path):
    files = {}

    def add(name, content):
        name = name.removeprefix("./")
        require(not {"", ".", ".."}.intersection(name.split("/")) and "\\" not in name
                and name not in files, f"unsafe or duplicate path: {name}")
        files[name] = content

    if is_zipfile(path):
        with ZipFile(path) as archive:
            for item in archive.infolist():
                if not item.is_dir():
                    require(item.external_attr >> 28 != 10, "ZIP links not allowed")
                    add(item.filename, archive.read(item))
    else:
        with tarfile.open(path, "r:gz") as archive:
            for item in archive:
                if not item.isdir():
                    require(item.isfile(), "unexpected archive entry")
                    add(item.name, archive.extractfile(item).read())
    return files


def payload(path):
    require(is_zipfile(path), "expected release ZIP")
    files = read_files(path)
    require(REQUIRED | {INDEX} <= files.keys() and COMPAT not in files, "incomplete release ZIP")
    index = json.loads(files[INDEX])
    require(index["files"] == {p: digest(b) for p, b in files.items() if p != INDEX}, "invalid payload hashes")
    manifest = json.loads(files["plugin.json"])
    version(manifest["version"])
    ext = manifest["extensions"]["com.openai"]
    ui = ext["interface"]
    require(manifest["name"] == "stack" and ext["hooks"] == "./hooks/hooks.json"
            and ui["category"] == "Productivity" and ui["displayName"] == "stack"
            and ui["developerName"] == "arasan01" and 0 < len(ui["shortDescription"]) <= 30
            and ui["logo"] == ui["composerIcon"] == "./assets/stack-icon.png", "invalid Stack metadata")
    return files, manifest, index["previous"]


def destination(plugin, scope):
    require(plugin["scope"] == scope and plugin["name"] == "stack"
            and re.fullmatch(r"(plugins?|Plugin)_[A-Za-z0-9_-]+", plugin["plugin_id"]),
            "unexpected Stack identity or scope")
    visibility = plugin["discoverability"]
    target = dict(scope=scope, discoverability=visibility)
    if scope == "WORKSPACE":
        require(visibility in ("PRIVATE", "UNLISTED", "LISTED")
                and isinstance(plugin.get("workspace_id"), str) and plugin["workspace_id"].strip(),
                "invalid workspace metadata")
        target["workspace_id"] = plugin["workspace_id"]
    else:
        require(scope == "USER" and visibility == "PRIVATE", "expected private personal stack")
    return target


def select(mode, pages):
    if isinstance(pages, dict):
        scope = "WORKSPACE"
        require(pages.keys() == {"scope", "ownership_confirmed", "owned_stack"}
                and pages["scope"] == scope and pages["ownership_confirmed"] is True
                and isinstance(pages["owned_stack"], list), "confirm your workspace Stack inventory")
        matches = pages["owned_stack"]
    else:
        scope = "USER"
        require(isinstance(pages, list) and pages
                and all(isinstance(p.get("plugins"), list) for p in pages)
                and all(p.get("next_cursor") for p in pages[:-1])
                and pages[-1].get("next_cursor", False) is None, "incomplete personal plugin listing")
        matches = [p for page in pages for p in page["plugins"] if p["name"] == "stack"]
    if mode == "install" or (mode == "sync" and not matches):
        require(not matches, "stack already exists")
        return None, dict(scope=scope, discoverability="PRIVATE")
    require(mode in ("sync", "update") and len(matches) == 1, "expected exactly one stack to update")
    return matches[0], destination(matches[0], scope)


def snapshot(state, path, target):
    plugin, release = state["plugin"], state["release"]
    require(destination(plugin, target["scope"]) == target, "archive destination changed")
    require(release["is_current"] is True and release["release_id"]
            and release["release_id"] == plugin["current_release_id"]
            and release["version"] == plugin["version"], "stale archive")
    files = read_files(path)
    manifest = json.loads(files["plugin.json"])
    require(manifest["name"] == "stack" and manifest["version"] == plugin["version"]
            and REQUIRED - {"skills/arasan01-help/scripts/stack_zip.py"} <= files.keys(),
            "wrong or incomplete Stack archive")
    return files


def text_bytes(path, data):
    if Path(path).suffix in {".md", ".json", ".yaml", ".py", ".sh", ".js", ".mjs", ".ts", ".html", ".css"}:
        return data.replace(b"\r\n", b"\n")
    return data


def check_saved(files, expected):
    different = sorted(p for p in (files.keys() | expected.keys()) - {COMPAT, "plugin.json"}
                       if p not in files or p not in expected
                       or text_bytes(p, files[p]) != text_bytes(p, expected[p]))
    require(not different, f"file mismatch: {different}")
    actual, wanted = (json.loads(data["plugin.json"]) for data in (files, expected))
    # Plugin Creator can supply the account's author on import.
    if "author" not in wanted:
        actual.pop("author", None)
    require(actual == wanted, "saved plugin.json differs")
    check_settings(files, wanted)
    if COMPAT in files:
        compat = json.loads(files[COMPAT])
        ext = wanted["extensions"]["com.openai"]
        require(all(compat["interface"].get(k) == v for k, v in ext["interface"].items()),
                "generated manifest differs")
    return sum(bool(re.fullmatch(r"skills/[^/]+/SKILL.md", p)) for p in files)


def check_settings(files, target):
    current = json.loads(files["plugin.json"])
    ext = target["extensions"]["com.openai"]
    settings = current["extensions"]["com.openai"]
    require(current.keys() <= target.keys() | {"author"} and settings.keys() <= ext.keys()
            and current["extensions"].keys() == target["extensions"].keys()
            and current["$schema"] == target["$schema"]
            and current["description"] == target["description"] and settings["hooks"] == ext["hooks"],
            "custom manifest settings")
    old_ui = settings.get("interface", {})
    publishers = {"arasan01", "Workspace upload", current.get("author", {}).get("name")}
    require(old_ui.keys() <= ext["interface"].keys() and old_ui.get("developerName", "arasan01") in publishers
            and all(old_ui.get(k, v) == v for k, v in ext["interface"].items() if k != "developerName"),
            "custom interface settings")
    if COMPAT in files:
        legacy = json.loads(files[COMPAT])
        ui = legacy["interface"]
        require(legacy.keys() <= {"name", "version", "hooks", "skills", "description", "author", "interface", "keywords"}
                and legacy.get("description") == current["description"]
                and ui.get("developerName") in publishers and ui.get("displayName") == "stack" and ui.get("longDescription") == current["description"]
                and ui.get("shortDescription") in (current["description"], ext["interface"]["shortDescription"])
                and all(ui.get(k, v) == v for k, v in ext["interface"].items() if k in ("logo", "composerIcon"))
                and legacy["name"] == "stack" and legacy["version"] == current["version"]
                and legacy.get("skills") == "./skills" and legacy.get("hooks") == ext["hooks"]
                and not legacy.get("keywords") and not ui.get("defaultPrompt")
                and not ui.get("capabilities") and ui["category"] in ("Other", "Productivity")
                and ui.keys() <= ext["interface"].keys() | {"defaultPrompt", "longDescription", "capabilities"},
                "custom compatibility settings")


def plan(mode, archive, pages, state=None, current=None):
    selected, target = select(mode, pages)
    files, manifest, previous = payload(archive)
    args = {"archive": str(archive.resolve())}
    result = {"target": target, "version": manifest["version"], "sha256": digest(archive.read_bytes())}
    if not selected:
        require(not state and not current, "unexpected existing plugin")
        return dict(result, action="create_plugin", args=args)
    if state is None and current is None:
        return {"action": "get_owned_plugin_archive", "args": {"plugin_id": selected["plugin_id"]}}
    require(state and current, "current plugin archive required")
    old = snapshot(state, current, target)
    require(all(selected[k] == state["plugin"][k] for k in ("plugin_id", "current_release_id", "version")),
            "listing and archive disagree")
    before, after = version(selected["version"]), version(manifest["version"])
    require(before <= after, "downgrade blocked")
    if before == after:
        return dict(result, action="noop", skills=check_saved(old, files))
    check_settings(old, manifest)
    delete, conflicts = [], []
    for path in sorted(old.keys() - {"plugin.json", COMPAT, INDEX}):
        known = previous.get(path, [])
        if path not in files:
            if digest(old[path]) in known:
                delete.append(path)
            else:
                conflicts.append(path)
        elif (text_bytes(path, old[path]) != text_bytes(path, files[path])
              and digest(old[path]) not in known and digest(text_bytes(path, old[path])) not in known):
            conflicts.append(path)
    require(not conflicts, f"unrecognized files or local changes: {conflicts}")
    args.update(plugin_id=selected["plugin_id"], expected_release_id=selected["current_release_id"],
                delete_paths=delete)
    return dict(result, action="update_plugin", args=args)


def verify(planned, receipt, state, current):
    expected = planned["target"]
    target = destination(receipt, expected["scope"])
    require(all(target[k] == v for k, v in expected.items()), "unexpected save destination")
    args = planned["args"]
    archive = Path(args["archive"])
    require(digest(archive.read_bytes()) == planned["sha256"], "release ZIP changed")
    saved = snapshot(state, current, target)
    require(receipt.get("current_release_id", receipt["release_id"]) == receipt["release_id"]
            and receipt["status"] == {"create_plugin": "created", "update_plugin": "updated"}[planned["action"]]
            and receipt["plugin_id"] == state["plugin"]["plugin_id"] == args.get("plugin_id", receipt["plugin_id"])
            and receipt["release_id"] == state["plugin"]["current_release_id"]
            and receipt["release_id"] != args.get("expected_release_id")
            and receipt["version"] == planned["version"] == state["plugin"]["version"], "unexpected save result")
    return check_saved(saved, payload(archive)[0])


def load(path):
    return json.loads(path.read_bytes())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("check").add_argument("zip", type=Path)
    for mode in ("sync", "install", "update"):
        cmd = commands.add_parser(mode)
        cmd.add_argument("zip", type=Path)
        cmd.add_argument("pages", type=Path)
        cmd.add_argument("metadata", type=Path, nargs="?")
        cmd.add_argument("current", type=Path, nargs="?")
    cmd = commands.add_parser("verify")
    for name in ("plan", "receipt", "metadata", "current"):
        cmd.add_argument(name, type=Path)
    a = parser.parse_args()
    if a.command == "check":
        files, manifest, _ = payload(a.zip)
        return {"version": manifest["version"], "files": len(files), "sha256": digest(a.zip.read_bytes())}
    if a.command == "verify":
        count = verify(load(a.plan), load(a.receipt), load(a.metadata), a.current)
        return {"verified": True, "skills": count}
    return plan(a.command, a.zip, load(a.pages), load(a.metadata) if a.metadata else None, a.current)


if __name__ == "__main__":
    try:
        print(json.dumps(main(), sort_keys=True))
    except (ValueError, KeyError, TypeError, AttributeError, OSError, BadZipFile, tarfile.TarError) as error:
        print(json.dumps({"action": "blocked", "reason": str(error)}))
        sys.exit(1)
