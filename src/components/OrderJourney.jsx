import React, { useEffect, useRef, useState } from 'react';
import { CircleCheck, ImagePlus, Lock, Smartphone } from 'lucide-react';
import { COLORS, TYPES, egp } from '../data/storePreview.js';

const steps = (booking) => [
  ['إنت', 'تبعت المحتوى', booking ? 'صور المكان والخدمات والأسعار والمواعيد. العد بيبدأ من هنا.' : 'صور المنتجات والأسعار وبيانات الشحن. العد بيبدأ من هنا.'],
  ['إحنا', 'نصمم ونرفع', booking ? 'الموقع بهويتك، والخدمات والحجز والواتساب.' : 'المتجر بهويتك، والمنتجات والدفع والشحن.'],
  ['سوا', booking ? 'نجرب حجز' : 'نجرب أوردر', booking ? 'من صفحة الخدمة لحد التأكيد، على الموبايل.' : 'من صفحة المنتج لحد التأكيد، على الموبايل.'],
  ['إنت', booking ? 'تستلم وتستقبل' : 'تستلم وتبيع', 'بيانات الدخول كلها معاك، ومتابعة بعد التسليم.'],
];

// The four delivery steps, played on the store the visitor made in the hero.
export function OrderJourney({ brand }) {
  const [step, setStep] = useState(0);
  const list = useRef(null);
  const t = TYPES[brand.type];
  const name = brand.name.trim() || t.sample;
  const [, field, onField] = COLORS[brand.color];
  const [title, price, photo] = t.items[0];

  useEffect(() => {
    // On phones the picture sits above the text, so the active step is lower on the screen.
    const line = window.matchMedia('(max-width: 800px)').matches ? '-62% 0px -37% 0px' : '-54% 0px -45% 0px';
    const seen = new IntersectionObserver((entries) => {
      const hit = entries.find((e) => e.isIntersecting);
      if (hit) setStep([...list.current.children].indexOf(hit.target));
    }, { rootMargin: line });
    [...list.current.children].forEach((li) => seen.observe(li));
    return () => seen.disconnect();
  }, []);

  return (
    <section className="journey" id="process" style={{ '--store': field, '--on-store': onField }}>
      <div className="wrap">
        <h2>من الصورة اللي على موبايلك لأول {t.booking ? 'حجز' : 'أوردر'}</h2>
        <div className="journey-grid">
          <div className="journey-stage" data-step={step} aria-hidden="true">
            <div className="j-photo"><img src={photo} alt="" width="280" height="280" loading="lazy" /><span><ImagePlus size={16} /> IMG_2041.jpg</span></div>
            <div className="j-page">
              <div className="j-bar"><Lock size={12} /> {name}</div>
              <img src={photo} alt="" width="280" height="280" loading="lazy" />
              <div className="j-info"><b>{title}</b><span>{egp(price)}</span><em>{t.booking ? 'احجز' : 'اطلب دلوقتي'}</em></div>
              <div className="j-done"><CircleCheck size={56} /><b>{t.booking ? 'الحجز اتأكد' : 'الأوردر اتأكد'}</b><span>{title}</span></div>
            </div>
            <div className="j-alert"><Smartphone size={26} /><div><b>{t.booking ? 'حجز جديد' : 'أوردر جديد'} على {name}</b><span>{title}، {egp(price)}</span></div></div>
          </div>
          <ol ref={list}>{steps(t.booking).map(([who, head, body], i) => (
            <li key={i} className={i === step ? 'on' : undefined}><span>{who}</span><h3>{head}</h3><p>{body}</p></li>
          ))}</ol>
        </div>
      </div>
    </section>
  );
}
