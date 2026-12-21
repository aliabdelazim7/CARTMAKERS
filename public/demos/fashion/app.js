
(function(){
var S = window.STORE, PAGE = document.body.getAttribute('data-page');
var CART_KEY = 'cm_cart_' + S.key, ORD_KEY = 'cm_orders_' + S.key;
function money(n){ return (Number(n)||0).toLocaleString('en-US') + ' ج.م'; }
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function read(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)||'null'); return v==null?d:v }catch(e){ return d } }
function write(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)) }catch(e){} }
function cart(){ var a=read(CART_KEY,[]); return Array.isArray(a)?a:[] }
function saveCart(a){ write(CART_KEY,a); syncBadge() }
function orders(){ var a=read(ORD_KEY,[]); return Array.isArray(a)?a:[] }
function saveOrders(a){ write(ORD_KEY,a) }
function byId(id){ for(var i=0;i<S.items.length;i++){ if(S.items[i].id===id) return S.items[i] } return null }
function count(){ return cart().reduce(function(n,l){ return n + (Number(l.qty)||0) },0) }
function total(){ return cart().reduce(function(n,l){ var p=byId(l.id); return n + (p? p.price*l.qty : 0) },0) }
function money(n){ return (Number(n)||0).toLocaleString('en-US') + ' ج.م' }
function syncBadge(){
  var n=count(), els=document.querySelectorAll('[data-cart-count]');
  for(var i=0;i<els.length;i++){ els[i].textContent=n }
  var bar=document.getElementById('cartBar');
  if(bar){ bar.style.display = n? 'flex':'none';
    var t=document.getElementById('cartBarTotal'); if(t) t.textContent=money(total());
    var c=document.getElementById('cartBarCount'); if(c) c.textContent=n;
  }
}
function swatch(c){ return '<span class="sw" style="background:'+((S.colors||{})[c]||'#ccc')+'"></span>' }

function renderGrid(cat){
  var box=document.getElementById('pgrid'); if(!box) return;
  var list=S.items.filter(function(p){ return !cat || cat==='all' || p.cat===cat });
  var cnt=document.getElementById('pcount'); if(cnt) cnt.textContent=list.length;
  box.innerHTML=list.map(function(p){
    return '<article class="pcard"><a href="product.html?id='+p.id+'">'+
      '<div class="pm"><img src="img/'+p.img+'" alt="'+p.name+'" loading="lazy" width="700" height="933"><span class="ptag">'+p.tag+'</span></div>'+
      '<div class="pb"><h3>'+p.name+'</h3>'+
      '<div class="pr">'+money(p.price)+'<small>سعر تجريبي</small></div>'+
      '<div class="sws">'+p.colors.map(swatch).join('')+'<span style="font-size:10.5px;color:var(--slate);margin-inline-start:2px">'+p.sizes.length+' مقاس</span></div>'+
      '</div></a></article>';
  }).join('');
  if(!list.length){ box.innerHTML='<div class="empty2" style="grid-column:1/-1">مفيش منتجات في القسم ده دلوقتي.</div>' }
}

