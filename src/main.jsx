import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowLeft, ArrowUpLeft, Check, ChevronDown, ChevronLeft, CircleCheck, Menu, X, Sparkles, ShoppingBag, Truck, BarChart3, MessageCircle, AtSign, Share2, Music2, Mail } from 'lucide-react';
import './styles.css';
import { servicePages, insightArticles } from './seoContent.jsx';
import { InteractiveHeroControlRoom } from './components/InteractiveHero.jsx';
import { LaunchSprintAndGuarantees, PackageComparisonMatrix } from './components/TrustAndCompare.jsx';
import { linkMap } from './data/insights.js';
import { PackageBreakdown } from './components/PackageBreakdown.jsx';
import { PlatformsBar } from './components/PlatformsBar.jsx';
import { QumraStrip, QumraBand } from './components/QumraBand.jsx';
import { ContactFooter } from './components/Footer.jsx';
import { NICHES } from './data/niches.js';
import { organizationNode, websiteNode, nicheSchema } from './data/schema.js';
const lazyNamed = (loader, name) => lazy(() => loader().then(m => ({ default: m[name] })));
const loadExtra = () => import('./components/ExtraPages.jsx');
const ContactUsPage = lazyNamed(loadExtra, 'ContactUsPage');
const BlogIndexPage = lazyNamed(loadExtra, 'BlogIndexPage');
const PrivacyAndPoliciesPage = lazyNamed(loadExtra, 'PrivacyAndPoliciesPage');
const AboutUsPage = lazyNamed(loadExtra, 'AboutUsPage');
const NichePage = lazyNamed(() => import('./components/NichePages.jsx'), 'NichePage');
const NicheTemplates = lazyNamed(() => import('./components/NicheTemplates.jsx'), 'NicheTemplates');
import { getBlueprintMeta } from './data/blueprints.js';
import { projects } from './data/projects.js';
import { qumraStores } from './data/qumraStores.js';
import { DETAILED_PACKAGES, ECOMMERCE_PACKAGES, COURSE_PACKAGES, COURSE_PACKAGE_NOTE, TRAVEL_PACKAGES, CLINIC_PACKAGES } from './data/packages.js';
import { SITE_CONFIG } from './data/siteConfig.js';

const ALL_PACKAGES = [...DETAILED_PACKAGES, ...ECOMMERCE_PACKAGES, ...COURSE_PACKAGES, ...TRAVEL_PACKAGES, ...CLINIC_PACKAGES];
function readSavedSelection(){
  try{
    if(typeof sessionStorage==='undefined') return null;
    const v=JSON.parse(sessionStorage.getItem('cm_selection')||'null');
    if(!v) return null;
    const okCategory=PACKAGE_CATEGORIES.some(c=>c.id===v.category);
    const okPackage=ALL_PACKAGES.some(p=>p.id===v.site);
    return okCategory&&okPackage?v:null;
  }catch(e){ return null }
}
const PACKAGE_CATEGORIES = [
  { id:'stores', label:'المتاجر الإلكترونية', list:ECOMMERCE_PACKAGES, note:'كتالوج وCheckout ودفع وشحن — الأرقام دي هي باقات المتاجر المعلنة.' },
  { id:'travel', label:'مواقع الرحلات', list:TRAVEL_PACKAGES, note:'برامج ووجهات وطلب حجز — نفس أسعار المواقع (5,000 / 7,000 / 10,000).' },
  { id:'sites', label:'المواقع التعريفية والشركات', list:DETAILED_PACKAGES, note:'موقع يعرّف بخدماتك ويستقبل الطلبات — 5,000 / 7,000 / 10,000.' },
  { id:'clinics', label:'مواقع العيادات', list:CLINIC_PACKAGES, note:'دكاترة وخدمات وحجز على واتساب — نفس أسعار المواقع (5,000 / 7,000 / 10,000).' },
  { id:'academies', label:'الأكاديميات ومنصات الكورسات', list:COURSE_PACKAGES, note:COURSE_PACKAGE_NOTE },
];
const SHOW_MARKETING_ADDONS = false;

const marketingAddons = [
  { id:'media', name:'Media Buying', price:0, note:'إدارة الحملات والإعلانات — تسعير حسب الميزانية والنطاق' },
  { id:'content', name:'Social & Content', price:0, note:'خطة محتوى وإدارة شهرية — تسعير حسب عدد القنوات والمخرجات' },
  { id:'creative', name:'Creative & Design', price:0, note:'تصميمات إعلانات ومواد بيع — تسعير حسب عدد الـAssets' },
  { id:'tracking', name:'Tracking & Analytics', price:2500, note:'إعداد Events وGA4 وPixels وDashboard مبدئي' },
  { id:'cro', name:'CRO & Checkout Fixes', price:3500, note:'مراجعة وتحسين رحلة التحويل والـCheckout' },
  { id:'photo', name:'Product Photography', price:0, note:'تصوير المنتجات — تسعير حسب العدد والموقع' }
];
const SITE_URL = 'https://www.cart-makers.com';
const SOCIAL_IMAGE = `${SITE_URL}/assets/cartmakers-social-cover.png`;
const CONTACT = {
  email: 'contact@cart-makers.com',
  emailHref: 'mailto:contact@cart-makers.com',
  whatsapp: '201558334626',
  whatsappHref: 'https://wa.me/201558334626?text=%D8%A3%D9%87%D9%84%D9%8B%D8%A7%D8%8C%20محتاج%20أعرف%20أنسب%20حل%20لموقعي%20أو%20متجري.%20ممكن%20تفاصيل%20الباقات%20والخطوات؟',
  facebook: SITE_CONFIG.social.facebook,
  instagram: SITE_CONFIG.social.instagram,
  tiktok: SITE_CONFIG.social.tiktok
};
const OFFER_MESSAGE = 'أهلًا، عايز أبدأ عرض «متجر جاهز للبيع في أسبوع» — هبعت صور 5 منتجات.';
const OFFER_WHATSAPP_HREF = `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(OFFER_MESSAGE)}`;
function getWhatsappHref(packageName){
  const msg = packageName
    ? `أهلًا، مهتم بباقة ${packageName} لموقعي أو متجري. ممكن تفاصيل الخطوات؟`
    : 'أهلًا، محتاج أعرف أنسب حل لموقعي أو متجري. ممكن تفاصيل الباقات والخطوات؟';
  return `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`;
}
	const SOCIAL_LINKS = [
	  { label: 'Facebook', href: CONTACT.facebook, Icon: Share2 },
	  { label: 'Instagram', href: CONTACT.instagram, Icon: AtSign },
	  { label: 'TikTok', href: CONTACT.tiktok, Icon: Music2 }
	];
	function trackEvent(name, params={}){ if(typeof window!=='undefined' && typeof window.fbq==='function') window.fbq('trackCustom',name,params); }
	const SERVICE_MENU=[
	  ['/services/ecommerce','المتاجر الإلكترونية'],
	  ['/services/website','مواقع الشركات'],
	  ['/services/wordpress','تطوير WordPress'],
	  ['/services/clinics','مواقع العيادات'],
	  ['/services/real-estate','مواقع العقارات'],
	  ['/services/courses','منصات الكورسات و LMS'],
	  ['/services/tourism','مواقع السياحة والرحلات'],
	  ['/services/checkout','تحسين الـCheckout والـCRO'],
	  ['/services/tracking','التتبع والتحليلات']
	];
	function ServicesMenu({close}){
	  const [open,setOpen]=useState(false);
	  const timer=useRef(null);
	  const enter=()=>{ clearTimeout(timer.current); setOpen(true); };
	  const leave=()=>{ clearTimeout(timer.current); timer.current=setTimeout(()=>setOpen(false),350); };
	  useEffect(()=>{
	    const onDocClick=(e)=>{ const t=e.target; if(!(t instanceof Element)||!t.closest('.nav-services')) setOpen(false); };
	    const onKey=(e)=>{ if(e.key==='Escape'){ setOpen(false); const b=document.querySelector('.nav-services-toggle'); if(b) b.focus(); } };
	    document.addEventListener('click',onDocClick);
	    document.addEventListener('keydown',onKey);
	    return ()=>{ document.removeEventListener('click',onDocClick); document.removeEventListener('keydown',onKey); };
	  },[]);
	  return <div className="nav-services" onMouseEnter={enter} onMouseLeave={leave}>
	    <button type="button" className="nav-services-toggle" aria-expanded={open} aria-haspopup="true" aria-controls="services-menu" onClick={(e)=>{e.stopPropagation();setOpen(o=>!o);}}>
	      خدماتنا <ChevronDown size={14} aria-hidden="true"/>
	    </button>
	    <ul id="services-menu" className={open?'nav-services-menu open':'nav-services-menu'}>
	      {SERVICE_MENU.map(([path,label])=><li key={path}><a href={path} onClick={()=>{setOpen(false);close();}}>{label}</a></li>)}
	    </ul>
	  </div>;
	}
	function SiteHeader({isHome=false}){
	  const [menuOpen,setMenuOpen]=useState(false);
	  const close=()=>setMenuOpen(false);
	  const homePrefix=isHome?'':'/';
	  return <header className="nav shell"><a className="skip-link" href="#main-content">تخطَّ إلى المحتوى</a><a className="brand" href={`${homePrefix}#top`} onClick={close}><img className="brand-logo" src="/assets/cartmakers-new-logo.webp" alt="CartMakers — اللوجو الرسمي"/></a><button type="button" className="menu-toggle" onClick={()=>setMenuOpen(!menuOpen)} aria-label="القائمة" aria-expanded={menuOpen}>{menuOpen?<X/>:<Menu/>}</button><nav className={menuOpen?'nav-links open':'nav-links'}><ServicesMenu close={close}/><a href={`${homePrefix}#packages`} onClick={close}>الباقات</a><a href="/portfolio" onClick={close}>النماذج</a><a href="/about" onClick={close}>من نحن</a><a href="/insights" onClick={close}>المدونة</a><a href="/contact" onClick={close}>تواصل معنا</a><a className="nav-cta" href={isHome?'#contact':'/contact'} onClick={close}>ابدأ مشروعك <ArrowLeft size={16}/></a></nav></header>;
	}



