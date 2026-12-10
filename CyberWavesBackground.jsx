import React from "react";
import bgImage from "../assets/cosmic_login_bg.jpg";

export default function CyberWavesBackground() {
  return (
    <div className="cyber-bg-container" aria-hidden="true">
      {/* High-resolution authentic cosmic blue wallpaper layer */}
      <div
        className="cyber-wallpaper-layer"
        style={{ backgroundImage: `url(${bgImage})` }}
      />

      {/* Deep space radial gradients */}
      <div className="cyber-radial-glow top-center" />
      <div className="cyber-radial-glow bottom-left" />
      <div className="cyber-radial-glow bottom-right" />

      {/* Cyber Wave Ribbons SVG */}
      <svg
        className="cyber-waves-svg"
        viewBox="0 0 1920 1080"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="cyanMeshGrad" x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
            <stop offset="30%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="60%" stopColor="#2563eb" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#1e3a8a" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="blueRibbonGrad" x1="0%" y1="100%" x2="60%" y2="20%">
            <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0.6" />
            <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.75" />
            <stop offset="70%" stopColor="#60a5fa" stopOpacity="0.3" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="rightRibbonGrad" x1="100%" y1="100%" x2="50%" y2="70%">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.5" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#0ea5e9" stopOpacity="0" />
          </linearGradient>

          <filter id="neonGlowBlue" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <filter id="neonGlowIntense" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="16" result="blur1" />
            <feGaussianBlur stdDeviation="6" result="blur2" />
            <feMerge>
              <feMergeNode in="blur1" />
              <feMergeNode in="blur2" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Top Wave Mesh Curves */}
        <g opacity="0.7" filter="url(#neonGlowBlue)">
          <path
            d="M 280,-40 C 600,80 920,40 1250,-10 C 1450,-40 1680,20 1850,-30"
            stroke="url(#cyanMeshGrad)"
            strokeWidth="1.8"
            fill="none"
          />
          <path
            d="M 320,-20 C 640,105 960,65 1280,10 C 1490,-25 1720,40 1880,-10"
            stroke="url(#cyanMeshGrad)"
            strokeWidth="1.6"
            fill="none"
          />
          <path
            d="M 360,0 C 680,130 1000,90 1310,30 C 1530,-10 1760,60 1910,10"
            stroke="url(#cyanMeshGrad)"
            strokeWidth="1.5"
            fill="none"
          />
        </g>

        {/* Bottom Left Sweeping Ribbon */}
        <g filter="url(#neonGlowIntense)" opacity="0.85">
          <path
            d="M -60,980 C 10,780 120,620 250,560 C 380,500 480,560 560,650 C 640,740 760,820 920,780"
            stroke="url(#blueRibbonGrad)"
            strokeWidth="3"
            fill="none"
          />
          <path
            d="M -80,1020 C 0,810 100,650 230,590 C 360,530 460,590 540,680 C 620,770 740,850 900,810"
            stroke="url(#blueRibbonGrad)"
            strokeWidth="2"
            strokeOpacity="0.7"
            fill="none"
          />
        </g>

        {/* Bottom Right Wave */}
        <g filter="url(#neonGlowBlue)" opacity="0.6">
          <path
            d="M 1300,1100 C 1450,980 1600,900 1780,940 C 1880,960 1960,1020 2020,1080"
            stroke="url(#rightRibbonGrad)"
            strokeWidth="2.5"
            fill="none"
          />
        </g>
      </svg>
    </div>
  );
}
