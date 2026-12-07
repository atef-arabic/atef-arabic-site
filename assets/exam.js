/* منصة العاطف — محرّك الامتحان */
(function(){
  var E=window.EXAM; if(!E) return;
  var wrap=document.getElementById('exam'), bar=document.getElementById('bar'),
      barTxt=document.getElementById('bar-txt'), result=document.getElementById('result');
  var answers={}, submitted=false;
  function ar(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function parts(t){ return String(t||'').split('\n---\n').map(function(s){return s.trim();}); }
  function body(t){
    var p=parts(t);
    if(p.length===1) return '<div class="qbody">'+esc(p[0])+'</div>';
    var h='<p class="qlabel">'+esc(p[0])+'</p>';
    for(var i=1;i<p.length-1;i++) h+='<div class="passage">'+esc(p[i])+'</div>';
    return h+'<div class="qbody">'+esc(p[p.length-1])+'</div>';
  }
  var autoTypes={mcq:1,tf:1};
  var autoTotal=E.questions.filter(function(q){return autoTypes[q.y];}).length;

  wrap.innerHTML=E.questions.map(function(q,idx){
    var inner;
    if(autoTypes[q.y]){
      inner=q.o.map(function(o,oi){
        return '<button class="opt" data-q="'+q.i+'" data-o="'+oi+'">'+esc(o)+'</button>';
      }).join('');
      inner='<div style="margin-top:12px">'+inner+'</div>';
    } else if(q.y==='handwriting'){
      inner='<div class="strip" style="margin-top:12px">اكتب الإجابة على الورق، وبعد التسليم شوف النموذج للمراجعة.</div>';
    } else {
      inner='<textarea class="field" data-q="'+q.i+'" placeholder="اكتب إجابتك هنا (للتدريب فقط، مش هتتصحح تلقائيًا)"></textarea>';
    }
    return '<div class="qcard" id="q-'+q.i+'">'+
      '<div class="meta">سؤال '+ar(idx+1)+' من '+ar(E.questions.length)+
      (autoTypes[q.y]?' · موضوعي':(q.y==='handwriting'?' · خط':' · مقالي'))+'</div>'+
      body(q.t)+inner+'<div class="fb"></div></div>';
  }).join('');

  Array.prototype.forEach.call(wrap.querySelectorAll('.opt'),function(b){
    b.addEventListener('click',function(){
      if(submitted) return;
      var card=b.closest('.qcard');
      Array.prototype.forEach.call(card.querySelectorAll('.opt'),function(x){x.classList.remove('sel');});
      b.classList.add('sel'); answers[b.dataset.q]=parseInt(b.dataset.o,10); progress();
    });
  });
  Array.prototype.forEach.call(wrap.querySelectorAll('textarea'),function(t){
    t.addEventListener('input',function(){answers[t.dataset.q]=t.value;progress();});
  });

  function answeredCount(){ return Object.keys(answers).filter(function(k){
    var v=answers[k]; return v!==''&&v!=null; }).length; }
  function progress(){
    bar.style.display='flex';
    barTxt.innerHTML='جاوبت <b>'+ar(answeredCount())+'</b> من <b>'+ar(E.questions.length)+'</b>';
  }
  progress();

  document.getElementById('submit').addEventListener('click',function(){
    if(submitted) return;
    submitted=true;
    var right=0;
    E.questions.forEach(function(q){
      var card=document.getElementById('q-'+q.i);
      var mine=answers[q.i];
      if(autoTypes[q.y]){
        Array.prototype.forEach.call(card.querySelectorAll('.opt'),function(b){
          var k=parseInt(b.dataset.o,10); b.disabled=true; b.classList.remove('sel');
          if(k===q.c) b.classList.add('correct');
          if(k===mine && k!==q.c) b.classList.add('wrong');
        });
        var ok=(mine===q.c); if(ok) right++;
        card.querySelector('.fb').innerHTML=(ok?'<b style="color:#1f7a3f">صح</b>':'<b style="color:#b3121f">غلط</b>')+
          (q.e?' — '+esc(q.e):'');
      } else {
        if(q.e) card.insertAdjacentHTML('beforeend','<div class="model"><b>نموذج الإجابة:</b>\n'+esc(q.e)+'</div>');
        if(q.y!=='handwriting'){
          var ta=card.querySelector('textarea'); if(ta) ta.disabled=true;
        }
      }
    });
    var pct=autoTotal?Math.round(right*100/autoTotal):0;
    result.innerHTML='<div class="panel bone"><div class="score"><b>'+ar(right)+'</b><span>من '+ar(autoTotal)+' في الأسئلة الموضوعية ('+ar(pct)+'٪)</span></div>'+
      '<p class="mute" style="margin:10px 0 0">'+ar(E.questions.length-autoTotal)+' سؤال مقالي/خط ظهرلهم نموذج الإجابة فوق، راجعهم بنفسك مع تصحيح المدرس.</p></div>';
    bar.style.display='none';
    window.scrollTo({top:result.offsetTop-120,behavior:'smooth'});
  });
})();