const diagnosticQuestions = [
  { id:'channel', label:'أغلب الطلب بيجيلك منين؟', options:[['social','Instagram / WhatsApp'],['marketplace','Marketplace'],['store','متجر موجود'],['mixed','أكثر من قناة']] },
  { id:'stage', label:'أنت في أي مرحلة؟', options:[['new','لسه هنبدأ'],['leaking','عندي طلب والرحلة بتسرّب'],['scaling','عندي متجر وعايز أكبر'],['rebuild','عايز أعيد البناء']] },
  { id:'catalog', label:'حجم الكتالوج تقريبًا؟', options:[['small','أقل من ٣٠ منتج'],['medium','٣٠–١٥٠ منتج'],['large','أكثر من ١٥٠ منتج']] },
  { id:'pain', label:'أكبر مشكلة دلوقتي؟', options:[['checkout','Checkout / دفع / COD'],['catalog','ترتيب المنتجات والمحتوى'],['tracking','Tracking وقياس'],['launch','إطلاق متجر من الصفر']] }
];
function CommerceDiagnostic({onComplete}){
  const [step,setStep]=useState(0),[answers,setAnswers]=useState({}),[result,setResult]=useState(null);
  const answer=(id,value)=>{const next={...answers,[id]:value};setAnswers(next);if(step<diagnosticQuestions.length-1)setStep(step+1);else{const recommendation=next.stage==='new'?'Starter Store':next.stage==='scaling'?'Premium Store':next.pain==='checkout'?'Business Store':next.pain==='launch'?'Business Store':'Business Store';const insight=next.pain==='checkout'?'أكبر فرصة عندك غالبًا في تقليل الاحتكاك بين المنتج والدفع.':next.pain==='tracking'?'قبل أي إنفاق إضافي، ثبّت القياس واعرف أين تتسرب الطلبات.':next.channel==='social'?'نحتاج نحول الطلب المتناثر من السوشيال إلى قناة مملوكة قابلة للقياس.':'نبدأ من ترتيب الرحلة والكتالوج قبل ما نكبر التنفيذ.';const value={recommendation,insight,answers:next};setResult(value);onComplete?.(value)}};
  if(result)return <div className="diagnostic-result"><div className="result-signal"><Sparkles size={20}/> قراءة أولية</div><h3>الخطوة الأقرب لحالتك: <em>{result.recommendation}</em></h3><p>{result.insight}</p><a className="button primary" href="#contact">كمّل تفاصيل مشروعك <ArrowLeft size={17}/></a><button className="diagnostic-reset" onClick={()=>{setStep(0);setAnswers({});setResult(null)}}>ابدأ من جديد</button></div>;
  const q=diagnosticQuestions[step];
  return <div className="diagnostic-card"><div className="diagnostic-top"><span>COMMERCE DIAGNOSTIC</span><b dir="ltr">0{step+1} / 0{diagnosticQuestions.length}</b></div><div className="diagnostic-progress"><span style={{width:`${((step+1)/diagnosticQuestions.length)*100}%`}}/></div><h3>{q.label}</h3><div className="diagnostic-options">{q.options.map(([value,label])=><button key={value} onClick={()=>answer(q.id,value)}>{label}<ArrowLeft size={16}/></button>)}</div><small>إجابة سريعة — مفيش إجابة غلط.</small></div>;
}
const clientTestimonials=[
  {name:'محمد صبحي',company:'LocalBrand Startup',quote:'شكرًا جدًا ليكم، المعاملة كانت فوق الممتازة. فريق الدعم والشركة كلها مخلّونيش محتاج أي حاجة. السايت معمول زي ما كنت محتاج وأحسن، وفريق الماركتنج ساعدني أعمل سايت مناسب لشغلي. وفضلوا معايا حتى بعد ما خلص السايت، واشتغلت معاهم في الماركتنج كمان. حاجة فوق الممتازة.'}
];
const STORE_OFFER_STACK = [
  { Icon: ShoppingBag, title: 'أول 20 منتج مرفوعين', desc: 'بالصور والأسعار، مقسّمين أقسام — والكتالوج يستوعب أكتر من كده.' },
  { Icon: Truck, title: 'الدفع والشحن مربوطين', desc: 'الدفع عند الاستلام وطرق الدفع، وأسعار الشحن لكل محافظة.' },
  { Icon: CircleCheck, title: 'أوردر تجريبي قبل التسليم', desc: 'بنعمل طلب حقيقي على المتجر ونتأكد إن الرحلة شغالة من المنتج لحد تأكيد الطلب.' },
  { Icon: MessageCircle, title: '14 يوم متابعة بعد التسليم', desc: 'أي حاجة في التشغيل بعد الإطلاق بنكون معاك فيها.' }
];
const STORE_OFFER_BONUS = ['دليل تصوير المنتجات بالموبايل', '3 كرييتيف جاهزين', 'خطة أول شهر إعلان'];
const STORE_OFFER_DEMOS = [
  { label: 'متجر ملابس — نموذج شغّال', href: '/demos/fashion/', image: '/demos/fashion/img/hero-f.webp', note: 'افتحه من موبايلك وشوف تجربة الشراء كاملة' },
  { label: 'متجر أحذية — نموذج شغّال', href: '/demos/shoes/', image: '/demos/shoes/img/hero-s.webp', note: 'نفس الهيكل بمقاسات وفلتر للمنتجات' },
  { label: '9TEN — من تنفيذنا', href: 'https://9tenstore-eg.com', external: true, image: '/portfolio/9ten.webp', note: 'متجر حقيقي شغّال لعميل' }
];
function StickyOfferBar({categoryLabel,packageName,price,isStore}){
  const [show,setShow]=useState(false);
  const shown=useRef(false);
  useEffect(()=>{
    const onScroll=()=>{
      const contact=document.getElementById('contact');
      const rect=contact?contact.getBoundingClientRect():null;
      const nearForm=!!rect&&rect.top<window.innerHeight*0.85&&rect.bottom>window.innerHeight*0.15;
      const next=window.scrollY>520&&!nearForm;
      if(next===shown.current)return;
      shown.current=next;
      setShow(next);
      document.body.classList.toggle('offer-bar-open',next);
    };
    onScroll();
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll);
    return ()=>{window.removeEventListener('scroll',onScroll);window.removeEventListener('resize',onScroll);document.body.classList.remove('offer-bar-open')};
  },[]);
  return <div className={show?'sticky-offer show':'sticky-offer'} aria-hidden={!show}>
    <div className="sticky-offer-price"><strong dir="ltr">{price.toLocaleString('en-US')} جنيه</strong><span>{packageName} · {categoryLabel}</span></div>
    {isStore
      ? <a className="sticky-offer-cta" href={OFFER_WHATSAPP_HREF} target="_blank" rel="noreferrer">ابعت صور 5 منتجات <ArrowLeft size={15}/></a>
      : <a className="sticky-offer-cta" href="#contact">اطلب الباقة <ArrowLeft size={15}/></a>}
    <a className="sticky-offer-alt" href="#contact">اطلب مكالمة</a>
  </div>;
}

function StoreOfferSection(){
  return <section className="section offer-section shell" id="offer"><div className="section-head"><div><div className="section-kicker">OFFER / STORE LAUNCH IN 7 DAYS</div><h2>اللي بتاخده<br/><em>مقابل 5,000 جنيه.</em></h2></div><p>ده مش سعر متجر وخلاص. ده متجر شغّال بنسلّمه لك جاهز للبيع: كتالوج مرفوع، دفع وشحن مربوطين، وأوردر اتجرب قبل ما تستلم — والسعر ثابت ومعروف من الأول.</p></div><div className="offer-grid"><div className="offer-price-card"><span className="offer-price-kicker">السعر الكامل</span><strong className="offer-price" dir="ltr">5,000 <small>جنيه</small></strong><p>شامل الدومين والاستضافة أول سنة.</p><p className="offer-terms">50% مقدم، والباقي عند التسليم.</p><a className="button offer-cta" href={OFFER_WHATSAPP_HREF} target="_blank" rel="noreferrer">ابعت صور 5 منتجات وأبدأ <ArrowLeft size={18}/></a></div><div className="offer-stack">{STORE_OFFER_STACK.map(({ Icon, title, desc }, index)=><article key={title}><span dir="ltr">0{index+1}</span><Icon size={20} aria-hidden="true"/><h3>{title}</h3><p>{desc}</p></article>)}</div></div><div className="offer-guarantee"><div><div className="section-kicker">الضمان</div><h3>جاهز للبيع في 7 أيام عمل من استلام المحتوى.</h3><p>ولو اتأخرنا بسببنا: بنكمل الشغل مجانًا لحد ما يخلص، وبنضيف شهر متابعة على حسابنا.</p><p className="offer-followup">14 يوم متابعة تشغيل مجانًا بعد التسليم. الصيانة والتحديثات المستمرة بعد كده مش ضمن الباقة.</p></div><div className="offer-bonus"><div className="section-kicker">البونص</div><ul>{STORE_OFFER_BONUS.map(item=><li key={item}><Check size={16} aria-hidden="true"/>{item}</li>)}</ul></div></div><div className="offer-urgency"><p><b>بناخد دفعة كل أسبوع — 4 لـ 5 متاجر.</b> مفيش خصم، ومفيش «فاضل مكانين». دي طاقة الشغل الحقيقية، وبنقولها من الأول.</p></div><div className="offer-demos"><div className="section-kicker">شوف بعينك — نماذج شغّالة</div><div className="offer-demo-cards">{STORE_OFFER_DEMOS.map(demo=><a className="demo-card" key={demo.href} href={demo.href} {...(demo.external?{target:'_blank',rel:'noreferrer'}:{})}><img src={demo.image} alt={demo.label} loading="lazy" decoding="async" width="400" height="300"/><span>{demo.label}</span><small>{demo.note}</small></a>)}</div><p className="offer-foot-note">محتاج موقع تعريفي أو موقع لعيادتك؟ الباقات برضه من 5,000 جنيه — <a href="#packages">شوفها هنا</a>.</p></div></section>;
}

