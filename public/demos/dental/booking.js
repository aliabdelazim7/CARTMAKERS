(function(){
var KEY='cm_demo_bookings_dental', PREFIX='DN', ADMIN='/demos/dental/admin/', SLOTS=["10:00", "10:30", "11:00", "11:30", "12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30"], DAYS=7;
function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return '&#'+c.charCodeAt(0)+';'})}
function load(){try{var a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
function ymd(d){var m=('0'+(d.getMonth()+1)).slice(-2),dd=('0'+d.getDate()).slice(-2);return d.getFullYear()+'-'+m+'-'+dd}
function fmtDate(s){var p=s.split('-');var d=new Date(+p[0],+p[1]-1,+p[2]);
  try{return d.toLocaleDateString('ar-EG',{weekday:'long',day:'numeric',month:'long'})}catch(e){return s}}
function taken(date,time){return load().some(function(b){return b.date===date&&b.time===time&&b.status!=='cancelled'})}
var state={service:'',date:'',time:''};
var elSvc=document.getElementById('bkService'),elDays=document.getElementById('bkDays'),
    elSlots=document.getElementById('bkSlots'),elName=document.getElementById('bkName'),
    elPhone=document.getElementById('bkPhone'),elErr=document.getElementById('bkErr'),
    elDone=document.getElementById('bkDone'),elForm=document.getElementById('bkForm');
function renderDays(){
  var h='',now=new Date();
  for(var i=0;i<DAYS;i++){
    var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),v=ymd(d),lbl='';
    try{lbl=d.toLocaleDateString('ar-EG',{weekday:'short'})}catch(e){}
    h+='<button class="day'+(state.date===v?' on':'')+'" type="button" data-date="'+v+'">'+lbl+' '+d.getDate()+'/'+(d.getMonth()+1)+'</button>';
  }
  elDays.innerHTML=h;
  [].forEach.call(elDays.querySelectorAll('.day'),function(b){
    b.addEventListener('click',function(){state.date=b.getAttribute('data-date');state.time='';renderDays();renderSlots()});
  });
}
function renderSlots(){
  if(!state.date){elSlots.innerHTML='<div class="slotempty">اختار اليوم الأول عشان تشوف المواعيد الفاضية.</div>';return}
  var free=SLOTS.filter(function(t){return !taken(state.date,t)});
  if(!free.length){elSlots.innerHTML='<div class="slotempty">كل مواعيد اليوم ده محجوزة. جرّب يوم تاني.</div>';return}
  elSlots.innerHTML=free.map(function(t){return '<button class="slot'+(state.time===t?' on':'')+'" type="button" data-time="'+t+'">'+t+'</button>'}).join('');
  [].forEach.call(elSlots.querySelectorAll('.slot'),function(b){
    b.addEventListener('click',function(){state.time=b.getAttribute('data-time');renderSlots()});
  });
}
function err(m){elErr.textContent=m;elErr.classList.add('show')}
document.getElementById('bkSubmit').addEventListener('click',function(){
  elErr.classList.remove('show');
  if(!state.service){err('اختار الخدمة الأول.');return}
  if(!state.date){err('اختار اليوم.');return}
  if(!state.time){err('اختار الميعاد.');return}
  var nm=(elName.value||'').trim(),ph=(elPhone.value||'').replace(/[^0-9+]/g,'');
  if(nm.length<3){err('اكتب اسمك بالكامل.');return}
  if(!/^\+?[0-9]{9,15}$/.test(ph)){err('رقم الموبايل مش مظبوط — اكتب 11 رقم مثلًا.');return}
  if(taken(state.date,state.time)){err('الميعاد ده اتحجز في نفس اللحظة. اختار ميعاد تاني.');renderSlots();return}
  var list=load();
  var ref=PREFIX+'-'+Math.floor(Math.random()*9000+1000)+'-'+Date.now().toString(36).slice(-2).toUpperCase();
  var b={id:ref,name:nm,phone:ph,service:state.service,date:state.date,time:state.time,status:'pending',created:new Date().toISOString()};
  list.push(b);save(list);
  document.getElementById('bkRef').textContent=ref;
  document.getElementById('bkSum').innerHTML=
    '<div><span>الخدمة</span><b>'+esc(b.service)+'</b></div>'+
    '<div><span>اليوم</span><b>'+fmtDate(b.date)+'</b></div>'+
    '<div><span>الميعاد</span><b>'+b.time+'</b></div>'+
    '<div><span>الاسم</span><b>'+esc(b.name)+'</b></div>'+
    '<div><span>الموبايل</span><b dir="ltr">'+b.phone+'</b></div>'+
    '<div><span>الحالة</span><b>قيد التأكيد</b></div>';
  elForm.style.display='none';elDone.classList.add('show');
  try{elDone.scrollIntoView({behavior:'smooth',block:'center'})}catch(e){}
});
document.getElementById('bkAgain').addEventListener('click',function(){
  state.time='';elName.value='أحمد تجريبي';elPhone.value='01000000000';elErr.classList.remove('show');
  elDone.classList.remove('show');elForm.style.display='';renderDays();renderSlots();
});
[].forEach.call(document.querySelectorAll('[data-service]'),function(a){
  a.addEventListener('click',function(){
    var v=a.getAttribute('data-service');
    if(elSvc){for(var i=0;i<elSvc.options.length;i++){if(elSvc.options[i].value===v){elSvc.selectedIndex=i;break}}}
    state.service=v;
    if(!state.date){state.date=ymd(new Date());renderDays();renderSlots()}
  });
});
if(elSvc){elSvc.addEventListener('change',function(){state.service=elSvc.value})}
state.service=elSvc?elSvc.value:'';
state.date=ymd(new Date());
renderDays();renderSlots();
})();
