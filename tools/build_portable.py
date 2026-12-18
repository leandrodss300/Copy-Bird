"""Gera uma página offline a partir do código-fonte."""
from pathlib import Path
import re, base64
ROOT = Path(__file__).resolve().parents[1]
s = (ROOT / "index.html").read_text(encoding="utf-8")
s = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m:
    "<style>\n" + (ROOT / m[1]).read_text(encoding="utf-8") + "</style>", s)
s = s.replace('src="capa.png"', 'src="data:image/png;base64,' +
    base64.b64encode((ROOT / "capa.png").read_bytes()).decode() + '"')
tracks = ["menu.mp3", "fase1.mp3", "fase2.mp3", "fase3.mp3", "sound.mp3"]
payload = "\n".join('<script type="application/octet-stream" id="track-' + n + '">' +
    base64.b64encode((ROOT / "musicas" / n).read_bytes()).decode() + '</script>' for n in tracks)
s = re.sub(r'<script src="([^"]+)"></script>', lambda m:
    "<script>\n" + (ROOT / m[1]).read_text(encoding="utf-8") + "</script>", s)
s = s.replace("<script>", payload + "\n<script>", 1)
s = s.replace("COPY BIRD • versão de desenvolvimento", "TESTE PRO CANETA • versão independente")
out = ROOT / "dist" / "TESTE PRO CANETA.html"
out.parent.mkdir(exist_ok=True)
out.write_text(s, encoding="utf-8")
print(f"OK: {out} ({out.stat().st_size:,} bytes)")