function TestimonialsSection(){
  return <section className="section testimonials-section shell reveal" id="testimonials"><div className="section-head"><div><div className="section-kicker">TRUST, NOT HYPE</div><h2>الثقة تتبني من<br/><em>دليل واضح.</em></h2></div><p>خطة تنفيذ واضحة من 5 لـ 10 أيام حسب الباقة، ضمانات مكتوبة قبل ما تبدأ، ورأي عميل حقيقي باسمه.</p></div><div className="testimonial-list">{clientTestimonials.map(testimonial=><article className="testimonial-card" key={testimonial.name}><span className="testimonial-quote">“</span><blockquote>{testimonial.quote}</blockquote><div className="testimonial-author"><strong>{testimonial.name}</strong><span>{testimonial.company}</span></div></article>)}</div><LaunchSprintAndGuarantees/><div className="testimonial-request"><div><strong>قيّم تجربتك مع CartMakers</strong><span>لو اشتغلت معانا قبل كده، ابعت رأيك على واتساب، وبننشره باسمك أو باسم البراند بعد موافقتك فقط.</span></div><a className="button primary" href={CONTACT.whatsappHref} target="_blank" rel="noreferrer">ابعت تقييمك <ArrowLeft size={17}/></a></div></section>;
}

function ProjectPage({project}){
  if(!project) return <><SiteHeader/><main className="project-not-found shell"><h1>المشروع غير موجود.</h1><a className="button primary" href="/portfolio">ارجع للبورتفوليو <ArrowLeft size={18}/></a></main><ContactFooter/></>;
  const meta = getBlueprintMeta(project.slug);
  return <div dir="rtl"><SiteHeader/><main className="project-page"><section className="project-hero shell"><div><div className="section-kicker">{project.category} · {project.ownWork?'من تنفيذنا':'نموذج مرجعي'}</div><h1>{project.title}<br/><em>{project.tag}</em></h1><p>{project.summary}</p>{project.url?<a className="button primary" href={project.url} target="_blank" rel="noreferrer">شاهد الموقع الأصلي <ArrowLeft size={18}/></a>:<span className="reference-note">نموذج مرجعي للدراسة والإلهام</span>}</div><div className="project-visual"><img src={project.image} alt={project.title}/><span dir="ltr">REFERENCE SAMPLE / {project.slug.toUpperCase()}</span></div></section><section className="project-detail shell"><div><div className="section-kicker">Brief المشروع</div><h2>الفكرة وراء<br/><em>التجربة.</em></h2></div><div><p className="project-brief">{project.brief}</p><p className="project-insight"><b>CartMakers takeaway</b>{project.insight}</p><div className="project-features">{project.features.map(f=><span key={f}><Check size={15}/>{f}</span>)}</div></div></section><section className="project-blueprint"><div className="shell project-blueprint-grid"><div className="blueprint-focus-box"><span className="blueprint-kicker">CONVERSION ENGINEERING</span><p>{meta.conversionFocus}</p></div><div className="blueprint-focus-box"><span className="blueprint-kicker">{project.ownWork?'BUILT BY CARTMAKERS':'REFERENCE SAMPLE'}</span><p>{project.ownWork?'مشروع من تنفيذنا، بنشرح فيه قرارات التصميم والتحويل. من غير أي أرقام أو نتائج غير موثقة.':'نموذج مرجعي بنستخدمه لشرح أفكار التصميم والتحويل، ولا ننسب لأنفسنا نتائج أو تقنيات لم يتم توثيقها.'}</p></div></div></section><section className="section shell" style={{paddingTop:'28px',paddingBottom:'40px',display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'16px'}}><h3 style={{margin:0}}>عايز موقع أو متجر بنفس المستوى ده؟</h3><a className="button primary" href="/contact">اطلب مشروعك دلوقتي <ArrowLeft size={18}/></a></section></main><ContactFooter/></div>;
}


function ProjectCard({project,index}){
  return <article className="portfolio-card" key={project.slug}><a className="portfolio-image" href={`/projects/${project.slug}`}><img src={project.image} alt={project.title} loading="lazy" decoding="async" width="893" height="768"/><span>{String(index+1).padStart(2,'0')}</span></a><div className="portfolio-card-copy"><div><small>{project.category}</small>{project.ownWork&&<span className="own-work-chip">من تنفيذنا</span>}<h3>{project.title}</h3></div><a href={`/projects/${project.slug}`} aria-label={`افتح مشروع ${project.title}`}><ArrowUpLeft size={22}/></a><p>{project.summary}</p></div></article>;
}

function PortfolioSlider({compact=false}){
  const [active,setActive]=useState(0);
  const go=(step)=>setActive(current=>(current+step+projects.length)%projects.length);
  const current=projects[active];
  const next=projects[(active+1)%projects.length];
  const previous=projects[(active-1+projects.length)%projects.length];
  return <div className={compact?'portfolio-slider compact':'portfolio-slider'} dir="rtl">
    <div className="slider-stage">
      <article className="slider-main">
        <a className="slider-main-image" href={`/projects/${current.slug}`}><img key={current.slug} src={current.image} alt={current.title} loading={compact?"lazy":"eager"} decoding="async" width="893" height="768"/><span dir="ltr">{String(active+1).padStart(2,'0')} / {String(projects.length).padStart(2,'0')}</span></a>
        <div className="slider-main-copy"><div><small>{current.category}</small><h3>{current.title}</h3><p>{current.summary}</p></div><a className="button primary" href={`/projects/${current.slug}`}>شوف المشروع <ArrowLeft size={17}/></a></div>
      </article>
      <a className="slider-preview preview-next" href={`/projects/${next.slug}`}><img key={next.slug} src={next.image} alt={next.title} loading="lazy" decoding="async" width="893" height="768"/><div><small>التالي</small><strong>{next.title}</strong></div></a>
      {!compact&&<a className="slider-preview preview-previous" href={`/projects/${previous.slug}`}><img key={previous.slug} src={previous.image} alt={previous.title} loading="lazy" decoding="async" width="893" height="768"/><div><small>السابق</small><strong>{previous.title}</strong></div></a>}
    </div>
    <div className="slider-controls"><div className="slider-progress"><span style={{width:`${((active+1)/projects.length)*100}%`}}/></div><div className="slider-buttons"><button type="button" onClick={()=>go(-1)} aria-label="المشروع السابق">السابق <ChevronLeft size={17}/></button><button type="button" onClick={()=>go(1)} aria-label="المشروع التالي">التالي <ArrowLeft size={17}/></button></div></div>
  </div>;
}

function PortfolioPage(){
  const [filter,setFilter]=useState('all');
  const filters=[['all','كل النماذج'],['E-commerce','E-commerce'],['Corporate','Corporate'],['Education','Education'],['Editorial','Editorial']];
  const visibleProjects=filter==='all'?projects:projects.filter(p=>p.category.startsWith(filter));
	  return <div dir="rtl"><SiteHeader/><main className="portfolio-page"><section className="portfolio-page-hero shell"><div className="section-kicker lime"><bdi dir="ltr">SELECTED WORK</bdi></div><h1>نماذج مرجعية<br/><em>من مواقع ومتاجر حقيقية.</em></h1><p>مجموعة نماذج بنستخدمها لشرح طريقة تنظيم التجربة قبل ما تبدأ موقعك أو متجرك. بعضها من تنفيذنا ومعلّم بشارة «من تنفيذنا»، والباقي نماذج مرجعية بندرسها وبنقول ده بصراحة.</p></section><section className="shell portfolio-featured"><div className="section-head"><div><div className="section-kicker"><bdi dir="ltr">Interactive archive</bdi></div><h2>اختار نموذج،<br/>وشوف <em>التجربة.</em></h2></div><p>حرّك السلايدر أو افتح أي نموذج لتشوف الفكرة وأهم قرارات التحويل فيه.</p></div><PortfolioSlider/></section><section className="shell portfolio-library"><div className="section-head"><div><div className="section-kicker"><bdi dir="ltr">All selected work</bdi></div><h2>كل النماذج<br/><em>في مكان واحد.</em></h2></div><p>{projects.length} نموذجًا مرجعيًا في <bdi dir="ltr">E-commerce</bdi> و <bdi dir="ltr">Corporate</bdi> و <bdi dir="ltr">Education</bdi> و <bdi dir="ltr">Editorial</bdi>.</p></div><div className="portfolio-filters">{filters.map(([value,label])=><button key={value} className={filter===value?'active':''} onClick={()=>setFilter(value)}>{label}</button>)}</div><div className="portfolio-grid">{visibleProjects.map((project,index)=><ProjectCard project={project} index={index} key={project.slug}/>)}</div></section><section className="shell portfolio-library qumra-stores" id="qumra-stores"><div className="section-head"><div><div className="section-kicker"><bdi dir="ltr">QUMRA PARTNER</bdi></div><h2>متاجر على<br/><em>منصة قُمرة.</em></h2></div><p>متاجر شغالة على منصة <bdi dir="ltr">قُمرة</bdi> شريكنا. دي متاجر على المنصة نفسها، مش نماذج مرجعية ومش معلّمة «من تنفيذنا».</p></div><div className="portfolio-grid">{qumraStores.map((st,i)=><article className="portfolio-card" key={st.slug}><a className="portfolio-image" href={st.url} target="_blank" rel="noreferrer"><img src={st.image} alt={st.title} loading="lazy" decoding="async" width="893" height="768"/><span>{String(i+1).padStart(2,'0')}</span></a><div className="portfolio-card-copy"><div><small>{st.category}</small><span className="qumra-chip">على قُمرة</span><h3>{st.title}</h3></div><a href={st.url} target="_blank" rel="noreferrer" aria-label={`افتح متجر ${st.title} في تاب جديد`}><ArrowUpLeft size={22}/></a><p>{st.summary}</p></div></article>)}</div></section></main><ContactFooter/></div>;
	}

function ComparePage({selectedSite,onSelectSite}){
  return <div dir="rtl"><SiteHeader/><main className="compare-page packages-section"><section className="section shell"><div className="section-head"><div><div className="section-kicker lime">COMPARE PACKAGES</div><h1>قارن الباقات<br/><em>واختار الصح.</em></h1></div><p>مقارنة واضحة بين باقات WordPress و WooCommerce بالجنيه المصري (EGP).</p></div><PackageComparisonMatrix selectedSite={selectedSite} onSelectSite={onSelectSite}/><div className="compare-page-actions"><a className="button lime-button" href="/#packages">ارجع لصفحة الباقات <ArrowLeft size={17}/></a></div></section></main><ContactFooter/></div>;
}


