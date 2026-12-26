"""Generate reviewable single-file components and a ComfyUI archive."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path("artifacts")
out.mkdir(exist_ok=True)
source = Path("python/jev_router/__init__.py").read_text()
for component, filename in (("langflow", "component"), ("webui", "pipe")):
    host = Path(f"integrations/{component}/{filename}.py").read_text()
    (out / f"jev-router-{component}.py").write_text(host + "\n\n" + source)
with ZipFile(out / "jev-router-comfyui.zip", "w", ZIP_DEFLATED) as archive:
    archive.write("integrations/comfyui/__init__.py", "jev_router/__init__.py")
    archive.writestr("jev_router/client.py", source)
    archive.write("LICENSE", "jev_router/LICENSE")
    archive.write("integrations/README.md", "jev_router/README.md")
