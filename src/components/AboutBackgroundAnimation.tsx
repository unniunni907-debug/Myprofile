import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  color: string;
  alpha: number;
  pulseSpeed: number;
  glowRadius: number;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  color: string;
  active: boolean;
}

export const AboutBackgroundAnimation: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const mousePosRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 900);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 650);

    const handleResize = () => {
      if (!canvas || !canvas.parentElement) return;
      width = canvas.width = canvas.parentElement.clientWidth;
      height = canvas.height = canvas.parentElement.clientHeight;
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      mousePosRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const handleMouseLeave = () => {
      mousePosRef.current.active = false;
    };

    window.addEventListener('resize', handleResize);
    const parent = canvas.parentElement;
    if (parent) {
      parent.addEventListener('mousemove', handleMouseMove);
      parent.addEventListener('mouseleave', handleMouseLeave);
    }

    // High-impact vibrant palette: Radiant Gold, Electric Purple, Neon Cyan, Hot Pink, Royal Blue
    const colors = [
      'rgba(245, 158, 11, ',  // Molten Gold
      'rgba(168, 85, 247, ',  // Neon Violet
      'rgba(6, 182, 212, ',   // Cyber Cyan
      'rgba(236, 72, 153, ',  // Hot Magenta
      'rgba(99, 102, 241, ',  // Royal Indigo
      'rgba(251, 191, 36, ',  // Sunbeam Yellow
    ];

    // Floating luminous particles
    const particleCount = Math.min(55, Math.floor((width * height) / 13000));
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2.8 + 1.2,
        speedX: (Math.random() - 0.5) * 0.6,
        speedY: (Math.random() - 0.5) * 0.6 - 0.15,
        color: colors[Math.floor(Math.random() * colors.length)],
        alpha: Math.random() * 0.6 + 0.3,
        pulseSpeed: Math.random() * 0.03 + 0.015,
        glowRadius: Math.random() * 12 + 6,
      });
    }

    // Shooting stars / Laser streaks
    const shootingStars: ShootingStar[] = [];
    const spawnShootingStar = () => {
      if (shootingStars.length < 3 && Math.random() < 0.02) {
        shootingStars.push({
          x: Math.random() * width * 0.8,
          y: Math.random() * (height * 0.4),
          length: Math.random() * 100 + 70,
          speed: Math.random() * 6 + 7,
          angle: Math.PI / 4 + (Math.random() - 0.5) * 0.25,
          opacity: 1,
          color: Math.random() > 0.5 ? '#f59e0b' : '#06b6d4',
          active: true,
        });
      }
    };

    let time = 0;

    const render = () => {
      time += 0.015;
      ctx.clearRect(0, 0, width, height);

      // --- 1. DEEP VIBRANT COSMIC NEBULA WAVES ---
      // Aura 1: Top-Left Molten Amber / Gold Vortex
      const aura1X = width * 0.2 + Math.sin(time * 0.8) * (width * 0.12);
      const aura1Y = height * 0.3 + Math.cos(time * 0.6) * 50;
      const grad1 = ctx.createRadialGradient(aura1X, aura1Y, 30, aura1X, aura1Y, width * 0.55);
      grad1.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
      grad1.addColorStop(0.35, 'rgba(147, 51, 234, 0.22)');
      grad1.addColorStop(0.7, 'rgba(30, 27, 75, 0.15)');
      grad1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad1;
      ctx.fillRect(0, 0, width, height);

      // Aura 2: Bottom-Right Electric Purple & Cyan Flow
      const aura2X = width * 0.8 + Math.cos(time * 0.7) * (width * 0.1);
      const aura2Y = height * 0.75 + Math.sin(time * 0.9) * 60;
      const grad2 = ctx.createRadialGradient(aura2X, aura2Y, 40, aura2X, aura2Y, width * 0.6);
      grad2.addColorStop(0, 'rgba(6, 182, 212, 0.26)');
      grad2.addColorStop(0.4, 'rgba(168, 85, 247, 0.24)');
      grad2.addColorStop(0.75, 'rgba(236, 72, 153, 0.12)');
      grad2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad2;
      ctx.fillRect(0, 0, width, height);

      // Aura 3: Center Pulsing Plasma Core
      const grad3 = ctx.createRadialGradient(
        width * 0.5 + Math.sin(time * 0.5) * 40,
        height * 0.5 + Math.cos(time * 0.5) * 40,
        10,
        width * 0.5,
        height * 0.5,
        width * 0.4
      );
      grad3.addColorStop(0, 'rgba(251, 191, 36, 0.15)');
      grad3.addColorStop(0.5, 'rgba(99, 102, 241, 0.16)');
      grad3.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad3;
      ctx.fillRect(0, 0, width, height);

      // --- 2. INTERACTIVE MOUSE LIGHT FIELD ---
      if (mousePosRef.current.active) {
        const mouseGrad = ctx.createRadialGradient(
          mousePosRef.current.x,
          mousePosRef.current.y,
          0,
          mousePosRef.current.x,
          mousePosRef.current.y,
          220
        );
        mouseGrad.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
        mouseGrad.addColorStop(0.5, 'rgba(168, 85, 247, 0.18)');
        mouseGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = mouseGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // --- 3. DYNAMIC DIGITAL PERSPECTIVE GRID LINES ---
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.035)';
      ctx.lineWidth = 1;
      const gridSize = 48;
      const gridOffset = (time * 18) % gridSize;

      for (let x = -gridSize; x <= width + gridSize; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x + gridOffset, 0);
        ctx.lineTo(x + gridOffset, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      ctx.restore();

      // --- 4. MULTI-LAYER LUMINOUS SINE WAVES ---
      ctx.save();
      for (let w = 0; w < 4; w++) {
        ctx.beginPath();
        const waveFreq = 0.0025 + w * 0.001;
        const waveSpeed = time * (1.2 + w * 0.4);
        const waveAmp = 35 + w * 12;
        const baseY = height * (0.35 + w * 0.16);

        const waveGrad = ctx.createLinearGradient(0, 0, width, 0);
        if (w === 0) {
          waveGrad.addColorStop(0, 'rgba(245, 158, 11, 0)');
          waveGrad.addColorStop(0.3, 'rgba(245, 158, 11, 0.35)');
          waveGrad.addColorStop(0.7, 'rgba(236, 72, 153, 0.35)');
          waveGrad.addColorStop(1, 'rgba(245, 158, 11, 0)');
          ctx.lineWidth = 2.2;
        } else if (w === 1) {
          waveGrad.addColorStop(0, 'rgba(6, 182, 212, 0)');
          waveGrad.addColorStop(0.4, 'rgba(6, 182, 212, 0.3)');
          waveGrad.addColorStop(0.8, 'rgba(147, 51, 234, 0.3)');
          waveGrad.addColorStop(1, 'rgba(6, 182, 212, 0)');
          ctx.lineWidth = 1.8;
        } else if (w === 2) {
          waveGrad.addColorStop(0, 'rgba(168, 85, 247, 0)');
          waveGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.25)');
          waveGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
          ctx.lineWidth = 1.5;
        } else {
          waveGrad.addColorStop(0, 'rgba(99, 102, 241, 0)');
          waveGrad.addColorStop(0.5, 'rgba(6, 182, 212, 0.2)');
          waveGrad.addColorStop(1, 'rgba(99, 102, 241, 0)');
          ctx.lineWidth = 1.2;
        }

        ctx.strokeStyle = waveGrad;

        for (let x = 0; x <= width; x += 10) {
          const y =
            baseY +
            Math.sin(x * waveFreq + waveSpeed) * waveAmp +
            Math.cos(x * 0.005 + time * 0.8 + w) * 15;

          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      // --- 5. SHOOTING STARS / LASER TRAILS ---
      spawnShootingStar();
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const star = shootingStars[i];
        if (!star.active) continue;

        const endX = star.x + Math.cos(star.angle) * star.length;
        const endY = star.y + Math.sin(star.angle) * star.length;

        const starGrad = ctx.createLinearGradient(star.x, star.y, endX, endY);
        starGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
        starGrad.addColorStop(0.7, `${star.color}`);
        starGrad.addColorStop(1, '#ffffff');

        ctx.save();
        ctx.strokeStyle = starGrad;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(star.x, star.y);
        ctx.lineTo(endX, endY);
        ctx.stroke();

        // Star head sparkle
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = star.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(endX, endY, 2.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        star.x += Math.cos(star.angle) * star.speed;
        star.y += Math.sin(star.angle) * star.speed;
        star.opacity -= 0.02;

        if (star.x > width + 100 || star.y > height + 100 || star.opacity <= 0) {
          shootingStars.splice(i, 1);
        }
      }

      // --- 6. CONSTELLATION MESH NETWORK ---
      ctx.save();
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 125) {
            const lineAlpha = (1 - dist / 125) * 0.22;
            const linkGrad = ctx.createLinearGradient(
              particles[i].x,
              particles[i].y,
              particles[j].x,
              particles[j].y
            );
            linkGrad.addColorStop(0, `${particles[i].color}${lineAlpha})`);
            linkGrad.addColorStop(1, `${particles[j].color}${lineAlpha})`);

            ctx.strokeStyle = linkGrad;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
      ctx.restore();

      // --- 7. LUMINOUS GLOWING PARTICLES WITH PULSE ---
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        // Interactive mouse repel / attract
        if (mousePosRef.current.active) {
          const mdx = p.x - mousePosRef.current.x;
          const mdy = p.y - mousePosRef.current.y;
          const mDist = Math.sqrt(mdx * mdx + mdy * mdy);
          if (mDist < 120 && mDist > 0) {
            p.x += (mdx / mDist) * 1.8;
            p.y += (mdy / mDist) * 1.8;
          }
        }

        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < -15) p.x = width + 15;
        if (p.x > width + 15) p.x = -15;
        if (p.y < -15) p.y = height + 15;
        if (p.y > height + 15) p.y = -15;

        const currentAlpha = p.alpha + Math.sin(time * 3.5 + i) * 0.25;
        const clampedAlpha = Math.max(0.1, Math.min(0.95, currentAlpha));

        // Multi-tier radial aura glow
        const glowRad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.glowRadius);
        glowRad.addColorStop(0, `${p.color}${clampedAlpha})`);
        glowRad.addColorStop(0.5, `${p.color}${clampedAlpha * 0.4})`);
        glowRad.addColorStop(1, `${p.color}0)`);

        ctx.fillStyle = glowRad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.glowRadius, 0, Math.PI * 2);
        ctx.fill();

        // High intensity glowing core
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.7, 0, Math.PI * 2);
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      if (parent) {
        parent.removeEventListener('mousemove', handleMouseMove);
        parent.removeEventListener('mouseleave', handleMouseLeave);
      }
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[2.5rem] -z-10">
      {/* Dynamic Midnight Prism Mesh Base */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#0c0d1c] via-[#16122b] to-[#0a1128] rounded-[2.5rem]" />

      {/* Interactive Render Canvas */}
      <canvas
        ref={canvasRef}
        className="w-full h-full block absolute inset-0 rounded-[2.5rem]"
      />

      {/* Cyber Iridescent Multi-Color Laser Border Beam (Fast-spinning prismatic edge) */}
      <div className="absolute inset-0 rounded-[2.5rem] p-[2px] overflow-hidden pointer-events-none">
        <div
          className="absolute w-[240%] h-[240%] -top-[70%] -left-[70%] rounded-full pointer-events-none opacity-90"
          style={{
            background:
              'conic-gradient(from 0deg at 50% 50%, transparent 0deg, transparent 200deg, rgba(245, 158, 11, 0.9) 240deg, rgba(236, 72, 153, 0.95) 280deg, rgba(168, 85, 247, 0.95) 320deg, rgba(6, 182, 212, 1) 350deg, rgba(251, 191, 36, 1) 360deg)',
            animation: 'spin-slow 7s linear infinite',
          }}
        />
        {/* Inner Card Backdrop with Glass Blur */}
        <div className="w-full h-full rounded-[2.5rem] bg-[#0c0e1b]/80 backdrop-blur-2xl" />
      </div>

      {/* Ambient Sweeping Light Sheen across Card */}
      <div className="absolute -inset-full bg-gradient-to-r from-transparent via-white/[0.04] to-transparent transform -skew-x-12 animate-pulse pointer-events-none" />

      {/* Deep Vignette Mask for High Text Readability */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#08080f]/90 via-transparent to-[#08080f]/50 rounded-[2.5rem] pointer-events-none" />
    </div>
  );
};
