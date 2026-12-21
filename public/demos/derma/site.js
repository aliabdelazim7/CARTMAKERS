(function(){
  var mb=document.getElementById('menuBtn'), mn=document.getElementById('mobileNav');
  if(mb) mb.addEventListener('click',function(){ var o=mn.classList.toggle('open'); mb.setAttribute('aria-expanded',o?'true':'false'); });

  var chips=document.querySelectorAll('#chips .chip-btn'), cards=[].slice.call(document.querySelectorAll('#grid .tour')),
      countEl=document.getElementById('count'), emptyEl=document.getElementById('empty');
  chips.forEach(function(b){
    b.addEventListener('click',function(){
      chips.forEach(function(x){x.classList.remove('on')}); b.classList.add('on');
      var cat=b.getAttribute('data-cat'), n=0;
      cards.forEach(function(c){
        var ok = cat==='all' || (c.getAttribute('data-cat')||'').split(' ').indexOf(cat)>-1;
        c.style.display = ok?'':'none'; if(ok) n++;
      });
      if(countEl) countEl.textContent=n;
      if(emptyEl) emptyEl.classList.toggle('show', n===0);
    });
  });

  document.querySelectorAll('.faq-q').forEach(function(q){
    q.addEventListener('click',function(){
      var it=q.parentElement, open=it.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function(i){i.classList.remove('open')});
      if(!open) it.classList.add('open');
    });
  });
})();
