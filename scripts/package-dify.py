"""Build a clean, reproducible source tree for the Dify CLI."""
from pathlib import Path
import re
import shutil
import subprocess
import sys
import zipfile

out = Path("artifacts/community/dify")
if out.exists():
    shutil.rmtree(out)
shutil.copytree("adapters/dify", out, ignore=shutil.ignore_patterns(".*", "__pycache__", "*.pyc"))
shutil.copyfile("python/jev_router/__init__.py", out / "jev_router.py")
manifest = (out / "manifest.yaml").read_text(encoding="utf-8")
version = re.search(r"^version: (\d+\.\d+\.\d+)$", manifest, re.MULTILINE)
if not version or not re.search(r"^tags:\n  - [a-z_]+$", manifest, re.MULTILINE):
    raise ValueError("Expected a release version and a Dify marketplace category")
if not re.search(r"^repo: https://github\.com/TokenRhythm/jev-router$", manifest, re.MULTILINE):
    raise ValueError("Expected the public JEV Router source repository")
if not re.search(r"^contact: [^@\s]+@[^@\s]+\.[^@\s]+$", manifest, re.MULTILINE):
    raise ValueError("Expected a public Dify contact email")
package = Path("artifacts") / f"jev_router-{version[1]}.difypkg"
subprocess.run([sys.argv[1] if len(sys.argv) > 1 else "dify", "plugin", "package", str(out),
                "-o", str(package)], check=True)
with zipfile.ZipFile(package) as archive:
    expected = {f.relative_to(out).as_posix(): f for f in out.rglob("*") if f.is_file()}
    if sorted(archive.namelist()) != sorted(expected):
        raise ValueError("Dify package inventory does not match the clean source tree")
    for name, source in expected.items():
        if archive.read(name) != source.read_bytes():
            raise ValueError(f"Packaged file differs from its source: {name}")
