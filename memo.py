# -*- coding: utf-8 -*-
"""يولّد مذكرات PDF لكل كورس عبر Chrome headless."""
import html, pathlib, subprocess, sys
sys.path.insert(0, '/downloads/atef-site')
from build import COURSES  # noqa

AR = "٠١٢٣٤٥٦٧٨٩"
def ar(n): return "".join(AR[int(c)] if c.isdigit() else c for c in str(n))
def esc(s): return html.escape(s, quote=True)

CSS = """
@page{size:A4;margin:18mm 16mm}
*{box-sizing:border-box}
body{font-family:"Noto Naskh Arabic",serif;direction:rtl;color:#0b0b0b;font-size:12.5pt;line-height:1.9;margin:0}
.cover{height:245mm;display:flex;flex-direction:column;justify-content:center;border-top:6px solid #b3121f;page-break-after:always}
.cover .k{font-family:"Noto Kufi Arabic",sans-serif;font-size:9pt;color:#6b6b6b;letter-spacing:.04em;margin-bottom:10mm}
.cover h1{font-family:"Noto Kufi Arabic",sans-serif;font-size:30pt;font-weight:800;margin:0 0 4mm;line-height:1.2}
.cover h2{font-family:"Noto Kufi Arabic",sans-serif;font-size:14pt;font-weight:600;color:#b3121f;margin:0 0 12mm}
.cover .m{font-size:11pt;color:#6b6b6b}
.cover .foot{margin-top:auto;border-top:1px solid #e4e1db;padding-top:4mm;font-size:10pt;color:#6b6b6b}
h3{font-family:"Noto Kufi Arabic",sans-serif;font-size:14pt;margin:0 0 3mm;padding-bottom:2mm;border-bottom:2px solid #0b0b0b}
h4{font-family:"Noto Kufi Arabic",sans-serif;font-size:10pt;color:#b3121f;margin:5mm 0 1.5mm}
ul{margin:0;padding-inline-start:6mm}
li{margin-bottom:1.5mm}
.ex{background:#f4f2ee;border-inline-start:3px solid #b3121f;padding:3mm 4mm;margin:3mm 0}
.ex b{font-weight:700}
.lesson{page-break-inside:avoid;margin-bottom:9mm}
.q{background:#fff;border:1px solid #e4e1db;padding:3mm 4mm;font-size:11pt}
.q b{color:#b3121f}
"""

def memo_html(c):
    lessons = ""
    for i, l in enumerate(c["lessons"], start=1):
        b = "".join("<li>%s</li>" % esc(x) for x in l["b"])
        q, opts, a, why = l["q"]
        lessons += f"""
<div class="lesson">
  <h3>{ar(i)}. {esc(l['t'])}</h3>
  <h4>القاعدة</h4>
  <ul>{b}</ul>
  <h4>مثال محلول</h4>
  <div class="ex"><b>{esc(l['ex'][0])}</b><br>{esc(l['ex'][1])}</div>
  <h4>تدريب</h4>
  <div class="q">{esc(q)}<br><b>الإجابة:</b> {esc(opts[a])} — {esc(why)}</div>
</div>"""
    return f"""<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<style>{CSS}</style></head><body>
<div class="cover">
  <div class="k">منصة عاطف — اللغة العربية لكل المراحل</div>
  <h1>مذكرة النحو</h1>
  <h2>{esc(c['title'])}</h2>
  <div class="m">{esc(c['desc'])}</div>
  <div class="foot">إعداد أ. محمد عاطف — {ar(len(c['lessons']))} دروس · القاعدة والمثال والتدريب</div>
</div>
{lessons}
</body></html>"""

pdf_dir = pathlib.Path('/downloads/atef-site/pdf')
pdf_dir.mkdir(exist_ok=True)
tmp = pathlib.Path('/tmp/memo')
tmp.mkdir(exist_ok=True)

for c in COURSES:
    src = tmp / f"memo-{c['id']}.html"
    src.write_text(memo_html(c), encoding="utf-8")
    out = pdf_dir / f"memo-{c['id']}.pdf"
    r = subprocess.run(["google-chrome", "--headless", "--disable-gpu", "--no-sandbox",
                        "--no-pdf-header-footer", f"--print-to-pdf={out}", f"file://{src}"],
                       capture_output=True, text=True, timeout=120)
    print(c["id"], out.exists(), out.stat().st_size if out.exists() else 0, r.returncode)
    if r.returncode != 0:
        print(r.stderr[-600:])
