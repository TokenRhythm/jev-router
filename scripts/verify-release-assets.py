"""Verify pinned GitHub release files without executing any package contents."""
import argparse
import hashlib
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOCK = ROOT / "releases" / "verified-assets.json"
BASE = "https://github.com/TokenRhythm/jev-router/releases/download/"
SAFE = re.compile(r"[a-zA-Z0-9][a-zA-Z0-9._-]*")


def verify(folder, download=False):
    folder.mkdir(parents=True, exist_ok=True)
    files = {}
    releases = json.loads(LOCK.read_text(encoding="utf8"))
    for tag, assets in releases.items():
        if not SAFE.fullmatch(tag):
            raise ValueError("Invalid release tag")
        for name, digest in assets.items():
            if name in files or not SAFE.fullmatch(name) or not re.fullmatch("[a-f0-9]{64}", digest):
                raise ValueError(f"Invalid or conflicting release asset: {name}")
            file = folder / name
            if file.is_symlink():
                raise ValueError("Unexpected symlink")
            if download:
                subprocess.run(["curl", "--proto", "=https", "-fsSL", "--retry", "3",
                                "--max-time", "45", "--max-filesize", "10485760",
                                f"{BASE}{tag}/{name}", "-o", str(file)], check=True)
            if hashlib.sha256(file.read_bytes()).hexdigest() != digest:
                raise ValueError(f"Digest mismatch: {name}")
            files[name] = digest
    if not files:
        raise ValueError("No release files")
    print(f"Verified {len(files)} release files from {len(releases)} releases")
    return files


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path)
    parser.add_argument("--download", action="store_true")
    parser.add_argument("--checksums", type=Path)
    args = parser.parse_args()
    checked = verify(args.folder, args.download)
    if args.checksums:
        args.checksums.write_text("".join(f"{checked[k]}  {k}\n" for k in sorted(checked)), encoding="utf8")
