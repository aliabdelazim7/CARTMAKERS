(function(){
  var m=document.getElementById('wam'), t=document.getElementById('wamText'), c=document.getElementById('wamClose'), last=null;
  var DEF='أهلاً، شايف صفحة الرحلات وعايز أعرف تفاصيل الرحلات والأسعار';
  function open(a){
    var txt=a.getAttribute('data-wa')||'';
    try{ txt=decodeURIComponent(txt); }catch(e){}
    t.textContent = txt || DEF;
    m.classList.add('on'); document.body.style.overflow='hidden'; last=a; c.focus();
  }
  function close(){ m.classList.remove('on'); document.body.style.overflow=''; if(last){ last.focus(); last=null; } }
  document.addEventListener('click', function(e){
    var a = e.target.closest ? e.target.closest('a[data-wa]') : null;
    if(a){ e.preventDefault(); open(a); return; }
    if(e.target===m || (e.target.closest && e.target.closest('#wamClose'))) close();
  });
  document.addEventListener('keydown', function(e){ if(e.key==='Escape' && m.classList.contains('on')) close(); });
})();
