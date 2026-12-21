import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { track } from '../lib/contact.js';

const TEXT = 'محلي فتح على CartMakers. افتح محلك إنت كمان: https://www.cart-makers.com/?utm_source=shop_share';
const KINDS = { film: ['الفيديو', 'my-shop.mp4', 'video/mp4'], picture: ['الصورة', 'my-shop.jpg', 'image/jpeg'] };

// The browsers inside Facebook and Instagram can neither share nor save a file, but a long press on a picture works.
const insideApp = () => /FBAN|FBAV|Instagram/.test(navigator.userAgent);
const canShare = (file) => window.matchMedia('(pointer: coarse)').matches && !!navigator.canShare?.({ files: [file] });
const save = (file) => {
  const a = document.createElement('a'), url = URL.createObjectURL(file);
  a.href = url; a.download = file.name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
};

// The shop the visitor just opened, to send on WhatsApp or post as a story.
export function Keepsake({ name, color, onClose }) {
  const dialog = useRef(null), canvas = useRef(null);
  const [files, setFiles] = useState({}); // each is undefined while it is made, null if this browser cannot make it
  const [done, setDone] = useState(0);
  const [still, setStill] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    dialog.current.showModal();
    const stop = new AbortController(), calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches, app = insideApp();
    let frame = 0;
    (async () => {
      const { createKeepsake, LENGTH } = await import('../street/keepsake.js');
      const shop = await createKeepsake({ name, color });
      if (stop.signal.aborted) return;
      const g = canvas.current.getContext('2d'), ready = (kind, blob) => !stop.signal.aborted && setFiles((f) => ({ ...f, [kind]: blob && new File([blob], KINDS[kind][1], { type: KINDS[kind][2] }) }));
      const picture = await shop.picture();
      ready('picture', picture);
      shop.paint(g, LENGTH);
      if (app) {
        const reader = new FileReader();
        reader.onload = () => !stop.signal.aborted && setStill(reader.result);
        reader.readAsDataURL(picture);
        return;
      }
      // The preview shows the film while it is being made, then plays it at its own speed.
      const film = await shop.film((part, shot) => { setDone(part); if (!calm) { g.resetTransform(); g.drawImage(shot, 0, 0, g.canvas.width, g.canvas.height); } }, stop.signal).catch(() => null);
      if (stop.signal.aborted) return;
      ready('film', film);
      if (calm) { shop.paint(g, LENGTH); return; }
      const started = performance.now();
      const play = (now) => { shop.paint(g, Math.max(0, now - started) / 1000 % (LENGTH + 2)); frame = requestAnimationFrame(play); };
      play(started);
    })().catch(() => !stop.signal.aborted && setFailed(true));
    return () => { stop.abort(); cancelAnimationFrame(frame); };
  }, [name, color]);

  const send = async (kind) => {
    const file = files[kind];
    track('shop_shared', { kind });
    if (!canShare(file)) { save(file); return; }
    try { await navigator.share({ files: [file], text: TEXT }); } catch (e) { if (e.name !== 'AbortError') save(file); }
  };
  const phone = !!files.picture && canShare(files.picture), verb = phone ? 'ابعت' : 'نزّل';
  const button = (kind, look) => files[kind] !== null && (
    <button type="button" className={`btn ${look}`} disabled={!files[kind]} onClick={() => send(kind)}>
      {files[kind] ? `${verb} ${KINDS[kind][0]}` : kind === 'film' ? `الفيديو بيتجهز ${Math.round(done * 100)}%` : 'الصورة بتتجهز'}
    </button>
  );
  return (
    <dialog className="keepsake" ref={dialog} onClose={onClose} onClick={(e) => e.target === dialog.current && dialog.current.close()} aria-labelledby="keepsake-title">
      <div className="keepsake-body">
        <button type="button" className="keepsake-close" onClick={() => dialog.current.close()} aria-label="اقفل"><X size={22} aria-hidden="true" /></button>
        {still ? <img src={still} alt={`محل ${name} منوّر`} width="1080" height="1920" /> : <canvas ref={canvas} width="540" height="960" role="img" aria-label={`محل ${name} وهو بيفتح`} />}
        <div className="keepsake-text">
          <h2 id="keepsake-title">محل {name} معاك</h2>
          {failed ? <p role="alert">الصورة ماتجهزتش. اقفل وجرّب تاني.</p>
            : still ? <p>دوس مطوّل على الصورة واحفظها، وبعدين ابعتها واتساب أو نزّلها ستوري.</p>
              : <p>{phone || !files.picture ? 'ابعته واتساب أو نزّله ستوري.' : 'نزّله على جهازك، وابعته واتساب أو ستوري.'}</p>}
          {!failed && !still && <div className="keepsake-actions">{button('film', 'btn-lime')}{button('picture', files.film === null ? 'btn-lime' : 'btn-ghost')}</div>}
          {phone && !still && <button type="button" className="keepsake-save" onClick={() => { track('shop_shared', { kind: 'saved' }); save(files.film || files.picture); }}>أو احفظه على الموبايل</button>}
        </div>
      </div>
    </dialog>
  );
}
