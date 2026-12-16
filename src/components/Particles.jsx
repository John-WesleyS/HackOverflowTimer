import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../config.js';

const COLORS = ['255,122,40', '232,54,27', '255,170,90'];

/** Slow rising embers in the background. Disabled for reduced-motion users. */
export default function Particles() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion()) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let particles = [];
    let lastFrame = 0;
    let frameId = 0;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(innerWidth * ratio);
      canvas.height = Math.floor(innerHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.min(54, Math.max(18, Math.floor((innerWidth * innerHeight) / 26000)));
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * innerWidth,
        y: Math.random() * innerHeight,
        r: 0.6 + Math.random() * 1.6,
        speed: 0.08 + Math.random() * 0.2,
        alpha: 0.15 + Math.random() * 0.35,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      }));
    };

    const draw = (time) => {
      frameId = requestAnimationFrame(draw);
      if (document.hidden || time - lastFrame < 33) return;
      lastFrame = time;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of particles) {
        p.y -= p.speed;
        if (p.y < -4) { p.y = innerHeight + 4; p.x = Math.random() * innerWidth; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.color},${p.alpha})`;
        ctx.fill();
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    frameId = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas id="particles" ref={canvasRef} aria-hidden="true" />;
}
