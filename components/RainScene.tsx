"use client";

import { useEffect, useRef } from 'react';

type Vector = { x: number; y: number };

class Raindrop {
  position!: Vector;
  velocity!: Vector;
  length: number = 0;
  thickness: number = 0;
  alpha: number = 0;

  constructor(width: number, height: number) {
    this.reset(width, height, true);
  }

  reset(width: number, height: number, randomY = false) {
    this.position = {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : -Math.random() * height * 0.2,
    };
    const speed = 60 + Math.random() * 50; // slow-motion baseline
    this.velocity = { x: -10 + Math.random() * 20, y: speed };
    this.length = 8 + Math.random() * 14;
    this.thickness = 0.5 + Math.random() * 0.6;
    this.alpha = 0.25 + Math.random() * 0.4;
  }

  update(dt: number, width: number, height: number) {
    this.position.x += this.velocity.x * dt;
    this.position.y += this.velocity.y * dt;
    if (this.position.y - this.length > height || this.position.x < -40 || this.position.x > width + 40) {
      this.reset(width, height);
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalAlpha = this.alpha;
    ctx.strokeStyle = '#c7d5e5';
    ctx.lineWidth = this.thickness;
    ctx.beginPath();
    ctx.moveTo(this.position.x, this.position.y - this.length);
    ctx.lineTo(this.position.x, this.position.y);
    ctx.stroke();
    ctx.restore();
  }
}

function drawCatSilhouette(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  baseY: number,
  scale: number,
  warmGlow = false,
  trembling = false
) {
  ctx.save();
  ctx.translate(centerX, baseY);
  ctx.scale(scale, scale);

  if (warmGlow) {
    const glow = ctx.createRadialGradient(0, -34, 10, 0, -30, 140);
    glow.addColorStop(0, 'rgba(255,196,140,0.8)');
    glow.addColorStop(0.4, 'rgba(255,180,120,0.35)');
    glow.addColorStop(1, 'rgba(255,160,110,0.0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -30, 180, 0, Math.PI * 2);
    ctx.fill();
  }

  const jitter = trembling ? (Math.sin(Date.now() * 0.016) * 0.6) : 0;

  ctx.fillStyle = '#0e1116';

  // Body
  ctx.beginPath();
  ctx.ellipse(-4, -8 + jitter, 58, 74, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.beginPath();
  ctx.ellipse(26, -62 + jitter, 34, 30, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ears
  ctx.beginPath();
  ctx.moveTo(8, -78 + jitter);
  ctx.lineTo(20, -104 + jitter);
  ctx.lineTo(30, -78 + jitter);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(40, -78 + jitter);
  ctx.lineTo(52, -106 + jitter);
  ctx.lineTo(64, -80 + jitter);
  ctx.closePath();
  ctx.fill();

  // Tail (curved)
  ctx.beginPath();
  ctx.moveTo(-50, 12 + jitter);
  ctx.bezierCurveTo(-92, 6 + jitter, -110, -18 + jitter, -84, -34 + jitter);
  ctx.bezierCurveTo(-58, -50 + jitter, -26, -18 + jitter, -32, 10 + jitter);
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#0e1116';
  ctx.lineCap = 'round';
  ctx.stroke();

  // Subtle highlight to imply wet fur
  const sheen = ctx.createLinearGradient(-40, -110, 60, 20);
  sheen.addColorStop(0, 'rgba(255,255,255,0.08)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0.02)');
  sheen.addColorStop(1, 'rgba(255,255,255,0.0)');
  ctx.fillStyle = sheen;
  ctx.beginPath();
  ctx.ellipse(8, -30 + jitter, 46, 60, -0.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawCloseUpForeground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Cinematic bars and foreground rain bokeh
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.65)';
  const bar = Math.max(0, (h - (w * 9) / 16) / 2);
  ctx.fillRect(0, 0, w, bar);
  ctx.fillRect(0, h - bar, w, bar);

  // Warm vignette to the right (near mother)
  const vignette = ctx.createRadialGradient(w * 0.62, h * 0.52, 20, w * 0.62, h * 0.52, Math.min(w, h) * 0.6);
  vignette.addColorStop(0, 'rgba(255,170,120,0.25)');
  vignette.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, w, h);

  ctx.restore();
}

export default function RainScene() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const dropsRef = useRef<Raindrop[]>([]);
  const lastRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d', { alpha: false })!;

    function resize() {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const { width: cssW, height: cssH } = canvas.getBoundingClientRect();
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Reset drops count based on area
      const area = cssW * cssH;
      const targetCount = Math.floor(Math.min(700, Math.max(220, area / 5000)));
      const arr: Raindrop[] = [];
      for (let i = 0; i < targetCount; i++) arr.push(new Raindrop(cssW, cssH));
      dropsRef.current = arr;
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    let intro = 0; // 0..1 fade-in

    function frame(ts: number) {
      if (!lastRef.current) lastRef.current = ts;
      const dt = Math.min(0.033, (ts - lastRef.current) / 1000) * 0.45; // slow-motion factor
      lastRef.current = ts;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;

      // Background
      ctx.fillStyle = '#0a0c0f';
      ctx.fillRect(0, 0, w, h);

      // Soft distant rain sheet
      const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
      bgGrad.addColorStop(0, '#0c1015');
      bgGrad.addColorStop(1, '#0a0c0f');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Distant bokeh lights to add realism
      for (let i = 0; i < 8; i++) {
        const x = (i * 137) % (w + 100) - 50;
        const y = ((i * 97) % (h + 60)) - 30;
        const r = 30 + ((i * 19) % 50);
        const g = ctx.createRadialGradient(x, y, 2, x, y, r);
        const warm = i % 3 === 0;
        g.addColorStop(0, warm ? 'rgba(255,180,120,0.15)' : 'rgba(160,190,220,0.10)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ground reflection
      const ground = ctx.createLinearGradient(0, h * 0.6, 0, h);
      ground.addColorStop(0, 'rgba(40,50,60,0.20)');
      ground.addColorStop(1, 'rgba(20,24,30,0.65)');
      ctx.fillStyle = ground;
      ctx.fillRect(0, h * 0.6, w, h * 0.4);

      // Mother cat (right, warm glow)
      drawCatSilhouette(ctx, w * 0.62, h * 0.66, 1.15, true, false);

      // Kitten (left, trembling)
      drawCatSilhouette(ctx, w * 0.42, h * 0.71, 0.72, false, true);

      // Protective posture hint: subtle connecting arc (mother leaning)
      ctx.save();
      ctx.strokeStyle = 'rgba(255,200,160,0.18)';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(w * 0.515, h * 0.62, 120, 0.05 * Math.PI, 0.65 * Math.PI);
      ctx.stroke();
      ctx.restore();

      // Rain layer
      dropsRef.current.forEach((d) => {
        d.update(dt, w, h);
        d.draw(ctx);
      });

      // Close-up feel and cinematic bars
      drawCloseUpForeground(ctx, w, h);

      // Intro fade
      if (intro < 1) {
        intro = Math.min(1, intro + dt * 0.5);
        ctx.fillStyle = `rgba(10,12,15,${1 - intro})`;
        ctx.fillRect(0, 0, w, h);
      }

      rafRef.current = requestAnimationFrame(frame);
    }

    resize();
    rafRef.current = requestAnimationFrame(frame);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: '100%', display: 'block', background: '#0a0c0f' }}
      aria-label="Cinematic scene of kitten and mother cat sheltering from rain"
      role="img"
    />
  );
}
