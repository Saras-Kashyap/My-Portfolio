import { useEffect, useRef } from 'react';

const PARTICLE_COLORS = [
  'rgba(188, 19, 254, ', // #bc13fe
  'rgba(57, 255, 20, ',  // #39ff14
  'rgba(255, 7, 58, ',   // #ff073a
];

export default function CursedParticles({ active, shockwaveForce }) {
  const canvasRef = useRef(null);
  const shockwaveRef = useRef(0);

  // Update shockwave impulse via ref so the canvas & particles are NOT reset on every shockwave
  useEffect(() => {
    if (shockwaveForce > 0) {
      shockwaveRef.current = shockwaveForce;
    }
  }, [shockwaveForce]);

  useEffect(() => {
    if (!active) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId;
    let width = 0;
    let height = 0;
    const particles = [];

    const resizeCanvas = () => {
      if (!canvas || !canvas.parentElement) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeCanvas();

    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resizeCanvas) : null;
    if (resizeObserver) {
      resizeObserver.observe(parent);
    } else {
      window.addEventListener('resize', resizeCanvas);
    }

    class Particle {
      constructor() {
        this.reset();
        this.y = Math.random() * height;
      }

      reset() {
        this.x = Math.random() * width;
        this.y = height + Math.random() * 20;
        this.size = Math.random() * 3 + 1.5;
        this.speedY = Math.random() * 1.8 + 0.6;
        this.speedX = Math.random() * 0.8 - 0.4;
        this.vx = 0;
        this.vy = 0;
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = Math.random() * 0.04 - 0.02;
        this.opacity = Math.random() * 0.6 + 0.3;
        this.colorPrefix = PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];
      }

      update(mx, my, shockwave) {
        // Apply one-shot radial shockwave impulse
        if (shockwave > 0) {
          const centerX = width / 2;
          const centerY = height / 2;
          const dx = this.x - centerX;
          const dy = this.y - centerY;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const impulse = Math.min(18, (shockwave / dist) * 6);
          this.vx += (dx / dist) * impulse;
          this.vy += (dy / dist) * impulse;
        }

        // Apply velocity + damping
        this.x += this.speedX + Math.sin(this.angle) * 0.4 + this.vx;
        this.y -= this.speedY - this.vy;
        this.vx *= 0.9;
        this.vy *= 0.9;
        this.angle += this.angleSpeed;

        // Reset if drifted off bounds
        if (this.y < -20 || this.y > height + 40 || this.x < -30 || this.x > width + 30) {
          this.reset();
        }

        // Repel gently from cursor
        if (mx !== undefined && my !== undefined) {
          const dx = this.x - mx;
          const dy = this.y - my;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist > 0 && dist < 140) {
            const push = ((140 - dist) / 140) * 2.0;
            this.x += (dx / dist) * push;
            this.y += (dy / dist) * push;
          }
        }
      }

      draw() {
        const radius = this.size * 2.2;
        ctx.beginPath();
        const grad = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, radius);
        grad.addColorStop(0, `${this.colorPrefix}${this.opacity})`);
        grad.addColorStop(0.5, `${this.colorPrefix}${this.opacity * 0.4})`);
        grad.addColorStop(1, `${this.colorPrefix}0)`);

        ctx.fillStyle = grad;
        ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const maxParticles = 50;
    for (let i = 0; i < maxParticles; i++) {
      particles.push(new Particle());
    }

    let mouseX;
    let mouseY;
    const handleMouseMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    const handleMouseLeave = () => {
      mouseX = undefined;
      mouseY = undefined;
    };

    parent.addEventListener('mousemove', handleMouseMove, { passive: true });
    parent.addEventListener('mouseleave', handleMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      const wave = shockwaveRef.current;
      shockwaveRef.current = 0; // consume impulse once

      for (let i = 0; i < particles.length; i++) {
        particles[i].update(mouseX, mouseY, wave);
        particles[i].draw();
      }

      animationFrameId = requestAnimationFrame(render);
    };
    render();

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      } else {
        window.removeEventListener('resize', resizeCanvas);
      }
      parent.removeEventListener('mousemove', handleMouseMove);
      parent.removeEventListener('mouseleave', handleMouseLeave);
      cancelAnimationFrame(animationFrameId);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-10 w-full h-full"
    />
  );
}