function renderProduct(){
  var id=new URLSearchParams(location.search).get('id'), p=byId(id)||S.items[0];
  if(!p) return;
  document.title = p.name + ' — ' + S.title;
  var st={size:'',color:'',qty:1};
  var box=document.getElementById('pdRoot');
  box.innerHTML =
    '<div class="pd"><div class="pd-media"><img src="img/'+p.img+'" alt="'+p.name+'" width="700" height="933"></div>'+
    '<div><div class="crumbs" style="margin:0 0 6px"><a href="index.html">الرئيسية</a><i>/</i><a href="index.html#grid">التشكيلة</a><i>/</i><span>'+p.tag+'</span></div>'+
    '<h1>'+p.name+'</h1>'+
    '<div class="pprice">'+money(p.price)+'<small>سعر تجريبي للعرض</small></div>'+
    '<div class="pdemo">المنتجات والأسعار هنا تجريبية للعرض بس — مفيش بيع حقيقي ومفيش أي بيانات بتوصل لمتجر.</div>'+
    '<span class="lbl">اللون</span><div class="chips2" id="pColors">'+p.colors.map(function(c,i){
        return '<button class="ch2'+(i===0?' on':'')+'" type="button" data-color="'+c+'">'+swatch(c)+c+'</button>' }).join('')+'</div>'+
    '<span class="lbl">المقاس</span><div class="chips2" id="pSizes">'+p.sizes.map(function(s){
        return '<button class="ch2" type="button" data-size="'+s+'">'+s+'</button>' }).join('')+'</div>'+
    '<div class="ferr" id="pErr"></div>'+
    '<span class="lbl">الكمية</span><div class="qty"><button type="button" id="qMinus">−</button><span id="qVal">1</span><button type="button" id="qPlus">+</button></div>'+
    '<div class="acts"><button class="btn btn-lime" id="pAdd" type="button">أضف للسلة</button><a class="btn btn-ghost" href="cart.html">السلة</a></div>'+
    '<div class="pd-acc"><div class="acc"><h4>الوصف</h4><p>'+p.desc+'</p></div>'+
      '<div class="acc"><h4>المقاسات المتاحة</h4><p>'+p.sizes.join(' · ')+' — لو بين مقاسين اختار الأكبر.</p></div>'+
      '<div class="acc"><h4>التوصيل والاستبدال</h4><p>الشحن بيتحدد بعد تأكيد الطلب حسب المحافظة. الاستبدال متاح خلال [مدة الاستبدال] بشرط إن المنتج متستخدمش.</p></div></div>'+
    '</div></div>';
  st.color=p.colors[0];
  function bind(sel,attr,key){
    [].forEach.call(document.querySelectorAll(sel+' .ch2'),function(b){
      b.addEventListener('click',function(){
        [].forEach.call(document.querySelectorAll(sel+' .ch2'),function(x){x.classList.remove('on')});
        b.classList.add('on'); st[key]=b.getAttribute(attr);
      });
    });
  }
  bind('#pColors','data-color','color'); bind('#pSizes','data-size','size');
  document.getElementById('qMinus').addEventListener('click',function(){ if(st.qty>1){st.qty--; document.getElementById('qVal').textContent=st.qty} });
  document.getElementById('qPlus').addEventListener('click',function(){ if(st.qty<20){st.qty++; document.getElementById('qVal').textContent=st.qty} });
  document.getElementById('pAdd').addEventListener('click',function(){
    var e=document.getElementById('pErr');
    if(!st.size){ e.textContent='اختار المقاس الأول.'; e.classList.add('show'); return }
    e.classList.remove('show');
    var a=cart(), found=null;
    for(var i=0;i<a.length;i++){ if(a[i].id===p.id && a[i].size===st.size && a[i].color===st.color) found=a[i] }
    if(found){ found.qty += st.qty } else { a.push({id:p.id,size:st.size,color:st.color,qty:st.qty}) }
    saveCart(a);
    this.textContent='اتضاف للسلة ✓';
    setTimeout(function(){ location.href='cart.html' }, 500);
  });
  syncBadge();
}

