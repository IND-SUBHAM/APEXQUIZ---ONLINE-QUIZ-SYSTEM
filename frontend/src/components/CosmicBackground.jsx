import React, { useEffect, useRef } from "react";
import bgImage from "../assets/cosmic_login_bg.jpg";

export default function CosmicBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener("resize", handleResize);

    // Glowing stardust and wave particles
    let particles = [];
    const PARTICLE_COUNT = 85;

    function initParticles() {
      particles = [];
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        // Place particles along wave path and across space
        const t = Math.random();
        const waveX = t * width;
        const waveY =
          height * 0.72 -
          Math.sin(t * Math.PI) * (height * 0.35) +
          (Math.random() - 0.5) * 80;

        particles.push({
          x: Math.random() > 0.4 ? waveX : Math.random() * width,
          y: Math.random() > 0.4 ? waveY : Math.random() * height,
          radius: Math.random() * 1.8 + 0.4,
          speed: Math.random() * 0.6 + 0.2,
          angle: Math.random() * Math.PI * 2,
          alpha: Math.random() * 0.7 + 0.2,
          phase: Math.random() * Math.PI * 2,
          color:
            Math.random() > 0.35
              ? "rgba(125, 211, 252, "
              : Math.random() > 0.5
              ? "rgba(196, 181, 253, "
              : "rgba(255, 255, 255, ",
        });
      }
    }
    initParticles();

    let time = 0;

    const render = () => {
      time += 0.016;

      ctx.clearRect(0, 0, width, height);

      // 1. Animated wave energy shimmer pulses (fixed position, no mouse movement)
      const flareX = width * 0.62;
      const flareY = height * 0.24;
      const flarePulse = 1 + Math.sin(time * 2) * 0.18;

      const flare = ctx.createRadialGradient(
        flareX,
        flareY,
        2,
        flareX,
        flareY,
        140 * flarePulse
      );
      flare.addColorStop(0, "rgba(224, 242, 254, 0.45)");
      flare.addColorStop(0.3, "rgba(56, 189, 248, 0.22)");
      flare.addColorStop(0.7, "rgba(37, 99, 235, 0.08)");
      flare.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = flare;
      ctx.fillRect(0, 0, width, height);

      // 2. Animated light ribbon ripple along wave crest
      ctx.save();
      ctx.beginPath();
      const waveAlpha = 0.15 + Math.sin(time * 1.5) * 0.06;
      ctx.strokeStyle = `rgba(56, 189, 248, ${waveAlpha})`;
      ctx.lineWidth = 1.6;

      const points = 30;
      for (let i = 0; i <= points; i++) {
        const t = i / points;
        const x = t * width * 1.1 - width * 0.05;
        const y =
          height * 0.74 -
          Math.sin(t * Math.PI) * (height * 0.36) +
          Math.sin(t * 8 + time * 2) * 14;

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      // 3. Floating stardust particles (smooth autonomous floating, zero mouse tracking)
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.angle += 0.01;
        p.x += Math.cos(p.angle) * p.speed * 0.4;
        p.y += Math.sin(p.angle) * p.speed * 0.4 - 0.15;

        // Wrap around smoothly
        if (p.y < 0) p.y = height;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        const currentAlpha = p.alpha + Math.sin(time * 2.5 + p.phase) * 0.25;
        ctx.fillStyle = `${p.color}${Math.max(0.05, Math.min(1, currentAlpha))})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Extra glow on larger particles
        if (p.radius > 1.4) {
          ctx.fillStyle = "rgba(56, 189, 248, 0.18)";
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius * 3.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="cosmic-bg-container" aria-hidden="true">
      {/* Pristine high-resolution background art fixed in place */}
      <div
        className="cosmic-wallpaper"
        style={{ backgroundImage: `url(${bgImage})` }}
      />

      {/* Interactive 60fps shimmer, particle net, and wave ripple overlay */}
      <canvas ref={canvasRef} className="cosmic-canvas" />

      {/* Top right floating puffy star micro-bob */}
      <div className="floating-accent star-glow-pulse" />
    </div>
  );
}
