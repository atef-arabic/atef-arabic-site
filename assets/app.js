/* منصة العاطف — القائمة وبنك الأسئلة */
(function(){
  var t=document.querySelector('.nav-toggle'),n=document.querySelector('.nav-links');
  if(t&&n){t.addEventListener('click',function(){n.classList.toggle('open');
    t.setAttribute('aria-expanded',n.classList.contains('open')?'true':'false');});}

  var $=function(s,r){return (r||document).querySelector(s);};
  function ar(x){return String(x).replace(/[0-9]/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[+d];});}
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){
    return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}

  if(document.body.dataset.page!=='bank') return;
  var list=$('#list'), bar=$('#bar'), barTxt=$('#bar-txt'), pool=$('#pool');
  var DATA=null, session=[], answered={}, score=0;

  fetch('data/bank.json').then(function(r){return r.json();}).then(function(d){
    DATA=d; updatePool(); start();
  }).catch(function(){ pool.textContent='تعذّر تحميل الأسئلة. حدّث الصفحة.'; });

  function filters(){
    return {g:$('#f-grade').value,b:$('#f-branch').value,t:$('#f-term').value};
  }
  function match(q,f){
    if(f.g!=='all' && (q.s+'-'+q.g)!==f.g) return false;
    if(f.b!=='all' && q.b!==f.b) return false;
    if(f.t!=='all' && String(q.m)!==f.t) return false;
    return true;
  }
  function poolQ(){ if(!DATA) return []; var f=filters();
    return DATA.questions.filter(function(q){return match(q,f);}); }
  function updatePool(){ if(!DATA) return; var p=poolQ();
    pool.innerHTML='<b>'+ar(p.length)+' سؤال</b> مطابق للاختيار الحالي'; }

  ['f-grade','f-branch','f-term'].forEach(function(id){
    var el=document.getElementById(id); if(el) el.addEventListener('change',updatePool);});

  function shuffle(a){ for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));
    var t=a[i];a[i]=a[j];a[j]=t;} return a; }

  function start(){
    var p=poolQ(); var n=parseInt($('#f-count').value,10)||10;
    session=shuffle(p.slice()).slice(0,n); answered={}; score=0;
    render(); updateBar();
    if(session.length) window.scrollTo({top:list.offsetTop-90,behavior:'smooth'});
  }

  function render(){
    if(!session.length){
      list.innerHTML='<div class="empty"><b>مفيش أسئلة بالاختيار ده</b><p>جرّب تغيّر الصف أو الفرع أو الترم.</p></div>';
      bar.style.display='none'; return;
    }
    list.innerHTML=session.map(function(q,idx){
      var opts=q.o.map(function(o,oi){
        return '<button class="opt" data-q="'+q.i+'" data-o="'+oi+'">'+esc(o)+'</button>';
      }).join('');
      return '<div class="qcard" id="q-'+q.i+'">'+
        '<div class="meta">سؤال '+ar(idx+1)+' من '+ar(session.length)+
        (q.p?' · '+esc(q.p):'')+(q.y==='tf'?' · صح/خطأ':'')+'</div>'+
        '<div class="qbody">'+esc(q.t)+'</div><div style="margin-top:12px">'+opts+'</div>'+
        '<div class="fb"></div></div>';
    }).join('');
    Array.prototype.forEach.call(list.querySelectorAll('.opt'),function(btn){
      btn.addEventListener('click',function(){ pick(btn); });
    });
    bar.style.display='flex';
  }

  function pick(btn){
    var qid=btn.dataset.q, oi=parseInt(btn.dataset.o,10);
    if(answered[qid]) return;
    var q=null; for(var i=0;i<session.length;i++) if(String(session[i].i)===String(qid)) q=session[i];
    if(!q) return;
    answered[qid]=oi;
    var card=document.getElementById('q-'+qid);
    var btns=card.querySelectorAll('.opt');
    Array.prototype.forEach.call(btns,function(b){
      var k=parseInt(b.dataset.o,10);
      if(k===q.c) b.classList.add('correct');
      if(k===oi && k!==q.c) b.classList.add('wrong');
      b.disabled=true;
    });
    var ok=(oi===q.c);
    if(ok) score++;
    var fb=card.querySelector('.fb');
    fb.innerHTML=(ok?'<b style="color:#1f7a3f">إجابة صح</b>':'<b style="color:#b3121f">إجابة غلط</b>')+
      (q.e?' — '+esc(q.e):'');
    updateBar();
  }

  function updateBar(){
    barTxt.innerHTML='<b>'+ar(score)+'</b> صح من <b>'+ar(Object.keys(answered).length)+'</b> اتجاوب من '+ar(session.length);
    if(Object.keys(answered).length===session.length && session.length){
      barTxt.innerHTML='خلصت! نتيجتك <b>'+ar(score)+'</b> من <b>'+ar(session.length)+'</b> ('+ar(Math.round(score*100/session.length))+'٪)';
    }
  }

  $('#start').addEventListener('click',start);
  $('#again').addEventListener('click',start);
  $('#top').addEventListener('click',function(){window.scrollTo({top:0,behavior:'smooth'});});
})();
