"""Generate reviewable single-file components and a ComfyUI archive."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

out = Path("artifacts")
out.mkdir(exist_ok=True)
source = Path("python/jev_router/__init__.py").read_text()
for component, filename in (("langflow", "component"), ("webui", "pipe")):
    if component == "langflow":
        host = Path("integrations/langflow/src/tokenrhythm_jev_langflow/components/tokenrhythm/component.py").read_text()
        # Inline the client only for manual Custom Component imports.
        assert host.count("from jev_router import decide\n") == 1
        host = host.replace("from jev_router import decide\n", "")
    else:
        host = Path(f"integrations/{component}/{filename}.py").read_text()
    content = host + "\n\n" + source
    (out / f"jev-router-{component}.py").write_text(content)
    if component == "webui":
        version = next(line.split(": ", 1)[1] for line in host.splitlines() if line.startswith("version: "))
        # Match Open WebUI's import shape. No credentials, model IDs or activation flags.
        item = {
            "id": "jev_router",
            "name": "JEV Router",
            "content": content,
            "meta": {"description": "Route direct text requests between two physical models via the paid TokenRhythm JEV API."},
        }
        (out / f"jev-router-webui-{version}.py").write_text(content)
        (out / f"jev-router-webui-{version}.json").write_text(json.dumps([item], indent=2, ensure_ascii=False) + "\n")
with ZipFile(out / "jev-router-comfyui.zip", "w", ZIP_DEFLATED) as archive:
    archive.write("integrations/comfyui/__init__.py", "jev_router/__init__.py")
    archive.writestr("jev_router/client.py", source)
    archive.write("LICENSE", "jev_router/LICENSE")
    archive.write("integrations/README.md", "jev_router/README.md")
