import { useEffect, useRef } from 'react';

// Gently tilts its child toward the pointer (desktop only), and eases back when the pointer leaves.
export default function Tilt({ children, max = 6, className = '' }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let raf = 0;
    let target = { x: 0, y: 0 };
    let cur = { x: 0, y: 0 };

    const loop = () => {
      // Critically damped follow: always moves from the current value, so it can be interrupted any time.
      cur.x += (target.x - cur.x) * 0.12;
      cur.y += (target.y - cur.y) * 0.12;
      el.style.transform = `perspective(1000px) rotateX(${cur.y}deg) rotateY(${cur.x}deg)`;
      if (Math.abs(target.x - cur.x) > 0.01 || Math.abs(target.y - cur.y) > 0.01) raf = requestAnimationFrame(loop);
      else raf = 0;
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(loop); };

    const onMove = (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      target = { x: px * max * 2, y: -py * max };
      kick();
    };
    const onLeave = () => { target = { x: 0, y: 0 }; kick(); };

    const host = el.parentElement || el;
    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);
    return () => {
      host.removeEventListener('pointermove', onMove);
      host.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(raf);
    };
  }, [max]);

  return <div ref={ref} className={`tilt ${className}`}>{children}</div>;
}