function renderCart(){
  var a=cart(), items=document.getElementById('cItems'), sum=document.getElementById('cSum'),
      form=document.getElementById('cForm');
  if(!items) return;
  if(!a.length){
    items.innerHTML='<div class="empty2">السلة فاضية.<br><a href="index.html#grid" style="color:var(--ink);font-weight:600">شوف التشكيلة</a></div>';
    sum.innerHTML=''; if(form) form.style.display='none'; syncBadge(); return;
  }
  items.innerHTML=a.map(function(l,i){
    var p=byId(l.id); if(!p) return '';
    return '<div class="citem"><img src="img/'+p.img+'" alt="'+p.name+'">'+
      '<div class="ci"><div class="cn">'+p.name+'</div>'+
      '<div class="cm">المقاس: '+esc(l.size)+' · اللون: '+esc(l.color)+'</div>'+
      '<div class="cbot"><div class="cprice">'+money(p.price*l.qty)+'<small style="font-weight:400;color:var(--slate);font-size:10.5px"> · سعر تجريبي</small></div>'+
      '<div style="display:flex;align-items:center;gap:6px">'+
        '<button class="rm" data-minus="'+i+'" type="button" style="color:var(--ink)">−</button><span style="font:600 12.5px sans-serif">'+esc(l.qty)+'</span>'+
        '<button class="rm" data-plus="'+i+'" type="button" style="color:var(--ink)">+</button>'+
        '<button class="rm" data-rm="'+i+'" type="button">حذف</button></div></div></div></div>';
  }).join('');
  sum.innerHTML='<div class="sumbox"><div class="r"><span>عدد القطع</span><b>'+count()+'</b></div>'+
    '<div class="r"><span>الإجمالي (أسعار تجريبية)</span><b class="tot">'+money(total())+'</b></div>'+
    '<div class="r" style="border:0;font-size:11.5px;color:var(--slate)">الشحن بيتحدد بعد تأكيد الطلب — مفيش دفع حقيقي في النموذج ده.</div></div>';
  [].forEach.call(items.querySelectorAll('[data-rm]'),function(b){ b.addEventListener('click',function(){
    var i=+b.getAttribute('data-rm'), a2=cart(); a2.splice(i,1); saveCart(a2); renderCart(); }) });
  [].forEach.call(items.querySelectorAll('[data-plus]'),function(b){ b.addEventListener('click',function(){
    var i=+b.getAttribute('data-plus'), a2=cart(); a2[i].qty=Math.min(20,(a2[i].qty||1)+1); saveCart(a2); renderCart(); }) });
  [].forEach.call(items.querySelectorAll('[data-minus]'),function(b){ b.addEventListener('click',function(){
    var i=+b.getAttribute('data-minus'), a2=cart(); a2[i].qty=(a2[i].qty||1)-1;
    if(a2[i].qty<1){ a2.splice(i,1) } saveCart(a2); renderCart(); }) });
  syncBadge();
  var btn=document.getElementById('cSubmit');
  if(btn){ btn.addEventListener('click',function(){
    var nm=(document.getElementById('fName').value||'').trim(),
        ph=(document.getElementById('fPhone').value||'').replace(/[^0-9+]/g,''),
        ct=(document.getElementById('fCity').value||'').trim(),
        ad=(document.getElementById('fAddr').value||'').trim(),
        nt=(document.getElementById('fNotes').value||'').trim(),
        e=document.getElementById('cErr');
    function bad(m){ e.textContent=m; e.classList.add('show') }
    if(nm.length<3) return bad('اكتب الاسم بالكامل.');
    if(!/^\+?[0-9]{9,15}$/.test(ph)) return bad('رقم الموبايل مش مظبوط — اكتب 11 رقم مثلًا.');
    if(!ct) return bad('اختار المحافظة.');
    if(ad.length<8) return bad('اكتب العنوان بالتفصيل.');
    e.classList.remove('show');
    var items=a.map(function(l){ var p=byId(l.id); return {id:l.id,name:p.name,size:l.size,color:l.color,qty:l.qty,price:p.price} });
    var no=S.prefix+'-'+Math.floor(Math.random()*90000+10000)+'-'+Date.now().toString(36).slice(-2).toUpperCase();
    var o={no:no,created:new Date().toISOString(),name:nm,phone:ph,city:ct,address:ad,notes:nt,items:items,total:total(),status:'new'};
    var all=orders(); all.push(o); saveOrders(all); saveCart([]);
    document.getElementById('ordNo').textContent=no;
    document.getElementById('ordSum').innerHTML=
      items.map(function(it){ return '<div class="oline"><span>'+esc(it.name)+' ('+esc(it.size)+' · '+esc(it.color)+') × '+esc(it.qty)+'</span><b>'+money(it.price*it.qty)+'</b></div>' }).join('')+
      '<div class="oline"><span>الإجمالي</span><b>'+money(o.total)+'</b></div>'+
      '<div class="oline"><span>الاسم</span><b>'+esc(o.name)+'</b></div>'+
      '<div class="oline"><span>الموبايل</span><b dir="ltr">'+esc(o.phone)+'</b></div>'+
      '<div class="oline"><span>العنوان</span><b>'+esc(o.city)+' — '+esc(o.address)+'</b></div>'+
      '<div class="oline"><span>الحالة</span><b>طلب جديد</b></div>';
    document.getElementById('cWrap').style.display='none';
    document.getElementById('cDone').style.display='block';
    syncBadge();
    try{ document.getElementById('cDone').scrollIntoView({behavior:'smooth',block:'center'}) }catch(err){}
  }) }
}

