(function(){
  var menuBtn=document.getElementById('menuBtn'),mnav=document.getElementById('mobileNav');
  if(menuBtn&&mnav){
    menuBtn.addEventListener('click',function(){var o=mnav.classList.toggle('open');menuBtn.setAttribute('aria-expanded',o?'true':'false');});
    mnav.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){mnav.classList.remove('open');menuBtn.setAttribute('aria-expanded','false');});});
  }
  var grid=document.getElementById('grid');
  var cards=grid?Array.prototype.slice.call(grid.querySelectorAll('.tour')):[];
  var chips=Array.prototype.slice.call(document.querySelectorAll('#chips .chip-btn'));
  var destSel=document.getElementById('destSel'),sortSel=document.getElementById('sortSel');
  var countEl=document.getElementById('count'),emptyEl=document.getElementById('empty');
  var searchEl=document.getElementById('heroSearch');
  var state={cat:'all',dest:'all',q:'',sort:'rec'};
  function apply(){
    var shown=0;
    cards.forEach(function(c){
      var cats=(c.getAttribute('data-cat')||'').split(' ');
      var okCat=state.cat==='all'||cats.indexOf(state.cat)>-1;
      var okDest=state.dest==='all'||c.getAttribute('data-dest')===state.dest;
      var name=(c.getAttribute('data-name')||'')+' '+(c.textContent||'');
      var okQ=!state.q||name.indexOf(state.q)>-1;
      var show=okCat&&okDest&&okQ;
      c.style.display=show?'':'none';
      if(show)shown++;
    });
    if(countEl)countEl.textContent=shown;
    if(emptyEl)emptyEl.classList.toggle('show',shown===0);
  }
  chips.forEach(function(b){b.addEventListener('click',function(){chips.forEach(function(x){x.classList.remove('on');});b.classList.add('on');state.cat=b.getAttribute('data-cat');apply();});});
  if(destSel)destSel.addEventListener('change',function(){state.dest=destSel.value;apply();});
  if(sortSel)sortSel.addEventListener('change',function(){
    state.sort=sortSel.value;
    if(!grid)return;
    var sorted=cards.slice().sort(function(a,b){
      if(state.sort==='az')return (a.getAttribute('data-name')||'').localeCompare(b.getAttribute('data-name')||'','ar');
      return cards.indexOf(a)-cards.indexOf(b);
    });
    sorted.forEach(function(c){grid.appendChild(c);});
  });
  if(searchEl)searchEl.addEventListener('input',function(){state.q=searchEl.value.trim();apply();});
  document.querySelectorAll('.faq-q').forEach(function(q){
    q.addEventListener('click',function(){
      var item=q.parentElement;
      var open=item.classList.contains('open');
      document.querySelectorAll('.faq-item').forEach(function(i){i.classList.remove('open');});
      if(!open)item.classList.add('open');
    });
  });
  apply();
})();
