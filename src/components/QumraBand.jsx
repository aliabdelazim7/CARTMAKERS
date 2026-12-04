import React from 'react';
import { ArrowLeft, Check } from 'lucide-react';

const QUMRA_URL = 'https://qumra.cloud/';

export function QumraStrip() {
  return (
    <section className="qumra-strip" aria-label="شراكة قُمرة">
      <div className="shell">
        <span className="qumra-strip-badge">PARTNER</span>
        <p>
          شريك <bdi dir="ltr">قُمرة</bdi> — منصة مصرية لبناء المتاجر الإلكترونية باشتراك شهري بالجنيه ومن غير عمولة على المبيعات.
        </p>
        <a className="qumra-strip-link" href={QUMRA_URL} target="_blank" rel="noreferrer">
          شوف قُمرة <ArrowLeft size={15} />
        </a>
      </div>
    </section>
  );
}

export function QumraBand() {
  return (
    <section className="section qumra-band shell reveal" id="qumra">
      <div className="qumra-grid">
        <div>
          <div className="section-kicker">PARTNER / QUMRA</div>
          <h2>
            متجر جاهز
            <br />
            <em>في أيام.</em>
          </h2>
          <p className="qumra-lede">
            إحنا شريك <bdi dir="ltr">قُمرة</bdi> — منصة مصرية لبناء المتاجر الإلكترونية باشتراك شهري بالجنيه المصري، ومن غير عمولة على المبيعات.
            لو مشروعك محتاج متجر شغال في أيام مش شهور، دي طريق تاني غير البناء من الصفر.
          </p>
          <div className="qumra-actions">
            <a className="button primary" href={QUMRA_URL} target="_blank" rel="noreferrer">
              اعرف قُمرة <ArrowLeft size={18} />
            </a>
            <a className="under-link" href="/#contact">
              كلّمنا نقولك الأنسب لمشروعك <ArrowLeft size={16} />
            </a>
          </div>
        </div>
        <aside className="qumra-card">
          <span className="qumra-card-kicker">QUMRA / قُمرة</span>
          <ul>
            <li>
              <Check size={16} /> متجر يشتغل من أول يوم: منتجات، طلبات، مخزون، وتقارير.
            </li>
            <li>
              <Check size={16} /> دفع وشحن مربوطين جاهزين: Paymob وPayTabs وStripe وPayPal للدفع، وBosta وAramex وMylerz للشحن.
            </li>
            <li>
              <Check size={16} /> لوحة تحكم عربية، ونظام كاشير (POS) للفرع بتطبيق على الموبايل.
            </li>
          </ul>
          <p className="qumra-note">
            قُمرة منصة مستقلة والاشتراك بيتدفع لها مباشرة. ودورنا إننا نصمم المتجر ونطوره ونشغله معاك.
          </p>
        </aside>
      </div>
    </section>
  );
}