function renderAdmin(){
  var all=orders().slice().sort(function(a,b){ return (b.created||'').localeCompare(a.created||'') });
  var today=new Date().toISOString().slice(0,10);
  function isToday(o){ return (o.created||'').slice(0,10)===today }
  var el=function(id){ return document.getElementById(id) };
  if(el('aToday')) el('aToday').textContent=all.filter(isToday).length;
  if(el('aNew')) el('aNew').textContent=all.filter(function(o){return o.status==='new'}).length;
  if(el('aConf')) el('aConf').textContent=all.filter(function(o){return o.status==='confirmed'}).length;
  var on=document.querySelector('.tab2.on'), tab=on?on.getAttribute('data-tab'):'all';
  var rows=all.filter(function(o){ return tab==='all'|| o.status===tab });
  var box=el('oList');
  if(!rows.length){ box.innerHTML='<div class="empty2">مفيش طلبات '+(tab==='all'?'لسه':'في الحالة دي')+'.<br>اعمل طلب من المتجر وهتلاقيه هنا على طول.</div>'; return }
  var badge=function(s){ return '<span class="badge2 '+(s==='new'?'new':s==='confirmed'?'confirmed':'cancelled')+'">'+(s==='new'?'طلب جديد':s==='confirmed'?'مؤكد':'ملغي')+'</span>' };
  box.innerHTML=rows.map(function(o){
    return '<div class="ocard"><div class="oh"><div><div class="onum">'+esc(o.no)+'</div>'+
      '<div style="font-size:14px;font-weight:600;margin-top:4px">'+esc(o.name)+'</div>'+
      '<div class="onum" style="font-size:12px;color:var(--slate)">'+esc(o.phone)+'</div></div>'+badge(o.status)+'</div>'+
      '<div class="om">'+esc(o.city)+' — '+esc(o.address)+(o.notes?'<br>ملاحظات: '+esc(o.notes):'')+'</div>'+
      '<div class="oitems">'+o.items.map(function(it){ return esc(it.name)+' ('+esc(it.size)+' · '+esc(it.color)+') × '+esc(it.qty)+' — '+money(it.price*it.qty) }).join('<br>')+
      '<br><b>الإجمالي: '+money(o.total)+'</b></div>'+
      '<div class="acts">'+(o.status!=='confirmed'?'<button class="ok" data-ok="'+esc(o.no)+'">تأكيد</button>':'')+
      (o.status!=='cancelled'?'<button class="no" data-no="'+esc(o.no)+'">إلغاء</button>':'')+'</div></div>';
  }).join('');
  [].forEach.call(box.querySelectorAll('[data-ok]'),function(b){ b.addEventListener('click',function(){
    var a=orders(); a.forEach(function(o){ if(o.no===b.getAttribute('data-ok')) o.status='confirmed' }); saveOrders(a); renderAdmin(); }) });
  [].forEach.call(box.querySelectorAll('[data-no]'),function(b){ b.addEventListener('click',function(){
    var a=orders(); a.forEach(function(o){ if(o.no===b.getAttribute('data-no')) o.status='cancelled' }); saveOrders(a); renderAdmin(); }) });
}

document.addEventListener('DOMContentLoaded',function(){
  var mb=document.getElementById('menuBtn'), mn=document.getElementById('mobileNav');
  if(mb&&mn) mb.addEventListener('click',function(){ var o=mn.classList.toggle('open'); mb.setAttribute('aria-expanded',o?'true':'false') });
  syncBadge();
  if(PAGE==='home'){
    var chips=document.querySelectorAll('#pchips .chip-btn');
    [].forEach.call(chips,function(b){ b.addEventListener('click',function(){
      [].forEach.call(chips,function(x){x.classList.remove('on')}); b.classList.add('on');
      renderGrid(b.getAttribute('data-cat'));
    }) });
    renderGrid('all');
    [].forEach.call(document.querySelectorAll('.faq-q'),function(q){ q.addEventListener('click',function(){
      var it=q.parentElement, open=it.classList.contains('open');
      [].forEach.call(document.querySelectorAll('.faq-item'),function(i){i.classList.remove('open')});
      if(!open) it.classList.add('open'); }) });
  }
  if(PAGE==='product') renderProduct();
  if(PAGE==='cart') renderCart();
  if(PAGE==='admin'){ renderAdmin();
    [].forEach.call(document.querySelectorAll('.tab2'),function(b){ b.addEventListener('click',function(){
      [].forEach.call(document.querySelectorAll('.tab2'),function(x){x.classList.remove('on')});
      b.classList.add('on'); renderAdmin(); }) });
  }
});
})();
