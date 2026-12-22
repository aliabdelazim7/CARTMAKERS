import React, { useEffect, useRef, useState } from 'react';
import { CircleCheck, MessageCircle } from 'lucide-react';
import { PACKAGE_CATEGORIES, categoryOfPackage, packageById } from '../data/packages.js';
import { PLATFORMS } from '../data/platforms.js';
import { cleanPhone, measure, track, waLink } from '../lib/contact.js';
import { visitSource } from '../lib/source.js';

const PLATFORM_CHOICES = [...PLATFORMS.map((p) => [p.id, p.name]), ['unsure', 'لسه مش عارف']];

// `id` keeps the fields apart when a page has two forms.
export function LeadForm({ path, full = false, preview = '', pick = null, id = 'lead', service = '', submitLabel = 'اطلب مكالمة', note = 'مفيش دفع دلوقتي. بنستخدم رقمك عشان نكلمك عن مشروعك بس.', onSent }) {
  const [packageId, setPackageId] = useState('');
  const [platform, setPlatform] = useState('unsure');
  const [large, setLarge] = useState(false); // a project bigger than the packages, from /contact?project=large
  const [values, setValues] = useState({ name: '', phone: '', company: '', message: '' });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('idle');
  const [serverError, setServerError] = useState('');
  const form = useRef(null);
  const done = useRef(null);
  const started = useRef(false);

  // Links such as /contact?package=wc-7000 or ?platform=shopify arrive with the choice made.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (packageById(query.get('package'))) setPackageId(query.get('package'));
    setLarge(full && query.get('project') === 'large');
    if (PLATFORM_CHOICES.some(([id]) => id === query.get('platform'))) setPlatform(query.get('platform'));
  }, []);
  // The shop estimate on the homepage makes the choice too.
  useEffect(() => { if (pick) { setPackageId(pick.packageId); setPlatform(pick.platform); } }, [pick?.packageId, pick?.platform]);
  useEffect(() => { if (status === 'sent') done.current?.focus(); }, [status]);

  const chosen = packageById(packageId);
  // Every published package is built on WordPress, so choosing one settles the platform.
  const platformName = PLATFORM_CHOICES.find(([id]) => id === platform)[1];
  const projectType = service || [large && 'مشروع أكبر من الباقات', categoryOfPackage(packageId)?.label, chosen ? 'WordPress' : platform === 'unsure' ? 'المنصة لسه مش محددة' : platformName].filter(Boolean).join('، ');
  const set = (key) => (e) => { setValues({ ...values, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined }); };
  const summary = ['أهلًا CartMakers،', values.name && `أنا ${values.name}`, values.company && `الشركة: ${values.company}`, chosen && `الباقة: ${chosen.name} (${chosen.price.toLocaleString('en-US')} جنيه)`, projectType && `المشروع: ${projectType}`, preview, values.message].filter(Boolean).join('\n');

  async function submit(e) {
    e.preventDefault();
    const phone = cleanPhone(values.phone);
    const found = {};
    if (values.name.trim().length < 2) found.name = 'اكتب اسمك عشان نعرف نكلم مين.';
    if (!phone) found.phone = 'الرقم ده مش مظبوط. اكتبه كده: 01012345678، أو بكود البلد: ‎+966…';
    setErrors(found);
    if (Object.keys(found).length) { form.current.elements[Object.keys(found)[0]].focus(); return; }
    setStatus('busy');
    setServerError('');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: values.name.trim(), phone, company: values.company.trim(), package_id: packageId, project_type: projectType, message: [preview, values.message.trim()].filter(Boolean).join('\n'), source: path, came_from: visitSource(), website: form.current.elements.website.value }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(/[ء-ي]/.test(result.message || '') ? result.message : '');
      track('brief_submitted', { package: chosen?.name || 'none' }, 'Lead');
      setStatus('sent');
      onSent?.();
    } catch (error) {
      measure('form_failed', { page: path });
      setServerError(error instanceof TypeError || !error.message ? 'الطلب ماوصلش. جرب تاني، أو ابعته لنا على واتساب.' : error.message);
      setStatus('idle');
    }
  }

  if (status === 'sent') {
    return (
      <div className="lead lead-done" data-hide-whatsapp role="status" tabIndex={-1} ref={done}>
        <CircleCheck size={44} aria-hidden="true" />
        <h3>وصلنا طلبك يا {values.name.trim()}</h3>
        <p>هنكلمك على <bdi dir="ltr">{values.phone}</bdi>. لو مستعجل، ابدأ معانا على واتساب دلوقتي.</p>
        <a className="btn btn-lime" href={waLink(summary)} target="_blank" rel="noopener noreferrer"><MessageCircle size={20} aria-hidden="true" /> كمل على واتساب</a>
      </div>
    );
  }
  const field = (key) => ({ id: `${id}-${key}`, name: key, value: values[key], onChange: set(key), 'aria-invalid': errors[key] ? true : undefined, 'aria-describedby': errors[key] ? `${id}-${key}-error` : undefined });
  return (
    <form className="lead" ref={form} onSubmit={submit} onFocus={() => { if (!started.current) { started.current = true; measure('form_started', { page: path }); } }} noValidate data-hide-whatsapp>
      <div className="field">
        <label htmlFor={`${id}-name`}>اسمك</label>
        <input {...field('name')} autoComplete="name" maxLength={100} />
        {errors.name && <p className="error" id={`${id}-name-error`}>{errors.name}</p>}
      </div>
      <div className="field">
        <label htmlFor={`${id}-phone`}>رقم الموبايل أو الواتساب</label>
        <input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel" dir="ltr" maxLength={40} placeholder="01xxxxxxxxx" />
        {errors.phone && <p className="error" id={`${id}-phone-error`}>{errors.phone}</p>}
      </div>
      {large && (
        <div className="field">
          <label htmlFor={`${id}-company`}>اسم الشركة <span>اختياري</span></label>
          <input {...field('company')} autoComplete="organization" maxLength={160} />
        </div>
      )}
      {(full || chosen) && !large && (
        <div className="field">
          <label htmlFor={`${id}-package`}>الباقة</label>
          <select id={`${id}-package`} value={packageId} onChange={(e) => setPackageId(e.target.value)}>
            <option value="">لسه مش محدد</option>
            {PACKAGE_CATEGORIES.map((c) => (
              <optgroup key={c.id} label={c.label}>{c.list.map((p) => <option key={p.id} value={p.id}>{p.name}، {p.price.toLocaleString('en-US')} جنيه</option>)}</optgroup>
            ))}
          </select>
        </div>
      )}
      {full && (
        <>
          {chosen ? <p className="field-note">الباقات دي على WordPress. لو عايز Shopify أو قُمرة أو سلة أو زد، اختار «لسه مش محدد» في الباقة.</p> : <fieldset className="field">
            <legend>المنصة</legend>
            <div className="chips">
              {PLATFORM_CHOICES.map(([value, label]) => (
                <label key={value} className="chip"><input type="radio" name="platform" value={value} checked={platform === value} onChange={() => setPlatform(value)} /><span>{label}</span></label>
              ))}
            </div>
          </fieldset>}
          <div className="field">
            <label htmlFor={`${id}-message`}>{large ? 'محتاج إيه بالظبط؟' : 'حاجة تحب نعرفها؟'} <span>اختياري</span></label>
            <textarea {...field('message')} rows={large ? 5 : 3} placeholder={large ? 'عدد الصفحات أو المنتجات، والربط المطلوب، والميعاد اللي يناسبك' : undefined} maxLength={1000} />
          </div>
        </>
      )}
      <div className="trap" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
      {serverError && <div className="error" role="alert"><p>{serverError}</p><a href={waLink(summary)} target="_blank" rel="noopener noreferrer">ابعت نفس البيانات على واتساب</a></div>}
      <button className="btn btn-lime" disabled={status === 'busy'}>{status === 'busy' ? 'بنبعت طلبك…' : submitLabel}</button>
      <p className="fine">{note}</p>
    </form>
  );
}
