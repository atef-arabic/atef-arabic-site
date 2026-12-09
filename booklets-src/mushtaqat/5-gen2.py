HEAD = """<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">
<link rel="stylesheet" href="style.css"></head><body>
"""
FOOT = '<div class="foot"><div class="ar">ملزمة المشتقات - أ. محمد عاطف</div><div class="en">Page {n} of 7</div></div>'
p6 = HEAD + '<div class="page">' + '<img class="top" src="p6a.png">' + '<img class="top" src="p6b.png" style="margin-top:3mm">' + FOOT.format(n=6) + '</div></body></html>'
p7 = HEAD + '<div class="page">' + '<img class="top" src="p7a.png">' + FOOT.format(n=7) + '</div></body></html>'
import os
here=os.path.dirname(os.path.abspath(__file__))
open(os.path.join(here,'page6.html'),'w').write(p6)
open(os.path.join(here,'page7.html'),'w').write(p7)
print('ok')
