"""Bundle the shared Python client for hosts requiring self-contained sources."""
from pathlib import Path

source = Path("python/jev_router/__init__.py").read_text()
# Hermes requires per-profile secrets. Exclude process-wide credential lookup entirely.
hermes = source.replace("import os\n", "").replace(
    '(os.getenv("TOKENRHYTHM_API_KEY", "") if api_key is None else api_key)', '(api_key or "")')
assert "os.getenv" not in hermes
Path("adapters/hermes/client.py").write_text(hermes)
