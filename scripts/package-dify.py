"""Build a clean, reproducible source tree for the Dify CLI."""
from pathlib import Path
import shutil
import subprocess
import sys

out = Path("artifacts/community/dify")
if out.exists():
    shutil.rmtree(out)
shutil.copytree("adapters/dify", out, ignore=shutil.ignore_patterns(".*", "__pycache__", "*.pyc"))
shutil.copyfile("python/jev_router/__init__.py", out / "jev_router.py")
subprocess.run([sys.argv[1] if len(sys.argv) > 1 else "dify", "plugin", "package", str(out),
                "-o", "artifacts/jev_router-0.2.0.difypkg"], check=True)
