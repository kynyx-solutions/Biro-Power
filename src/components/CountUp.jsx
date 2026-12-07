import { useEffect, useRef, useState } from 'react';

// Counts from 0 to `to` the first time it scrolls into view.
// Renders the final value straight away for reduced motion or no IntersectionObserver.
export default function CountUp({ to, duration = 1400, prefix = '', suffix = '', format }) {
  const ref = useRef(null);
  const [val, setVal] = useState(to);
  const show = format || ((n) => Math.round(n).toLocaleString('en-IN'));

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setVal(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const k = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - k, 3);
          setVal(to * eased);
          if (k < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.6 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className="countup" aria-label={`${prefix}${show(to)}${suffix}`}>
      <span aria-hidden="true">{prefix}{show(val)}{suffix}</span>
    </span>
  );
}