function PoliciesPage(){
  const sections=[
    ['01','طبيعة الاتفاق','هذه الصفحة توضح الإطار التجاري العام للتعامل مع CartMakers. يبدأ أي مشروع بعد الاتفاق على العرض والنطاق كتابةً، وسداد الدفعة الأولى، وتأكيد جاهزية الطرفين. عند وجود عرض أو عقد خاص بالمشروع، تكون تفاصيله الخاصة هي المرجع الأول.'],
    ['02','النطاق والسعر','كل باقة تشمل العناصر الموضحة في صفحة الباقات أو العرض المرسل للعميل. أي صفحات أو منتجات أو تكاملات أو محتوى أو خدمات إضافية خارج النطاق يتم تقييمها وتسعيرها منفصلًا قبل التنفيذ. الأسعار المعروضة تبدأ من الأسعار المعلنة، والسعر النهائي يتحدد بعد تثبيت النطاق.'],
    ['03','الدفع والـ Deposit','يتم سداد 50% من قيمة المشروع مقدمًا لتأكيد الحجز وبدء التنفيذ، وتُسدَّد نسبة الـ50% المتبقية قبل الإطلاق النهائي أو تسليم الملفات وبيانات الوصول، حسب طبيعة المشروع. لا يبدأ التنفيذ أو حجز موعد الإطلاق قبل تأكيد الدفعة الأولى. أي رسوم منصات أو دومين أو استضافة أو تطبيقات أو دفع إلكتروني أو شحن أو خدمات طرف ثالث تكون على العميل ما لم يُذكر غير ذلك كتابةً.'],
    ['04','التعديلات والموافقات','يشمل التنفيذ عددًا معقولًا من جولات التعديل داخل النطاق المتفق عليه. التعديل يعني تحسينًا على الاتجاه المعتمد، وليس تغيير الفكرة أو إعادة بناء المشروع من الصفر. تغيير النطاق أو الاتجاه بعد الاعتماد قد يضيف تكلفة ووقتًا. موافقة العميل على التصميم أو المحتوى أو النسخة تعني اعتمادها للانتقال للخطوة التالية.'],
    ['05','مسؤوليات العميل والمدة','يلتزم العميل بتوفير المحتوى، الصور، بيانات المنتجات، صلاحيات الدخول، الاعتمادات، والملاحظات في الوقت المتفق عليه. أي تأخير في المواد أو الردود أو الموافقات قد يغيّر موعد التسليم، ولا يُعد تأخير CartMakers. المواعيد تقديرية ما لم يتم تثبيتها كتابةً مع اعتماد كل متطلبات المشروع.'],
    ['06','التسليم والإطلاق','يتم التسليم بعد استلام المستحقات النهائية واعتماد النسخة النهائية. يراجع العميل الموقع أو المتجر قبل الإطلاق ويبلغ عن أي ملاحظات داخل النطاق. بعد الإطلاق، أي تطوير أو محتوى أو إدارة أو صيانة مستمرة يحتاج إلى اتفاق أو عرض منفصل.'],
    ['07','الإلغاء والتأجيل','الدفعة المقدمة مرتبطة بحجز وقت الفريق وبدء العمل، لذلك لا تُسترد بعد بدء التنفيذ، إلا إذا تم الاتفاق كتابةً على غير ذلك أو تعذر على CartMakers تنفيذ المشروع. إذا طلب العميل التأجيل، يتم تحديد موعد جديد حسب توافر الفريق، وقد تُعاد جدولة المشروع أو تُراجع التكلفة إذا طال التأجيل أو تغير النطاق.'],
    ['08','الملكية وحقوق الاستخدام','تظل ملفات العمل والمواد التي تنتجها CartMakers ضمن المشروع حتى سداد كامل المستحقات. بعد السداد الكامل، يحصل العميل على حق استخدام النسخة النهائية المتفق عليها. تظل الأدوات أو القوالب أو الأكواد العامة أو التراخيص المملوكة لأطراف أخرى خاضعة لشروط أصحابها. مواد العميل وشعاره وبياناته تظل ملكًا للعميل.'],
    ['09','الطرف الثالث والأداء','CartMakers لا تتحكم في تغييرات أو أعطال أو سياسات WordPress أو WooCommerce أو مزودي الدفع والشحن والاستضافة. نساعد في الإعداد ضمن النطاق، لكن رسوم وقرارات ومشكلات الطرف الثالث لا تُعد ضمانًا على CartMakers. لا نضمن رقم مبيعات أو ROAS؛ نضمن وضوح النطاق والتنفيذ والقياس المتفق عليه.'],
    ['10','السرية والبيانات','نتعامل مع بيانات المشروع وبيانات الدخول والمعلومات التجارية بسرية معقولة، ولا نشاركها خارج فريق التنفيذ أو الأطراف اللازمة للمشروع إلا بموافقة أو لالتزام قانوني. يلتزم العميل بعدم إرسال بيانات دفع حساسة أو كلمات مرور عبر المحادثات، واستخدام قنوات آمنة عند الحاجة.'],
    ['11','التواصل وحل الخلافات','تُعتمد القرارات من الشخص المسؤول الذي يحدده العميل، وتُعتبر الموافقات المرسلة عبر القناة المتفق عليها جزءًا من سجل المشروع. نبدأ أي خلاف بمحاولة توضيح النطاق والجدول والمستحقات وديًا وبشكل مكتوب قبل اتخاذ أي إجراء آخر.'],
  ];
  return <div dir="rtl" className="policy-page"><SiteHeader/><main><section className="policy-hero shell"><div className="section-kicker lime">CLARITY BEFORE CRAFT</div><h1>السياسات<br/><em>قبل البداية.</em></h1><p>عشان كل طرف يبقى عارف حقه، مسؤوليته، وإمتى نبدأ وإمتى نسلّم — من غير مفاجآت.</p><div className="policy-hero-note"><CircleCheck size={18}/> الدفعة الأولى: 50% لتأكيد الحجز وبدء التنفيذ.</div></section><section className="policy-intro shell"><div><div className="section-kicker">اتفاق واضح</div><h2>نبني شغلًا واضحًا<br/>من أول <em>خطوة.</em></h2></div><p>الهدف من الصفحة دي هو تبسيط طريقة الشغل بين CartMakers والعميل. اقرأها قبل اعتماد العرض، واسألنا عن أي نقطة غير واضحة قبل سداد الدفعة الأولى.</p></section><section className="policy-list shell">{sections.map(([n,title,body])=><article className="policy-item" key={n}><span>{n}</span><div><h3>{title}</h3><p>{body}</p></div></article>)}</section><section className="policy-summary shell"><div className="section-kicker lime">QUICK SUMMARY</div><h2>قبل ما نبدأ،<br/><em>نتفق على إيه؟</em></h2><div className="policy-summary-grid"><div><b>أنت تلتزم بـ</b><p>المحتوى، الـaccess، الردود، الموافقات، وسداد المستحقات في مواعيدها.</p></div><div><b>إحنا نلتزم بـ</b><p>نطاق واضح، تواصل منظم، تنفيذ متفق عليه، وتسليم النسخة النهائية بعد استكمال الشروط.</p></div><div><b>القاعدة المالية</b><p>50% عند البداية، و50% قبل الإطلاق أو التسليم النهائي.</p></div></div><div className="policy-actions"><a className="button primary" href="/contact">اطلب مكالمة قبل البداية <ArrowLeft size={18}/></a><a className="under-link" href="/">ارجع للموقع <ArrowLeft size={16}/></a></div><p className="policy-disclaimer">هذه الصفحة توضيح تجاري عام وليست بديلًا عن مراجعة قانونية. يتم تثبيت تفاصيل كل مشروع في العرض أو الاتفاق المكتوب قبل التنفيذ.</p></section></main><ContactFooter/></div>;
}


