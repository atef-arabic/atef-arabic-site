/* ============================================================
   مكتبة الستيكرز والأيقونات — مسارات SVG بتترسم باليد بالتدريج
   ============================================================ */
(function(){
'use strict';


function circ(cx, cy, r){
  return 'M' + (cx - r) + ' ' + cy + 'a' + r + ' ' + r + ' 0 1 0 ' + (2*r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2*r) + ' 0';
}
function FIG(o){
  o = o || {};
  const cx = 12, hy = o.hy || 5.6, hr = o.hr || 2.2;
  const neck = hy + hr, hip = o.hip || (neck + 7.4);
  const leg = o.leg || 4.2, arm = (o.arm == null ? 2.2 : o.arm);
  const ay = neck + 1.9;
  const parts = [circ(cx, hy, hr), 'M' + cx + ' ' + neck + 'V' + hip];
  parts.push('M' + cx + ' ' + ay + 'L' + (cx - 3.1) + ' ' + (ay + arm));
  const armR = (o.armR == null ? arm : o.armR);
  parts.push('M' + cx + ' ' + ay + 'L' + (cx + 3.1) + ' ' + (ay + armR));
  parts.push('M' + cx + ' ' + hip + 'L' + (cx - 2.4) + ' ' + (hip + leg));
  parts.push('M' + cx + ' ' + hip + 'L' + (cx + 2.4) + ' ' + (hip + leg));
  if(o.face === 'happy') parts.push('M' + (cx - 1.1) + ' ' + (hy + 0.2) + 'q1.1 1.3 2.2 0');
  if(o.face === 'sad')   parts.push('M' + (cx - 1.1) + ' ' + (hy + 1.2) + 'q1.1 -1.3 2.2 0');
  return parts.join('');
}

/* كل أيقونة: مسار واحد أو أكتر داخل مربع 24×24 */
const STICKERS = {
  /* ---------- شخصيات (مولّدة من أشكال أساسية عشان تبقى نضيفة) ---------- */
  'kid':        { c:'char', n:'عيل صغير', d: FIG({hr:2.4, hy:5.4, hip:13.6, leg:4.4, arm:2.2, face:'flat'}) },
  'thinker':    { c:'char', n:'طالب بيفكر', d: FIG({hr:2.2, hy:5.6, hip:13.2, leg:4.2, arm:2.4, face:'flat', armR:1.0}) },
  'bulb-head':  { c:'char', n:'طالب واللمبة فوقه', d: circ(12, 2.6, 1.2) + 'M12 3.8v.7M11.1 3.2 10.5 3.9M12.9 3.2 13.5 3.9' + FIG({hr:1.9, hy:10.0, hip:16.2, leg:2.8, arm:1.2, face:'happy'}) },
  'sad':        { c:'char', n:'طالب زعلان', d: FIG({hr:2.2, hy:5.6, hip:13.2, leg:4.2, arm:2.6, face:'sad'}) },
  'happy':      { c:'char', n:'طالب فرحان', d: FIG({hr:2.2, hy:5.6, hip:13.2, leg:4.2, arm:-1.4, face:'happy'}) },
  'teacher':    { c:'char', n:'مدرس', d: FIG({hr:2.1, hy:5.4, hip:13.0, leg:4.2, arm:1.2, face:'flat'}) + 'M3.6 6.2h4.6v4.4H3.6z' },
  'pointing':   { c:'char', n:'شخص بيشاور', d: FIG({hr:2.2, hy:5.6, hip:13.2, leg:4.2, arm:2.2, face:'flat'}) + 'M15.4 9.6 20.4 8.4M20.4 8.4 19 7.2M20.4 8.4 19.4 9.8' },
  'writer':     { c:'char', n:'شخص بيكتب', d: FIG({hr:2.2, hy:5.6, hip:13.2, leg:4.2, arm:2.4, face:'flat'}) + 'M15.2 10.4 20.2 7.6' },

  /* ---------- أيقونات تعليمية ---------- */
  'bulb':       { c:'icon', n:'لمبة', d:'M12 3.6a4.6 4.6 0 0 1 2.6 8.4c-.5.4-.8.9-.8 1.5v.7H10.2v-.7c0-.6-.3-1.1-.8-1.5A4.6 4.6 0 0 1 12 3.6M10.2 16.4h3.6M10.8 18.4h2.4' },
  'book':       { c:'icon', n:'كتاب', d:'M12 6.4C10.4 5 8 4.6 5.6 5v12c2.4-.4 4.8 0 6.4 1.4M12 6.4c1.6-1.4 4-1.8 6.4-1.4v12c-2.4-.4-4.8 0-6.4 1.4M12 6.4v12' },
  'pen':        { c:'icon', n:'قلم', d:'M4.6 19.4l1-3.6 9.6-9.6 2.6 2.6-9.6 9.6-3.6 1M13.6 6.8l2.6 2.6' },
  'clock':      { c:'icon', n:'ساعة', d:'M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8M12 7.2V12l3.4 2.2' },
  'check':      { c:'icon', n:'علامة صح', d:'M4.6 12.8l4.4 4.4L19.4 6.8' },
  'cross':      { c:'icon', n:'علامة غلط', d:'M6.2 6.2l11.6 11.6M17.8 6.2 6.2 17.8' },
  'star':       { c:'icon', n:'نجمة', d:'M12 3.4l2.6 5.6 6 .8-4.4 4.2 1.1 6-5.3-3-5.3 3 1.1-6L3.4 9.8l6-.8z' },
  'heart':      { c:'icon', n:'قلب', d:'M12 19.6C7 15.8 4 13.2 4 9.9 4 7.5 5.8 5.8 8 5.8c1.6 0 3 .9 4 2.3 1-1.4 2.4-2.3 4-2.3 2.2 0 4 1.7 4 4.1 0 3.3-3 5.9-8 9.7' },
  'crown':      { c:'icon', n:'تاج', d:'M4 17.4h16M4 17.4 3 7.4l5 3.6 4-5.6 4 5.6 5-3.6-1 10' },
  'target':     { c:'icon', n:'هدف', d:'M12 3.8a8.2 8.2 0 1 0 0 16.4 8.2 8.2 0 0 0 0-16.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 11.4a.6.6 0 1 0 0 1.2.6.6 0 0 0 0-1.2' },
  'box':        { c:'icon', n:'صندوق', d:'M4 8h16v11.4H4zM4 8l2-3.4h12L20 8M9.6 12h4.8' },
  'ruler':      { c:'icon', n:'مسطرة', d:'M3.4 15.2 15.2 3.4l5.4 5.4L8.8 20.6zM7.4 11.2l2 2M10.4 8.2l2 2M13.4 5.2l2 2' },
  'bag':        { c:'icon', n:'شنطة', d:'M5 8.6h14v11H5zM9 8.6V6.4c0-1.2 1.3-2 3-2s3 .8 3 2v2.2M9 12.4h6' },
  'globe':      { c:'icon', n:'كرة أرضية', d:'M12 3.6a8.4 8.4 0 1 0 0 16.8 8.4 8.4 0 0 0 0-16.8M3.6 12h16.8M12 3.6c2.4 2.2 3.6 5 3.6 8.4S14.4 18.2 12 20.4c-2.4-2.2-3.6-5-3.6-8.4S9.6 5.8 12 3.6' },
  'calendar':   { c:'icon', n:'تقويم', d:'M4.6 6.4h14.8v13H4.6zM4.6 10.4h14.8M8.6 4v4M15.4 4v4' },
  'chat':       { c:'icon', n:'كلام', d:'M4 6h16v9.6H12l-4.4 3.6v-3.6H4z' },
  'question':   { c:'icon', n:'سؤال', d:'M8.6 9.2c0-2 1.5-3.4 3.4-3.4s3.4 1.3 3.4 3.2c0 2.4-3.4 2.4-3.4 5M12 17.6v.6' },
  'excl':       { c:'icon', n:'تعجب', d:'M12 4.6v9M12 17.4v.6' },
  'cap':        { c:'icon', n:'كاب التخرج', d:'M2.6 9.4 12 5.2l9.4 4.2-9.4 4.2zM6.6 11.4v4.2c0 1.4 2.4 2.6 5.4 2.6s5.4-1.2 5.4-2.6v-4.2' },
  'flask':      { c:'icon', n:'دورق', d:'M9.6 3.6h4.8v4.2l4 9.4c.6 1.4-.4 2.6-1.9 2.6H7.5c-1.5 0-2.5-1.2-1.9-2.6l4-9.4zM8.2 13.4h7.6' },
  'chart':      { c:'icon', n:'رسم بياني', d:'M4 4.4v15.2h15.2M8 16.4v-4M12 16.4V8.4M16 16.4v-6.4' },
  'medal':      { c:'icon', n:'ميدالية', d: circ(12, 14, 4.6) + 'M9.4 3.6 11 9.8M14.6 3.6 13 9.8M12 11.6l.9 1.9 2.1.3-1.5 1.5.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.5 2.1-.3z' },
  'note':       { c:'icon', n:'ورقة', d:'M6 3.6h8.4L19 8.2v12.2H6zM14.4 3.6v4.6H19M9 13h6M9 16.4h4' },
  'flag':       { c:'icon', n:'علم', d:'M6 20V3.8h11.4l-1.8 4 1.8 4H6' },
  'pin':        { c:'icon', n:'دبوس', d:'M12 3.6c2.8 0 5 2.2 5 5 0 3.4-5 11.8-5 11.8S7 12 7 8.6c0-2.8 2.2-5 5-5M12 7.4a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8' },
  'gear':       { c:'icon', n:'ترس', d:'M12 8.4a3.6 3.6 0 1 0 0 7.2 3.6 3.6 0 0 0 0-7.2M12 3.4v2.6M12 18v2.6M3.4 12h2.6M18 12h2.6M6 6l1.8 1.8M16.2 16.2 18 18M18 6l-1.8 1.8M7.8 16.2 6 18' },

  /* ---------- أسهم وزخارف ---------- */
  'arrow-right':{ c:'arr', n:'سهم يمين', d:'M3.6 12h16.8M20.4 12l-5-5M20.4 12l-5 5' },
  'arrow-left': { c:'arr', n:'سهم شمال', d:'M20.4 12H3.6M3.6 12l5-5M3.6 12l5 5' },
  'arrow-up':   { c:'arr', n:'سهم فوق', d:'M12 20.4V3.6M12 3.6l-5 5M12 3.6l5 5' },
  'arrow-down': { c:'arr', n:'سهم تحت', d:'M12 3.6v16.8M12 20.4l-5-5M12 20.4l5-5' },
  'arrow-curve':{ c:'arr', n:'سهم منحني', d:'M4 18.4c0-7 5-12 13.4-12M17.4 6.4l3.4 3.6-3.4 3.4' },
  'arrow-loop': { c:'arr', n:'سهم لولبي', d:'M5.4 12a6.6 6.6 0 1 1 6.6 6.6H8.4M8.4 18.6l2.6-2.6M8.4 18.6l2.6 2.6' },
  'sparkle':    { c:'orn', n:'بريق', d:'M12 4v6M12 14v6M4 12h6M14 12h6M7.6 7.6l2.4 2.4M14 14l2.4 2.4M16.4 7.6 14 10M10 14l-2.4 2.4' },
  'wave':       { c:'orn', n:'موجة', d:'M3.6 14c2-4 4-4 6 0s4 4 6 0 4-4 4.8-1.6' },
  'bracket':    { c:'orn', n:'قوس زخرفي', d:'M8 4.6C4.6 7.4 4.6 16.6 8 19.4M16 4.6c3.4 2.8 3.4 12 0 14.8' },
  'underline2': { c:'orn', n:'خط تحت', d:'M4 12h16M6.6 16.4h10.8' },
  'stars3':     { c:'orn', n:'تلات نجوم', d:'M7 6.6l1 2.2 2.4.3-1.8 1.6.5 2.4L7 11.9l-2.1 1.2.5-2.4L3.6 9.1l2.4-.3zM17 9l.8 1.8 2 .2-1.5 1.3.4 2-1.7-1-1.7 1 .4-2-1.5-1.3 2-.2z' },
  'frame':      { c:'orn', n:'إطار', d:'M4 5h16v14H4zM6.4 7.4h11.2M6.4 11.6h11.2M6.4 15.8h7' }
};

/* قاموس كلمة → أيقونة */
const DICT = [
  ['فكرة','bulb'],['فكره','bulb'],['لمبة','bulb'],['لمبه','bulb'],['ينور','bulb'],['مبتكر','bulb'],
  ['كتاب','book'],['الكتاب','book'],['مرجع','book'],['درس','book'],['قراءة','book'],
  ['قلم','pen'],['اكتب','pen'],['كتابة','pen'],['يكتب','pen'],
  ['وقت','clock'],['ساعة','clock'],['ساعه','clock'],['دقيقة','clock'],['مدة','clock'],
  ['صح','check'],['صحيح','check'],['تمام','check'],['مضبوط','check'],
  ['غلط','cross'],['غلطة','cross'],['خطأ','cross'],['خطا','cross'],
  ['نجمة','star'],['نجمه','star'],['ممتاز','star'],['شاطر','star'],
  ['قلب','heart'],['حب','heart'],['يحب','heart'],
  ['تاج','crown'],['ملك','crown'],['أول','crown'],
  ['هدف','target'],['الهدف','target'],['غاية','target'],
  ['صندوق','box'],['مربع','box'],
  ['مسطرة','ruler'],['قياس','ruler'],
  ['شنطة','bag'],['حقيبة','bag'],
  ['كرة','globe'],['أرض','globe'],['عالم','globe'],
  ['تقويم','calendar'],['موعد','calendar'],['تاريخ','calendar'],
  ['كلام','chat'],['حوار','chat'],['سؤال','question'],['استفهام','question'],
  ['تعجب','excl'],['تحذير','excl'],
  ['تخرج','cap'],['شهادة','cap'],
  ['تجربة','flask'],['مختبر','flask'],
  ['رسم','chart'],['إحصاء','chart'],['نسبة','chart'],
  ['ميدالية','medal'],['جايزة','medal'],
  ['ورقة','note'],['ملاحظة','note'],
  ['علم','flag'],['راية','flag'],
  ['مكان','pin'],['موقع','pin'],
  ['ترتيب','gear'],['إعداد','gear'],
  ['طالب','kid'],['تلميذ','kid'],['ولد','kid'],
  ['مدرس','teacher'],['معلم','teacher'],['أستاذ','teacher'],
  ['يفكر','thinker'],['بيفكر','thinker'],['تفكير','thinker'],
  ['زعلان','sad'],['حزين','sad'],['فرحان','happy'],['سعيد','happy'],['مبسوط','happy'],
  ['يشاور','pointing'],['بيشاور','pointing'],
  ['بيكتب','writer'],['يكتب','writer']
];

function iconForText(txt){
  const t = String(txt || '');
  for(let i=0;i<DICT.length;i++){
    if(t.indexOf(DICT[i][0]) > -1) return DICT[i][1];
  }
  return null;
}

/* ---------- رسم الستيكر بالتدريج ---------- */
const svgNS = 'http://www.w3.org/2000/svg';
const svgHost = document.createElementNS(svgNS, 'svg');
svgHost.setAttribute('width', '0'); svgHost.setAttribute('height', '0');
svgHost.style.cssText = 'position:absolute;left:-9999px;top:-9999px';
document.body.appendChild(svgHost);
const pathCache = {};

function pathInfo(id){
  if(pathCache[id]) return pathCache[id];
  const st = STICKERS[id];
  if(!st) return null;
  const p = document.createElementNS(svgNS, 'path');
  p.setAttribute('d', st.d);
  svgHost.appendChild(p);
  let len = 0;
  try { len = p.getTotalLength(); } catch(_) { len = 200; }
  const info = { path: new Path2D(st.d), len: Math.max(40, len), el: p, d: st.d };
  pathCache[id] = info;
  return info;
}

let colorResolver = function(c){
  const m = { black:'#1b1b1b', blue:'#1258a8', red:'#c02626', green:'#1e7a3c' };
  return m[String(c||'black').toLowerCase()] || c || '#1b1b1b';
};
function setColorResolver(fn){ if(typeof fn === 'function') colorResolver = fn; }

function drawStickerEl(ctx, el, p){
  const info = pathInfo(el.content);
  if(!info) return null;
  const box = el.size || 220;
  const sc = box / 24;
  const x = el.x, y = el.y;
  const L = info.len;
  ctx.save();
  try {
    ctx.translate(x, y);
    ctx.scale(sc, sc);
    ctx.strokeStyle = colorResolver(el.color);
    ctx.lineWidth = Math.max(1.1, (el.lw || 5) / sc);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const total = L * p;
    ctx.setLineDash([total, L + 10]);
    ctx.stroke(info.path);
    ctx.setLineDash([]);
  } finally {
    ctx.restore();
  }
  let tip = { x: x, y: y };
  if(p > 0.02 && p < 0.995){
    try { const pt = info.el.getPointAtLength(total); tip = { x: x + pt.x*sc, y: y + pt.y*sc }; } catch(_){}
  }
  return { tip: tip };
}

function stickerIds(cat){ return Object.keys(STICKERS).filter(function(k){ return !cat || STICKERS[k].c === cat; }); }

window.SABOURA_STICKERS = { STICKERS: STICKERS, DICT: DICT, iconForText: iconForText, setColorResolver: setColorResolver,
  drawStickerEl: drawStickerEl, stickerIds: stickerIds };
})();
