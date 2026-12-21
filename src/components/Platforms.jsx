import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { CHOOSER, PLATFORMS, recommendPlatforms } from '../data/platforms.js';

const ROWS = [['best', 'الأنسب لـ'], ['market', 'البيع في'], ['pays', 'بتدفع للمنصة'], ['payments', 'الدفع']];

export function Platforms() {
  const [answers, setAnswers] = useState({ market: 'eg', priority: 'own' });
  const { ids, why } = recommendPlatforms(answers);
  const names = PLATFORMS.filter((p) => ids.includes(p.id)).map((p) => p.name).join(' أو ');
  return (
    <section className="band platforms" id="platforms">
      <div className="wrap">
        <div className="split-head">
          <h2>مش بنزقك على منصة. بنختار اللي تكسّبك</h2>
          <div className="chooser">
            {Object.entries(CHOOSER).map(([key, { label, options }]) => (
              <fieldset key={key}><legend>{label}</legend>
                <div className="chips">{options.map(([id, text]) => (
                  <label className="chip" key={id}><input type="radio" name={`choose-${key}`} checked={answers[key] === id} onChange={() => setAnswers({ ...answers, [key]: id })} /><span>{text}</span></label>
                ))}</div>
              </fieldset>
            ))}
            <p aria-live="polite"><strong>ترشيحنا: {names}.</strong> {why}</p>
          </div>
        </div>
        <div className="platform-grid">
          {PLATFORMS.map((p) => (
            <a key={p.id} href={p.path} className={`platform ${p.id}${ids.includes(p.id) ? ' picked' : ''}`}>
              <h3><bdi>{p.name}</bdi><small>{p.sub}</small></h3>
              <dl>{ROWS.map(([key, label]) => <div key={key}><dt>{label}</dt><dd>{p[key]}</dd></div>)}</dl>
              <span className="more">إزاي بنشتغل عليها <ArrowLeft size={18} aria-hidden="true" /></span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