function ServicePage({service}){
  return <div dir="rtl" className="service-page"><SiteHeader/><main><section className="service-hero shell"><div><div className="section-kicker lime">{service.label}</div><h1>{service.title}</h1><p>{service.description}</p><div className="hero-actions"><a className="button primary" href="/contact" onClick={()=>trackEvent('service_cta_clicked',{service:service.slug})}>اطلب مكالمة <ArrowLeft size={18}/></a><a className="text-link" href="/portfolio">شوف نماذج مشابهة <ArrowLeft size={17}/></a></div></div><aside className="service-hero-card"><span>{service.slug.toUpperCase()} / CARTMAKERS</span><strong>Clearer system.<br/>Better next step.</strong><p>نطاق أوضح، تجربة أسهل، وتسليم يمكن تشغيله.</p></aside></section><section className="section shell service-intro"><div><div className="section-kicker">المشكلة قبل الحل</div><h2>{service.introTitle}</h2></div><p>{service.intro}</p></section><section className="section shell service-outcomes"><div className="section-head"><div><div className="section-kicker">WHAT WE BUILD</div><h2>مخرجات واضحة<br/>قبل الإطلاق.</h2></div><p>هذه هي الأجزاء التي نراجعها ضمن نطاق الخدمة، ثم نثبت الأولويات بعد تحديد تفاصيل المشروع.</p></div><div className="service-outcome-grid">{service.outcomes.map((item,index)=><article key={item}><span>0{index+1}</span><h3>{item}</h3><p>جزء من تجربة مترابطة، وليس حلًا منفصلًا عن طريقة التشغيل.</p></article>)}</div></section><section className="section dark service-process"><div className="shell"><div className="section-head"><div><div className="section-kicker lime">FROM BRIEF TO LAUNCH</div><h2>رحلة بناء<br/><em>مفهومة.</em></h2></div><p>كل خطوة لها مدخل ومخرج ومسؤوليات واضحة، عشان نعرف ما الذي سيتم بناؤه وما الذي يحتاج قرارًا إضافيًا.</p></div><div className="service-steps">{service.steps.map(([n,title,body])=><article key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section><section className="section shell service-fit"><div className="service-fit-card"><div className="section-kicker lime">IS THIS FOR YOU?</div><h2>مناسب لو عندك هدف،<br/><em>ويستحق نظامًا.</em></h2><p>نحدد ما يحتاجه المشروع فعلًا، ونوضح ما يدخل في النطاق وما يحتاج قرارًا أو عرضًا منفصلًا. بدون وعود بمبيعات أو ROAS.</p><a className="button primary" href="/contact" onClick={()=>trackEvent('service_cta_clicked',{service:service.slug})}>ابدأ من هنا <ArrowLeft size={18}/></a></div><div className="service-links"><span className="section-kicker">RELATED SERVICES</span>{Object.values(servicePages).filter(item=>item.slug!==service.slug).slice(0,3).map(item=><a key={item.slug} href={item.path}>{item.slug} <ArrowLeft size={16}/></a>)}</div></section></main><ContactFooter/></div>;
}

function InsightArticlePage({article}){
  const wordCount=[article.title,article.intro,...article.sections.flat()].join(' ').trim().split(/\s+/).filter(Boolean).length;
  const readingMinutes=Math.max(1,Math.ceil(wordCount/180));
  const publishDate=article.date||'2026';
  return <div dir="rtl" className="insight-page"><SiteHeader/><main><article className="insight-article shell"><nav className="insight-breadcrumb" aria-label="مسار التنقل"><a href="/insights">المدونة</a><span aria-hidden="true">←</span><span>{article.title}</span></nav><div className="section-kicker lime">{article.kicker}</div><h1>{article.title}</h1><div className="insight-meta"><span>بقلم: فريق CartMakers</span><span>تاريخ النشر: {publishDate}</span><span>وقت القراءة: {readingMinutes} {readingMinutes===1?'دقيقة':'دقائق'}</span></div><p className="insight-intro">{article.intro}</p><div className="insight-body">{article.sections.map(([title,body,points],index)=><section key={title}><span>0{index+1}</span><div><h2>{title}</h2><p>{body}</p>{points&&<ul className="insight-points">{points.map(pt=><li key={pt}>{pt}</li>)}</ul>}</div></section>)}</div>{article.faq&&<section className="insight-faq" aria-label="أسئلة شائعة"><h2>أسئلة شائعة</h2>{article.faq.map(([q,a])=><div key={q}><h3>{q}</h3><p>{a}</p></div>)}</section>}{article.related&&<nav className="insight-related" aria-label="روابط ذات صلة"><h2>كمل قراءة أو ابدأ</h2><ul>{article.related.map(k=><li key={k}><a href={linkMap[k][1]}>{linkMap[k][0]}</a></li>)}</ul></nav>}<div className="insight-cta"><strong>{article.cta}</strong><a className="button primary" href="/contact" onClick={()=>trackEvent('insight_cta_clicked',{article:article.path})}>تحدث مع CartMakers <ArrowLeft size={17}/></a></div></article></main><ContactFooter/></div>;
}

function InsightsIndexPage(){
  return <div dir="rtl" className="insight-page"><SiteHeader/><main><section className="insight-index-hero shell"><div className="section-kicker lime">CARTMAKERS INSIGHTS</div><h1>أفكار تساعدك<br/><em>تبيع أوضح.</em></h1><p>ملاحظات عملية عن المتاجر، المواقع، الـCheckout، التتبع والنمو — مبنية على أسئلة ومشكلات حقيقية.</p></section><section className="section shell insight-grid">{Object.values(insightArticles).map(article=><a className="insight-card" href={article.path} key={article.path}><span>{article.kicker}</span><h2>{article.title}</h2><p>{article.description}</p><ArrowLeft size={18}/></a>)}</section></main><ContactFooter/></div>;
}

function AboutPage(){
  return <div dir="rtl" className="insight-page"><SiteHeader/><main><section className="insight-index-hero shell"><div className="section-kicker lime">ABOUT CARTMAKERS</div><h1>CartMakers<br/><em>نظام واحد للاسم والرحلة.</em></h1><p>CartMakers هي شركة متخصصة في بناء وتطوير مواقع WordPress للبراندات والشركات النامية. قد تجد الاسم مكتوبًا أحيانًا Cart Makers أو «كارت ميكرز»؛ هذه كلها تشير إلى نفس الشركة والدومين الرسمي.</p></section><section className="section shell insight-grid"><article className="insight-card"><span>THE OFFICIAL NAME</span><h2>CartMakers</h2><p>هذا هو الاسم الرسمي المستخدم في الموقع، الهوية، التواصل، وبيانات الشركة.</p></article><article className="insight-card"><span>COMMON ENGLISH FORM</span><h2>Cart Makers</h2><p>صيغة كتابة شائعة بمسافة، وتشير إلى CartMakers عندما يبحث العميل عنها بهذه الطريقة.</p></article><article className="insight-card"><span>ARABIC PRONUNCIATION</span><h2>كارت ميكرز</h2><p>الكتابة العربية الصوتية للاسم، وتظهر في الأسئلة والمحادثات والبحث العربي.</p></article></section><section className="section dark proof-section"><div className="shell"><div className="section-head"><div><div className="section-kicker lime">WHAT WE DO</div><h2>نرتب التجارة<br/><em>قبل أن نجمّلها.</em></h2></div><p>نساعد في بناء المتاجر، المواقع التعريفية، Checkout، Tracking، وطرق التشغيل. نبدأ من المشكلة والرحلة، ثم نثبت النطاق والخطوة التالية.</p></div><a className="button primary" href="/contact" onClick={()=>trackEvent('about_cta_clicked')}>تحدث مع CartMakers <ArrowLeft size={18}/></a></div></section></main><ContactFooter/></div>;
}

function EcommerceServicePage(){
  const outcomes=[
    ['متجر واضح على الموبايل','تجربة تصفح سريعة ومريحة من الموبايل بدون تعقيد.'],
    ['كتالوج يساعد على الاختيار','تقسيم وتصنيفات واضحة تقلل الحيرة وتسرّع قرار الشراء.'],
    ['سلة وطلب أقل احتكاكًا','خطوات إتمام طلب بسيطة ومطمنة للمشتري المصري.'],
    ['الدفع والشحن في مصر','تجهيز Paymob و InstaPay والدفع عند الاستلام وشحن بوسطة.'],
    ['قياس واضح قبل التوسع','ربط GA4 و Meta Pixel لمتابعة مصدر كل طلب ومبيعاته.']
  ];
  const steps=[['01','نفهم الرحلة','نراجع المنتج، القنوات، الكتالوج، الدفع والشحن قبل اقتراح الباقة المناسبة.'],['02','نرتب العرض','نبني بنية تصفح ومحتوى تساعد العميل على فهم المنتج والوصول إلى قرار الشراء.'],['03','نبني ونختبر','ننفذ الصفحات والمنتجات وCart وCheckout، ثم نراجع الموبايل والـQA قبل الإطلاق.'],['04','نسلّم ونقيس','نوضح طريقة التشغيل ونثبت القياس الأساسي حتى تكون التحسينات التالية مبنية على بيانات.']];
  return <div dir="rtl" className="service-page"><SiteHeader/><main><section className="service-hero shell"><div><div className="section-kicker lime">SERVICE / WOOCOMMERCE DEVELOPMENT</div><h1>تصميم متجر إلكتروني في مصر<br/><em>يشتغل ويبيع فعلًا.</em></h1><p>تطوير متجر إلكتروني يبدأ من طريقة البيع والكتالوج والدفع والشحن في مصر، وليس من شكل قالب فقط.</p><div className="hero-actions"><a className="button primary" href="/contact">اطلب مكالمة <ArrowLeft size={18}/></a><a className="text-link" href="/portfolio">شوف نماذج مشابهة <ArrowLeft size={17}/></a></div></div><aside className="service-hero-card"><span>WOOCOMMERCE BUILD</span><strong style={{color:'#F8FAFC'}}>تصفح → سلة → طلب مؤكد</strong><p style={{color:'#CBD5E1'}}>بنية أوضح، قرار شراء أسهل، وتسليم يمكنك إدارته بنفسك. باقات معلنة من 5,000 لـ 10,000 جنيه حسب النطاق.</p></aside></section><section className="section shell service-intro"><div><div className="section-kicker">المشكلة قبل المنصة</div><h2>المتجر ليس<br/><em>صفحة منتجات.</em></h2></div><p>لو المنتج جيد لكن الطلب يتوه بين رسائل السوشيال والكتالوج، نبدأ من الرحلة كاملة: ماذا يرى العميل؟ ماذا يحتاج ليطمئن؟ وأين تتسرب الطلبات؟</p></section><section className="section shell service-outcomes"><div className="section-head"><div><div className="section-kicker">WHAT WE BUILD</div><h2>مخرجات واضحة<br/>قبل الإطلاق.</h2></div><p>النطاق النهائي يتحدد بعد المكالمة، وهذه هي الأجزاء الأساسية في كل متجر نبنيه.</p></div><div className="service-outcome-grid">{outcomes.map(([title,desc],index)=><article key={title}><span>0{index+1}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section><section className="section dark service-process"><div className="shell"><div className="section-head"><div><div className="section-kicker lime">FROM BRIEF TO LAUNCH</div><h2>رحلة بناء<br/><em>مفهومة.</em></h2></div><p>كل خطوة لها مدخل ومخرج ومسؤوليات واضحة، عشان تعرف ما الذي سيتم بناؤه بالضبط.</p></div><div className="service-steps">{steps.map(([n,title,body])=><article key={n}><span>{n}</span><h3>{title}</h3><p>{body}</p></article>)}</div></div></section><NicheTemplates nicheKey="ecommerce"/><QumraBand/><section className="section shell service-fit"><div className="service-fit-card"><div className="section-kicker lime">IS THIS FOR YOU?</div><h2>مناسب لو عندك منتج،<br/><em>وطلب يستحق نظامًا.</em></h2><p>مناسب للبراندات التي تبدأ متجرًا، أو تعيد ترتيب متجر موجود، أو تريد أن تعرف أين تتسرب الطلبات.</p><a className="button primary" href="/contact">ابدأ من هنا <ArrowLeft size={18}/></a></div><div className="service-links"><span className="section-kicker">NEXT READ</span><a href="/policies">راجع السياسات والخصوصية <ArrowLeft size={16}/></a><a href="/portfolio">استكشف النماذج المرجعية <ArrowLeft size={16}/></a></div></section></main><ContactFooter/></div>;
}

const services = [
  ['المتجر نفسه', 'كتالوج وأقسام وصفحة منتج بتخلي العميل يقرر بسرعة، بدل ما يسيبك ويسأل على واتساب.', '01'],
  ['الدفع والشحن', 'Checkout قصير، دفع عند الاستلام وطرق دفع، وشحن لكل محافظة، وأوردر تجريبي بيتجرب قبل التسليم.', '02'],
  ['القياس بعد الإطلاق', 'Pixel و GA4 عشان تعرف كل طلب جاي من أنهي إعلان، وقرارك يبقى على رقم مش إحساس.', '03']
];
const process = [['01','تبعت المحتوى','صور المنتجات والأسعار وبيانات الشحن. اليوم اللي تستلم فيه المحتوى هو اليوم الأول في العد.'],['02','نرفع ونربط','أول 20 منتج، الأقسام، الدفع، الشحن، والتأكيد — كله شغال على المتجر.'],['03','تجرّب وتستلم','بنعمل أوردر تجريبي قدامك على المتجر. لو تمام، بتستلم وتدفع الباقي.'],['04','تبيع وتتابع','14 يوم متابعة بعد التسليم، والمتجر باسمك من أول يوم.']];
const faqs = [['المتجر هيبقى باسمي؟','أيوه. الدومين والاستضافة ولوحة التحكم باسمك من أول يوم، ومفيش أي حاجة مربوطة بينا بعد التسليم.'],['مش عندي صور أو محتوى جاهز — أعمل إيه؟','ابعت صور من الموبايل زي ما هي. البونص فيه دليل تصوير المنتجات بالموبايل، وبنبدأ بالمنتجات اللي عندك.'],['السعر 5,000 نهائي؟','العرض سعره 5,000 شامل الدومين والاستضافة أول سنة، و50% مقدم. أي حاجة خارج الستاك — زي منتجات أكتر من 20 أو صفحات زيادة — بنسعّرها قبل ما نبدأ.'],['إمتى المتجر يبقى جاهز للبيع؟','7 أيام عمل من استلام المحتوى. لو اتأخرنا بسببنا، بنكمل مجانًا وبنضيف شهر متابعة على حسابنا.'],['بتضمنوا مبيعات؟','لأ. بنضمن التنفيذ والوقت والستاك المكتوب. المبيعات بتتأثر بالسعر والإعلان والسوق، ومش بنبيع وعود.'],['بتشتغلوا على إيه؟','WordPress وWooCommerce. المتجر بيبقى ملكك بدون عمولة على المبيعات، ومفيش اشتراك شهري عندنا.']];

function setMeta(name, content, property=false){
  const selector=property?`meta[property="${name}"]`:`meta[name="${name}"]`;
  let node=document.head.querySelector(selector);
  if(!node){node=document.createElement('meta');node.setAttribute(property?'property':'name',name);document.head.appendChild(node)}
  node.setAttribute('content',content);
}
function normalizePathname(pathname=window.location.pathname){
  if(pathname==='/' || pathname==='') return '/';
  return pathname.replace(/\/+$/, '');
}
function updateSeo(projectSlug){
  const pathname=normalizePathname();
  const project=projects.find(p=>p.slug===projectSlug);
  const isPortfolio=pathname==='/portfolio';const isPolicies=pathname==='/policies'||pathname==='/privacy-policy';const isAbout=pathname==='/about';const isInsights=pathname==='/insights'||pathname==='/blog';const isContact=pathname==='/contact';const isCompare=pathname==='/compare';const service=Object.values(servicePages).find(item=>item.path===pathname);const article=Object.values(insightArticles).find(item=>item.path===pathname);const isEcommerce=pathname==='/services/ecommerce';
  const niche=Object.values(NICHES).find(item=>item.path===pathname);
  const title=niche?niche.seoTitle:project?`${project.title} | مرجع متجر وموقع — CartMakers`:article?`${article.title} | CartMakers`:service?`${service.label.replace('SERVICE / ','')} | CartMakers`:isContact?'تواصل معنا | CartMakers':isInsights?'المدونة | CartMakers Insights':isAbout?'عن CartMakers | من نحن — كارت ميكرز':isPortfolio?'نماذج مرجعية | CartMakers':isPolicies?'السياسات والخصوصية | CartMakers':isEcommerce?'تصميم متجر إلكتروني في مصر | CartMakers':isCompare?'مقارنة باقات تصميم المواقع والمتاجر | CartMakers':'شركة تصميم مواقع في مصر | متاجر إلكترونية وعيادات | CartMakers';
  const description=niche?niche.description:project?`${project.summary} مرجع بصري ومعلوماتي من CartMakers.`:article?article.description:service?service.description:isContact?'تواصل مع فريق CartMakers عبر واتساب أو البريد أو نموذج الـ Brief لبدء موقعك أو متجرك الإلكتروني.':isInsights?'مقالات عملية من CartMakers عن المتاجر الإلكترونية، المواقع، الـCheckout، التتبع والنمو.':isAbout?'CartMakers، وتُكتب أحيانًا Cart Makers أو كارت ميكرز، شركة تبني المواقع والمتاجر وأنظمة التجارة في مصر والخليج.':isPolicies?'سياسة الخصوصية وبنود الاتفاق التجاري مع CartMakers: حماية البيانات، الدفع، النطاق، التسليم والملكية.':isPortfolio?'نماذج مرجعية من مواقع ومتاجر حقيقية يستخدمها CartMakers للإلهام وشرح طريقة تنظيم التجربة.':isEcommerce?'نبني ونطوّر متاجر إلكترونية أوضح من الـCatalog حتى الـCheckout والدفع والشحن والقياس.':isCompare?'مقارنة بين باقات WordPress وWooCommerce بالجنيه المصري: الصفحات، مدة التنفيذ، الإضافات، والإجمالي المبدئي لكل باقة.':'CartMakers شركة تصميم مواقع في مصر: مواقع عيادات وشركات ومتاجر إلكترونية — واتساب أولًا، أسعار معلنة من 5,000 جنيه، وتسليم من 5 لـ 10 أيام.';
  const pageUrl=`${SITE_URL}${pathname}`;
  const image=project?`${SITE_URL}${project.image}`:SOCIAL_IMAGE;
  document.title=title;
  setMeta('description',description);
  setMeta('og:type',project?'article':'website',true);setMeta('og:site_name','CartMakers',true);setMeta('og:title',title,true);setMeta('og:description',description,true);setMeta('og:url',pageUrl,true);setMeta('og:image',image,true);setMeta('og:image:alt',project?project.title:'CartMakers — Ecommerce Systems & Growth',true);
  setMeta('twitter:card','summary_large_image');setMeta('twitter:title',title);setMeta('twitter:description',description);setMeta('twitter:image',image);
  let canonical=document.head.querySelector('link[rel=canonical]');if(!canonical){canonical=document.createElement('link');canonical.rel='canonical';document.head.appendChild(canonical)}canonical.href=pageUrl;
  let schema=document.getElementById('cartmakers-schema');if(schema)schema.remove();
  const organization=organizationNode();
  const data=niche?nicheSchema(niche):project?{'@context':'https://schema.org','@type':'CreativeWork','@id':`${pageUrl}#project`,'name':project.title,'description':project.summary,'url':pageUrl,'image':image,'inLanguage':'ar-EG','publisher':{'@id':`${SITE_URL}/#organization`}}:pathname==='/'?[{'@context':'https://schema.org',...organization},{'@context':'https://schema.org','@type':'WebSite','@id':`${SITE_URL}/#website`,'name':'CartMakers','alternateName':['Cart Makers','كارت ميكرز'],'url':SITE_URL,'inLanguage':'ar-EG','publisher':{'@id':`${SITE_URL}/#organization`}}]:{'@context':'https://schema.org','@type':'WebPage','@id':`${pageUrl}#webpage`,'name':title,'description':description,'url':pageUrl,'inLanguage':'ar-EG','publisher':{'@id':`${SITE_URL}/#organization`},'isPartOf':{'@id':`${SITE_URL}/#website`}};
  schema=document.createElement('script');schema.id='cartmakers-schema';schema.type='application/ld+json';schema.textContent=JSON.stringify(data);document.head.appendChild(schema);
}

function NotFoundPage({SiteHeader}){
  useEffect(()=>{
    const t=setTimeout(()=>{document.title='الصفحة مش موجودة | CartMakers';},0);
    let meta=document.querySelector('meta[name="robots"]');
    const previous=meta?meta.getAttribute('content'):null;
    if(!meta){meta=document.createElement('meta');meta.setAttribute('name','robots');document.head.appendChild(meta);}
    meta.setAttribute('content','noindex,follow');
    return ()=>{clearTimeout(t);if(meta)meta.setAttribute('content',previous||'index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1');};
  },[]);
  return <div dir="rtl"><SiteHeader/><main className="notfound-page shell"><div className="section-kicker">404</div><h1>الصفحة مش موجودة.</h1><p>الرابط ده مش موجود على الموقع. اختار من هنا:</p><div className="notfound-actions"><a className="button primary" href="/">الرئيسية <ArrowLeft size={17}/></a><a className="button secondary" href="/portfolio">النماذج</a><a className="button secondary" href="/services/ecommerce">الخدمات</a><a className="button secondary" href="/contact">تواصل معنا</a></div></main><ContactFooter/></div>;
}

// The browser looks for the #hash target before React renders it, so links such as /#packages
// from other pages stay at the top. Scroll once mounted, and correct the position while late
// images and fonts move the layout, until the visitor takes over.
function scrollToHashTarget(){
  let id='';
  try{ id=decodeURIComponent(window.location.hash.slice(1)); }catch(e){ return undefined; }
  if(!id||!document.getElementById(id)) return undefined;
  const align=()=>document.getElementById(id)?.scrollIntoView({behavior:'instant',block:'start'});
  const stopEvents=['wheel','touchstart','keydown','pointerdown'];
  const observer=new ResizeObserver(align);
  const stop=()=>{ observer.disconnect(); clearTimeout(timer); stopEvents.forEach(ev=>window.removeEventListener(ev,stop)); };
  const timer=setTimeout(stop,3000);
  stopEvents.forEach(ev=>window.addEventListener(ev,stop,{passive:true}));
  align();
  observer.observe(document.body);
  return stop;
}

function App(){
  const [diagnosticResult,setDiagnosticResult]=useState(null);
  const normalizedPath=normalizePathname();
  const projectSlug=normalizedPath.match(/^\/projects\/([^/]+)/)?.[1];
  useEffect(()=>{updateSeo(projectSlug);const main=document.querySelector('main');if(main){if(!main.id)main.id='main-content';if(!main.hasAttribute('tabindex'))main.setAttribute('tabindex','-1');}if(typeof window.fbq==='function')window.fbq('track','PageView');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('is-visible')}),{threshold:.12});document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));return()=>observer.disconnect()},[projectSlug]);
  useEffect(()=>{
    let stop=scrollToHashTarget();
    let pending;
    // Sections below the fold reserve an estimated height, so a smooth scroll can finish short of its target.
    const afterSmoothScroll=()=>{ clearTimeout(pending); window.removeEventListener('scrollend',afterSmoothScroll); stop?.(); stop=scrollToHashTarget(); };
    const onClick=(e)=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||!(e.target instanceof Element)||!e.target.closest('a[href^="#"]')) return;
      clearTimeout(pending);
      window.addEventListener('scrollend',afterSmoothScroll);
      pending=setTimeout(afterSmoothScroll,1500);
    };
    document.addEventListener('click',onClick);
    return ()=>{ document.removeEventListener('click',onClick); window.removeEventListener('scrollend',afterSmoothScroll); clearTimeout(pending); stop?.(); };
  },[]);
  const [menu,setMenu]=useState(false),[openFaq,setOpenFaq]=useState(0),[sent,setSent]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
  const [packageCategory,setPackageCategory]=useState(()=>readSavedSelection()?.category || 'stores');
  const [selectedSite,setSelectedSite]=useState(()=>readSavedSelection()?.site || 'wc-5000');
  const [selectedAddons,setSelectedAddons]=useState([]);
  const handleSelectSite=(id)=>{setSelectedSite(id);const owner=PACKAGE_CATEGORIES.find(c=>c.list.some(p=>p.id===id));if(owner)setPackageCategory(owner.id)};
  const handleCategorySwitch=(id)=>{
    const next=PACKAGE_CATEGORIES.find(c=>c.id===id);
    if(!next)return;
    const current=PACKAGE_CATEGORIES.find(c=>c.list.some(p=>p.id===selectedSite));
    const idx=current?Math.max(0,current.list.findIndex(p=>p.id===selectedSite)):0;
    setPackageCategory(id);
    const target=next.list[Math.min(idx,next.list.length-1)];
    if(target)setSelectedSite(target.id);
  };
  const activeCategory=PACKAGE_CATEGORIES.find(c=>c.id===packageCategory)||PACKAGE_CATEGORIES[0];
  const displayedPackages=activeCategory.list;
  const selectedPackage=ALL_PACKAGES.find(x=>x.id===selectedSite) || displayedPackages[0];
  useEffect(()=>{try{if(typeof sessionStorage!=='undefined')sessionStorage.setItem('cm_selection',JSON.stringify({category:packageCategory,site:selectedSite}))}catch(e){}},[packageCategory,selectedSite]);
  const total=selectedPackage.price+selectedAddons.reduce((sum,id)=>sum+(marketingAddons.find(x=>x.id===id)?.price||0),0);
  const toggleAddon=(id)=>setSelectedAddons(prev=>prev.includes(id)?prev.filter(x=>x!==id):[...prev,id]);
  async function submit(e){e.preventDefault();trackEvent('brief_started');setBusy(true);setError('');const data=Object.fromEntries(new FormData(e.currentTarget));data.package_id=selectedPackage.id;data.service_type=activeCategory.label;data.addon_ids=selectedAddons;data.source=window.location.pathname;data.diagnostic=diagnosticResult;try{const r=await fetch('/api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const j=await r.json();if(!r.ok||!j.ok)throw new Error(j.message||'حصلت مشكلة، حاول مرة أخرى.');setSent(true);trackEvent('brief_submitted',{package:selectedPackage.name});e.currentTarget.reset()}catch(err){setError(err.message)}finally{setBusy(false)}}
  const closeMenu=()=>setMenu(false);
  if(projectSlug) return <ProjectPage project={projects.find(p=>p.slug===projectSlug)} />;
  if(normalizedPath==='/portfolio') return <PortfolioPage />;
  if(normalizedPath==='/compare') return <ComparePage selectedSite={selectedSite} onSelectSite={handleSelectSite} />;
  if(normalizedPath==='/contact') return <ContactUsPage selectedSite={selectedSite} onSelectSite={handleSelectSite} serviceLabel={activeCategory.label} SiteHeader={SiteHeader} />;
  if(normalizedPath==='/about') return <AboutUsPage SiteHeader={SiteHeader} />;
  if(normalizedPath==='/services/ecommerce') return <EcommerceServicePage />;
  const nicheSlug=Object.keys(NICHES).find(k=>NICHES[k].path===normalizedPath);
  if(nicheSlug) return <NichePage slug={nicheSlug} SiteHeader={SiteHeader} />;
  const servicePage=Object.values(servicePages).find(item=>item.path===normalizedPath);
  if(servicePage) return <ServicePage service={servicePage} />;
  if(normalizedPath==='/blog'||normalizedPath==='/insights') return <BlogIndexPage insightArticles={insightArticles} SiteHeader={SiteHeader} />;
  const insightPage=Object.values(insightArticles).find(item=>item.path===normalizedPath);
  if(insightPage) return <InsightArticlePage article={insightPage} />;
  if(normalizedPath==='/privacy-policy'||normalizedPath==='/policies') return <PrivacyAndPoliciesPage SiteHeader={SiteHeader} />;
  if(normalizedPath!=='/') return <NotFoundPage SiteHeader={SiteHeader}/>;
  return <div dir="rtl">
    <SiteHeader isHome/>
    <main id="top">
      <section className="hero shell"><div className="hero-copy"><div className="eyebrow"><bdi dir="ltr">WORDPRESS &amp; WOOCOMMERCE · EGYPT</bdi></div><h1>متجر جاهز للبيع<br/><em>في أسبوع.</em></h1><p className="lede">مش «متجر بـ5,000» وخلاص. بنسلّمك متجر شغّال: أول 20 منتج مرفوعين بالصور والأسعار، الدفع والشحن مربوطين، وأوردر تجريبي قبل التسليم. 5,000 جنيه شامل الدومين والاستضافة أول سنة — 50% مقدم والباقي عند التسليم.</p><div className="hero-actions"><a className="button primary" href={OFFER_WHATSAPP_HREF} target="_blank" rel="noreferrer">ابعت صور 5 منتجات وأبدأ <ArrowLeft size={18}/></a><a className="text-link" href="#offer">شوف العرض كامل <ChevronLeft size={17}/></a></div><div className="proof"><CircleCheck size={18}/><span>جاهز للبيع في 7 أيام عمل من استلام المحتوى · ضمان مكتوب · دفعة كل أسبوع (4–5 متاجر)</span></div></div><InteractiveHeroControlRoom /></section>
      <section className="marquee"><div className="marquee-inner"><span>STORE</span><b>→</b><span>CHECKOUT</span><b>→</b><span>PAYMENT</span><b>→</b><span>DELIVERY</span><b>→</b><span>GROWTH</span><b>→</b><span>STORE</span></div></section><section className="proof-strip shell reveal"><div><span className="proof-icon"><ShoppingBag size={18}/></span><b>Storefront</b><small>عرض أوضح</small></div><div><span className="proof-icon"><MessageCircle size={18}/></span><b>Checkout</b><small>شك أقل</small></div><div><span className="proof-icon"><Truck size={18}/></span><b>Operations</b><small>طلبات لا تضيع</small></div><div><span className="proof-icon"><BarChart3 size={18}/></span><b>Growth</b><small>قرارات قابلة للقياس</small></div></section>
      <StoreOfferSection />
      <section className="section contact shell" id="contact"><div className="contact-copy"><div className="section-kicker">الخطوة الجاية</div><h2>خطوة واحدة:<br/><em>اسمك ورقمك.</em></h2><p>هنكلمك نحدد المنتجات والستاك، وبعدها بنبدأ العد: 7 أيام عمل من استلام المحتوى.</p><div className="contact-note"><CircleCheck size={18}/> بدون دفع الآن — مجرد طلب مكالمة سريعة.</div></div><form className="contact-form" onSubmit={submit} aria-describedby="brief-help">{sent?<div className="success"><CircleCheck size={34}/><span className="success-kicker">BRIEF RECEIVED</span><h3>وصلنا طلب المكالمة.</h3><p>شكرًا — فريق CartMakers هيتواصل معاك لمعرفة باقي التفاصيل.</p><button type="button" className="button secondary" onClick={()=>{setSent(false);setError('')}}>طلب مكالمة جديدة <ArrowLeft size={16}/></button></div>:<><div className="form-header"><div><span className="form-step">طلب سريع</span><h3>إيه اللي محتاجه؟</h3></div><span className="form-time">دقيقة واحدة</span></div><p id="brief-help" className="form-help">سيب اسمك ورقمك فقط، والباقي نكمله معاك في المكالمة.</p><div className="form-grid simple-form-grid"><label>الاسم <span className="required-mark">مطلوب</span><input name="name" required minLength="2" maxLength="100" autoComplete="name" placeholder="اسمك"/></label><label>رقم الموبايل / واتساب <span className="required-mark">مطلوب</span><input name="phone" type="tel" required minLength="7" maxLength="40" autoComplete="tel" inputMode="tel" dir="ltr" placeholder="01xxxxxxxxx"/></label></div><div className="brief-selection compact-selection"><span>اختيارك الحالي</span><strong dir="auto">{activeCategory.label} · {selectedPackage.name} · {selectedPackage.price.toLocaleString('en-US')} EGP</strong><small>تفاصيل التنفيذ والخدمات الإضافية نحددها معاك في المكالمة.</small></div><div className="form-trap" aria-hidden="true"><label>Website<input name="website" tabIndex="-1" autoComplete="off"/></label></div>{error&&<p className="form-error" role="alert">{error}</p>}<button className="button primary submit" disabled={busy}>{busy?'جاري الإرسال...':'اطلب مكالمة'} <ArrowLeft size={18}/></button><p className="form-foot"><CircleCheck size={14}/> هنرد عليك بالخطوة المناسبة.</p><a className="form-wa-alt" href={OFFER_WHATSAPP_HREF} target="_blank" rel="noreferrer">مش بتحب المكالمات؟ ابعت على واتساب دلوقتي <ArrowUpLeft size={14}/></a></>}</form></section>
      <QumraStrip />
      <section className="section intro shell reveal"><div className="section-kicker">المشكلة</div><div><h2>الإعلان بيجيب ناس.<br/>المتجر بيخسّرهم.</h2><p>لو الزيارات موجودة والطلبات قليلة، المشكلة غالبًا مش في المنتج: الكتالوج مش واضح، الموبايل بطيء، الشحن مش معروف، أو الأوردر بيتأكد متأخر. كل نقطة من دول بتاكل من الطلب قبل ما يوصلك.</p><a className="under-link" href="#offer">شوف العرض اللي بيقفل المشكلة دي <ArrowLeft size={16}/></a></div></section>
      <section className="section shell reveal" id="services"><div className="section-head"><div><div className="section-kicker">إيه اللي بتاخده فعلًا</div><h2>تلات حاجات<br/>بتخلي المتجر <em>يبيع.</em></h2></div><p>مش خدمات نظرية. كل واحدة ليها مخرج بتستلمه وتسأل عليه يوم التسليم.</p></div><div className="service-list">{services.map(([t,d,n])=><article className="service" key={n}><span className="service-number">{n}</span><div><h3>{t}</h3><p>{d}</p></div><ArrowUpLeft size={22}/></article>)}</div><a className="under-link" href="#offer">شوف عرض المتجر الجاهز في أسبوع <ArrowLeft size={16}/></a></section>
      <PlatformsBar />
      <section className="section packages-section reveal" id="packages"><div className="shell"><div className="packages-offer-strip"><div><span>{packageCategory==='stores'?'عرض الأسبوع':'باقات '+activeCategory.label}</span><strong>{packageCategory==='stores'?'متجر جاهز للبيع في أسبوع — 5,000 جنيه شامل الدومين والاستضافة أول سنة':displayedPackages.map(x=>x.price.toLocaleString('en-US')).join(' / ')+' جنيه حسب الباقة'}</strong></div><div className="packages-offer-actions">{packageCategory==='stores'?<><a className="button lime-button" href={OFFER_WHATSAPP_HREF} target="_blank" rel="noreferrer">ابعت صور 5 منتجات وأبدأ <ArrowLeft size={16}/></a><a className="under-link" href="#offer">تفاصيل العرض</a></>:<a className="button lime-button" href="#contact">اطلب باقة {activeCategory.label} <ArrowLeft size={16}/></a>}</div></div><div className="section-head"><div><div className="section-kicker lime">الأسعار والباقات</div><h2>اختار نوع الشغل<br/>وشوف <em>باقاته.</em></h2></div><p>دوس على اللابل اللي يشبه شغلك، وتظهر لك باقاته ومميزات كل واحدة وسعرها. المتاجر والرحلات والمواقع التعريفية والعيادات: 5,000 / 7,000 / 10,000 جنيه. الأكاديميات ومنصات الكورسات: 8,000 / 12,000 / 15,000 جنيه. الأسعار بالجنيه المصري.</p></div><div className="pkg-tabs pkg-cats" role="tablist" aria-label="نوع الخدمة">{PACKAGE_CATEGORIES.map(c=><button key={c.id} type="button" role="tab" aria-selected={packageCategory===c.id} className={packageCategory===c.id?'pkg-tab active':'pkg-tab'} onClick={()=>handleCategorySwitch(c.id)}>{c.label}</button>)}</div><p className="pkg-cat-note">{activeCategory.note}</p><div className="checkout-grid"><div className="site-choices"><div className="choice-title">1. اختار باقة من {activeCategory.label}</div><div className="site-package-grid">{displayedPackages.map(p=><button className={selectedSite===p.id?'site-card selected':'site-card'} key={p.id} onClick={()=>handleSelectSite(p.id)}><div className="site-card-top"><span>{p.label}</span></div><h3>{p.name}</h3><strong dir="ltr">{p.price.toLocaleString('en-US')} EGP</strong><div className="site-card-meta">{p.deliveryDays&&<span className="site-card-delivery">مدة التسليم: {p.deliveryDays}</span>}{p.bestFor&&<span className="site-card-bestfor">{p.bestFor}</span>}</div><ul>{p.shortItems.map(i=><li key={i}><Check size={15}/>{i}</li>)}</ul><span className="select-mark">{selectedSite===p.id?'✓ مختارة':'اختار الباقة'}</span></button>)}</div>{SHOW_MARKETING_ADDONS&&<><div className="choice-title addons-title">2. أضف خدمات الماركتنج أو التحسين</div><div className="addons-grid">{marketingAddons.map(a=><button className={selectedAddons.includes(a.id)?'addon selected':'addon'} key={a.id} onClick={()=>toggleAddon(a.id)}><span className="check-box">{selectedAddons.includes(a.id)?'✓':''}</span><span><b>{a.name}</b><small>{a.note}</small></span>{a.price>0&&<strong>+ {a.price.toLocaleString('en-US')} جنيه</strong>}</button>)}</div></>}</div><aside className="order-summary"><div className="summary-label">ملخص الطلب <span dir="ltr">CARTMAKERS / CHECKOUT</span></div><h3>اختياراتك</h3><div className="summary-line"><span>{activeCategory.label} — {selectedPackage.name}</span><b dir="ltr">{selectedPackage.price.toLocaleString('en-US')} EGP</b></div>{selectedPackage.deliveryDays&&<div className="summary-line"><span>مدة التنفيذ المتوقعة</span><b>{selectedPackage.deliveryDays}</b></div>}{selectedAddons.map(id=>{const a=marketingAddons.find(x=>x.id===id);return <div className="summary-line addon-line" key={id}><span>{a.name}</span><b>{a.price>0?`+ ${a.price.toLocaleString('en-US')} EGP`:'حسب النطاق'}</b></div>})}<div className="summary-total"><span>الإجمالي</span><strong dir="ltr">{total.toLocaleString('en-US')} EGP</strong></div><p>السعر شامل التصميم والتنفيذ والدومين والاستضافة لأول سنة — ونثبت معاك التفاصيل في المكالمة.</p><a className="button lime-button" href="#contact">كمل طلب الباقة <ArrowLeft size={18}/></a><span className="summary-foot"><CircleCheck size={15}/> بدون دفع الآن — مجرد طلب عرض مناسب</span></aside></div><p className="package-note">* الأسعار بالجنيه المصري وتشمل نطاق العمل والمميزات الموضحة. الدومين والاستضافة مشمولان للسنة الأولى حسب الباقة، والتجديد من السنة الثانية يكون بتكلفة الاستضافة والدومين السنوية مباشرة باسمك بدون أي عمولات إضافية من CartMakers. المحتوى والصور والتراخيص المدفوعة وأي وظائف خارج النطاق يتم الاتفاق عليها وتسعيرها بشكل منفصل.</p><PackageBreakdown selectedSite={selectedSite} onSelectSite={handleSelectSite}/></div></section>
      <section className="section shell reveal" id="process"><div className="section-kicker">إزاي بنشتغل</div><div className="section-head process-head"><h2>من أول صورة منتج<br/>لأول <em>أوردر.</em></h2><p>أربع خطوات. في كل واحدة بتعرف إنت بتعمل إيه، وإحنا بنعمل إيه، وإمتى بتستلم.</p></div><div className="steps">{process.map(([n,t,d])=><div className="step" key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></div>)}</div><a className="under-link" href="#offer">ابدأ من الخطوة الأولى <ArrowLeft size={16}/></a></section>
      <section className="section dark proof-section reveal"><div className="shell"><div className="section-head"><div><div className="section-kicker lime">OWNERSHIP</div><h2>المتجر يبقى<br/><em>بتاعك فعليًا.</em></h2></div><p>الدومين والاستضافة ولوحة التحكم باسمك من أول يوم. مفيش حاجة مربوطة بينا، ومفيش عمولة على مبيعاتك، ومفيش اشتراك شهري عندنا — تديره بنفسك من أول يوم.</p></div><div className="platforms"><span>WordPress</span><span>WooCommerce</span><span>SEO</span><span>GA4</span><span>Meta Pixel</span><span>WhatsApp</span></div><div className="industry-row"><div><small>مناسب لـ</small><strong>D2C Brands</strong></div><div><small>وكمان</small><strong>Retail & Omnichannel</strong></div><div><small>وحالات مختارة</small><strong>Clinics · B2B · Services</strong></div></div></div></section>
      <section className="section portfolio-section shell reveal" id="portfolio"><div className="section-head"><div><div className="section-kicker">REFERENCE SAMPLES</div><h2>نماذج تتشاف،<br/>مش كلام <em>يتقال.</em></h2></div><p>نماذج مرجعية من مواقع ومتاجر حقيقية بنستخدمها للإلهام وشرح طريقة التنظيم. اسحب بينها أو افتح صفحة النماذج كاملة.</p></div><PortfolioSlider compact/><div className="portfolio-foot"><span>{projects.length} نموذج مرجعي من مواقع شركات ومتاجر وLanding Pages.</span><a className="under-link" href="/portfolio">افتح صفحة كل النماذج <ArrowLeft size={16}/></a></div></section>
      <TestimonialsSection/>
      <section className="section diagnostic-section shell reveal" id="diagnostic"><div className="diagnostic-layout"><div><div className="section-kicker lime">FIND THE LEAK</div><h2>جاوب 4 أسئلة،<br/>وخد أول <em>اتجاه.</em></h2><p>مش تشخيص نهائي، لكنه بداية أذكى من عرض عام. نفهم القناة، المرحلة، الكتالوج، وأكبر نقطة احتكاك.</p><div className="diagnostic-note"><CircleCheck size={17}/> النتيجة الأولية تروح مع الـBrief لفريق CartMakers.</div></div><CommerceDiagnostic onComplete={setDiagnosticResult}/></div></section>
      <section className="section shell reveal" id="faq"><div className="section-head"><div><div className="section-kicker">الأسئلة</div><h2>الأسئلة اللي<br/>بتتسأل فعلًا.</h2></div><p>لو سؤالك مش هنا، ابعته على واتساب — هنرد عليك بإجابة فيها رقم ووقت، مش كلام عام.</p></div><div className="faq-list">{faqs.map(([q,a],i)=><div className={openFaq===i?'faq open':'faq'} key={q}><button type="button" aria-expanded={openFaq===i} onClick={()=>setOpenFaq(openFaq===i?-1:i)}><span>{q}</span><ChevronDown size={19}/></button>{openFaq===i&&<p>{a}</p>}</div>)}</div><a className="under-link" href={OFFER_WHATSAPP_HREF} target="_blank" rel="noreferrer">اسأل سؤالك على واتساب <ArrowLeft size={16}/></a></section>
      
      <StickyOfferBar categoryLabel={activeCategory.label} packageName={selectedPackage.name} price={selectedPackage.price} isStore={packageCategory==='stores'} />
    </main><ContactFooter packageName={`${selectedPackage.platform} - ${selectedPackage.name} (${selectedPackage.price.toLocaleString('en-US')} EGP)`}/>
  </div>
}
createRoot(document.getElementById('root')).render(<Suspense fallback={<div style={{minHeight:'100vh'}}/>}><App/></Suspense>);
