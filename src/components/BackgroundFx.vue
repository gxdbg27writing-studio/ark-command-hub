<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";

/** 背景粒子：缓慢上升的方舟“能量尘” + 偶发六边形脉冲，纯装饰，低开销 */
const canvasRef = ref<HTMLCanvasElement | null>(null);

interface Particle {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
}

let raf = 0;
let particles: Particle[] = [];
let w = 0;
let h = 0;
let dpr = 1;
let last = 0;
let running = true;

const COLORS = ["rgba(63,224,255,", "rgba(46,230,197,", "rgba(255,182,72,"];

function spawn(initial = false): Particle {
  const maxLife = 6000 + Math.random() * 7000;
  return {
    x: Math.random() * w,
    y: initial ? Math.random() * h : h + 12,
    r: 0.7 + Math.random() * 1.8,
    vx: (Math.random() - 0.5) * 0.012,
    vy: -(0.012 + Math.random() * 0.03),
    life: initial ? Math.random() * maxLife : 0,
    maxLife,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  };
}

function resize(): void {
  const c = canvasRef.value;
  if (!c) return;
  w = window.innerWidth;
  h = window.innerHeight;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.floor(w * dpr);
  c.height = Math.floor(h * dpr);
  c.style.width = `${w}px`;
  c.style.height = `${h}px`;
  const count = Math.min(54, Math.max(22, Math.floor(w / 34)));
  particles = Array.from({ length: count }, () => spawn(true));
}

function frame(ts: number): void {
  if (!running) return;
  const dt = Math.min(48, ts - last || 16);
  last = ts;
  const c = canvasRef.value;
  const ctx = c?.getContext("2d");
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  const k = dt / 16.67;
  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    p.life += dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt * k;
    if (p.life >= p.maxLife || p.y < -20) {
      particles[i] = spawn(false);
      continue;
    }
    const t = p.life / p.maxLife;
    const alpha = Math.sin(Math.PI * t) * 0.55;
    ctx.beginPath();
    ctx.fillStyle = `${p.color}${alpha.toFixed(3)})`;
    ctx.shadowColor = `${p.color}0.9)`;
    ctx.shadowBlur = 8;
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  raf = requestAnimationFrame(frame);
}

function onVisibility(): void {
  if (document.hidden) {
    running = false;
    cancelAnimationFrame(raf);
  } else if (!running) {
    running = true;
    last = 0;
    raf = requestAnimationFrame(frame);
  }
}

onMounted(() => {
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;
  resize();
  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  last = 0;
  raf = requestAnimationFrame(frame);
});

onBeforeUnmount(() => {
  running = false;
  cancelAnimationFrame(raf);
  window.removeEventListener("resize", resize);
  document.removeEventListener("visibilitychange", onVisibility);
});
</script>

<template>
  <canvas ref="canvasRef" class="fx-canvas" aria-hidden="true" />
</template>
