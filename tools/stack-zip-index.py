import hashlib
import json
import re
import subprocess
import sys
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo


def git(*args):
    return subprocess.check_output(["git", *args])


def previous_hashes(files):
    tags = git("tag", "--merged", "HEAD", "--list", "v*").decode().splitlines()
    if not {"v1.0.3", "v1.2.0"}.issubset(tags):
        sys.exit("Fetch Stack history and release tags before building the ZIP")
    blobs = {}
    for tag in tags:
        if not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
            continue
        for row in git("ls-tree", "-rz", tag).split(b"\0"):
            if not row:
                continue
            metadata, path = row.decode().split("\t", 1)
            mode, _, oid = metadata.split()
            if not mode.startswith("100") or path == "plugin.json":
                continue
            if path not in files and not path.startswith(("skills/", "hooks/", "assets/stack-icon.png")):
                continue
            blobs.setdefault(path, set()).add(oid)

    previous = {}
    for path, ids in blobs.items():
        if path in files:
            data = files[path]
            ids.discard(hashlib.sha1(b"blob %d\0" % len(data) + data).hexdigest())
        if ids:
            previous[path] = sorted(hashlib.sha256(git("cat-file", "blob", oid)).hexdigest() for oid in ids)
    return previous


if __name__ == "__main__":
    with ZipFile(sys.argv[1], "a") as archive:
        index = "skills/arasan01-help/references/release-index.json"
        if index in archive.namelist():
            sys.exit(f"{index} must be generated only once")
        files = {item.filename: archive.read(item) for item in archive.infolist() if not item.is_dir()}
        data = {"files": {p: hashlib.sha256(b).hexdigest() for p, b in files.items()},
                "previous": previous_hashes(files)}
        archive.writestr(ZipInfo(index), json.dumps(data, sort_keys=True) + "\n", compress_type=ZIP_DEFLATED)
