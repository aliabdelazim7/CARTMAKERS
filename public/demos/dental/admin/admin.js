(function(){
var KEY='cm_demo_bookings_dental';
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function ymd(d){var m=('0'+(d.getMonth()+1)).slice(-2),dd=('0'+d.getDate()).slice(-2);return d.getFullYear()+'-'+m+'-'+dd}
function fmtDate(s){var p=s.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]);
  try{return d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}catch(e){return s}}
var today=ymd(new Date()),tab='all';
function badge(s){return '<span class="badge '+esc(s)+'">'+(s==='pending'?'قيد التأكيد':s==='confirmed'?'مؤكد':'ملغي')+'</span>'}
function setStatus(id,st){var a=load();a.forEach(function(b){if(b.id===id)b.status=st});save(a);render()}
function render(){
  var all=load().slice().sort(function(a,b){return (a.date+a.time).localeCompare(b.date+b.time)});
  var t=all.filter(function(b){return b.date===today});
  document.getElementById('sToday').textContent=t.length;
  document.getElementById('sPend').textContent=all.filter(function(b){return b.status==='pending'}).length;
  document.getElementById('sConf').textContent=all.filter(function(b){return b.status==='confirmed'}).length;
  var rows=tab==='today'?t:all,box=document.getElementById('list');
  if(!rows.length){box.innerHTML='<div class="adm-empty">مفيش حجوزات '+(tab==='today'?'النهارده':'لسه')+'.<br>اعمل حجز من صفحة الديمو وهتلاقيه هنا على طول.</div>';return}
  box.innerHTML=rows.map(function(b){
    return '<div class="brow"><div class="bt"><div><div class="nm">'+esc(b.name)+'</div><div class="ph" dir="ltr">'+esc(b.phone)+'</div></div>'+badge(b.status)+'</div>'+
      '<div class="meta2">'+esc(b.service)+'<br>'+esc(fmtDate(b.date))+' · <b>'+esc(b.time)+'</b><br>رقم الحجز: <span dir="ltr">'+esc(b.id)+'</span></div>'+
      '<div class="acts">'+(b.status!=='confirmed'?'<button class="ok" data-ok="'+esc(b.id)+'">تأكيد</button>':'')+
      (b.status!=='cancelled'?'<button class="no" data-no="'+esc(b.id)+'">إلغاء</button>':'')+'</div></div>';
  }).join('');
  [].forEach.call(box.querySelectorAll('[data-ok]'),function(x){x.addEventListener('click',function(){setStatus(x.getAttribute('data-ok'),'confirmed')})});
  [].forEach.call(box.querySelectorAll('[data-no]'),function(x){x.addEventListener('click',function(){setStatus(x.getAttribute('data-no'),'cancelled')})});
}
[].forEach.call(document.querySelectorAll('.tab'),function(b){
  b.addEventListener('click',function(){
    [].forEach.call(document.querySelectorAll('.tab'),function(x){x.classList.remove('on')});
    b.classList.add('on');tab=b.getAttribute('data-tab');render();
  });
});
var clr=document.getElementById('clearAll');
if(clr){clr.addEventListener('click',function(){if(confirm('تمسح كل الحجوزات التجريبية من الجهاز ده؟')){save([]);render()}})}
render();setInterval(render,4000);
})();
