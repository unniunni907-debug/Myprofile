import React, { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { 
  Camera, 
  Layers, 
  Video, 
  Smartphone, 
  Sparkles, 
  Eye, 
  Focus,
  Maximize2,
  Shield,
  Zap,
  Sliders
} from 'lucide-react';
import { Profile } from '../types';

interface HeroAvatarPortalProps {
  profile: Profile;
  onExploreGallery?: () => void;
}

export const HeroAvatarPortal: React.FC<HeroAvatarPortalProps> = ({
  profile,
  onExploreGallery,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [activeEffect, setActiveEffect] = useState<'hologram' | 'lens' | 'cosmic'>('hologram');

  // Mouse tilt physics using Motion springs
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 200 };
  const rotateX = useSpring(useTransform(mouseY, [-0.5, 0.5], [18, -18]), springConfig);
  const rotateY = useSpring(useTransform(mouseX, [-0.5, 0.5], [-18, 18]), springConfig);
  const shineX = useTransform(mouseX, [-0.5, 0.5], [0, 100]);
  const shineY = useTransform(mouseY, [-0.5, 0.5], [0, 100]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const creativeBadges = [
    { label: 'Photoshop & Design', icon: Layers, color: 'from-blue-500 to-indigo-600', position: '-top-4 -left-4 sm:-top-6 sm:-left-8', delay: 0.8 },
    { label: 'Sony Full-Frame Pro', icon: Camera, color: 'from-amber-500 to-orange-600', position: '-top-2 -right-4 sm:top-6 sm:-right-10', delay: 1.0 },
    { label: 'Cinematic 4K Video', icon: Video, color: 'from-rose-500 to-red-600', position: 'bottom-8 -left-6 sm:bottom-12 sm:-left-12', delay: 1.2 },
    { label: 'No-Code Apps & UI', icon: Smartphone, color: 'from-emerald-500 to-teal-600', position: '-bottom-4 -right-4 sm:-bottom-6 sm:-right-8', delay: 1.4 },
  ];

  return (
    <div className="relative flex items-center justify-center perspective-1000 select-none py-6">
      
      {/* Background Animated Atmosphere Orbs */}
      <div className="absolute -inset-12 sm:-inset-20 flex items-center justify-center pointer-events-none -z-10">
        
        {/* Pulsing Galactic Nebula Glow */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.35, 0.65, 0.35],
            rotate: [0, 180, 360],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: 'linear',
          }}
          className="absolute w-[380px] h-[380px] sm:w-[500px] sm:h-[500px] rounded-full bg-gradient-to-tr from-amber-500/20 via-[#4A148C]/30 to-blue-600/25 blur-[100px]"
        />

        {/* 3D Orbit Ring 1 (Gold Solar Track) */}
        <motion.div
          initial={{ scale: 0, opacity: 0, rotate: -45 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="absolute w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] md:w-[510px] md:h-[510px] rounded-full border border-dashed border-amber-400/25 animate-spin-slow flex items-center justify-center"
        >
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-400 shadow-[0_0_16px_#fbbf24] flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-950" />
          </div>
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-amber-200 shadow-[0_0_10px_#fde047]" />
        </motion.div>

        {/* 3D Orbit Ring 2 (Indigo Electric Counter Track) */}
        <motion.div
          initial={{ scale: 0, opacity: 0, rotate: 45 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{ duration: 1.4, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="absolute w-[310px] h-[310px] sm:w-[400px] sm:h-[400px] md:w-[440px] md:h-[440px] rounded-full border border-dotted border-indigo-400/35 animate-spin-reverse-slow flex items-center justify-center"
        >
          <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-cyan-400 shadow-[0_0_14px_#22d3ee] flex items-center justify-center">
            <span className="w-1 h-1 rounded-full bg-slate-950" />
          </div>
          <div className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-indigo-300 shadow-[0_0_10px_#818cf8]" />
        </motion.div>

        {/* Aperture Focus Crosshairs HUD */}
        <div className="absolute w-[320px] h-[400px] sm:w-[380px] sm:h-[470px] md:w-[430px] md:h-[530px] pointer-events-none opacity-50">
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-400/80 rounded-tl-xl animate-pulse" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-400/80 rounded-tr-xl animate-pulse" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-400/80 rounded-bl-xl animate-pulse" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-400/80 rounded-br-xl animate-pulse" />
          
          {/* Top HUD Telemetry */}
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-[10px] font-mono text-amber-300/90 flex items-center gap-2">
            <Focus className="w-3 h-3 text-amber-400 animate-spin-slow" />
            <span>AI APERTURE • 50mm f/1.2 • AF-ON</span>
          </div>
        </div>

      </div>

      {/* Main 3D Card with Interactive Tilt Physics */}
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        initial={{ opacity: 0, scale: 0.75, y: 50, rotateX: 25 }}
        animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-[280px] h-[350px] sm:w-[340px] sm:h-[430px] md:w-[380px] md:h-[470px] cursor-pointer group"
      >
        
        {/* Ambient Outer Glow Layer */}
        <div className="absolute -inset-2 rounded-[32px] bg-gradient-to-tr from-amber-500/30 via-purple-600/30 to-blue-600/30 blur-xl opacity-70 group-hover:opacity-100 transition-opacity duration-700" />
        
        {/* Card Outer Bezel */}
        <div className="relative w-full h-full rounded-[28px] p-[2px] bg-gradient-to-b from-amber-400/40 via-white/20 to-indigo-500/30 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)] backdrop-blur-3xl overflow-hidden">
          
          {/* Inner Content Frame */}
          <div className="relative w-full h-full rounded-[26px] overflow-hidden bg-[#0c0e17]">
            
            {/* The Main Hero Profile Photograph */}
            <motion.img
              src={profile.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80'}
              alt={profile.name}
              draggable={false}
              className="w-full h-full object-cover object-center filter contrast-105 group-hover:scale-108 transition-transform duration-700 pointer-events-none select-none"
              referrerPolicy="no-referrer"
            />

            {/* Anti-Theft Mask Overlay */}
            <div className="absolute inset-0 select-none pointer-events-none" />

            {/* Dynamic Light Sweep Shimmer Animation on Load */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none animate-light-sweep" />

            {/* Holographic Gloss Reflection that shifts with 3D Mouse Tilt */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-amber-300/10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              style={{
                backgroundPosition: `${shineX}% ${shineY}%`,
              }}
            />

            {/* Dark Cinematic Vignette */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#07080c] via-transparent to-[#07080c]/30 opacity-80 pointer-events-none" />

            {/* Top Right Live Lens Status */}
            <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xl border border-white/15 text-[10px] font-mono text-amber-300 shadow-lg">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span>LIVE APERTURE</span>
            </div>

            {/* Top Left Creative Role */}
            <div className="absolute top-4 left-4 z-10 px-2.5 py-1 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/15 text-[10px] font-mono text-slate-200 shadow-lg">
              <span>UNNI BINDULAL</span>
            </div>

            {/* Interactive Bottom HUD Badge */}
            <div className="absolute bottom-4 left-4 right-4 p-3.5 rounded-2xl bg-[#0a0d16]/85 backdrop-blur-2xl border border-white/15 shadow-2xl flex items-center justify-between z-10 group-hover:border-amber-400/40 transition-colors">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-md">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white font-display flex items-center gap-1.5">
                    <span>Creative Director</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  </div>
                  <div className="text-[10px] font-mono text-amber-300/80">
                    Bahrain • Digital Creator
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="px-2 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300">
                  RAW 4K
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* 3D Floating Creative Badges that Orbit around the Frame */}
        {creativeBadges.map((badge, idx) => {
          const Icon = badge.icon;
          return (
            <motion.div
              key={badge.label}
              initial={{ opacity: 0, scale: 0, y: 20 }}
              animate={{ 
                opacity: 1, 
                scale: 1, 
                y: [0, idx % 2 === 0 ? -10 : 10, 0],
              }}
              transition={{
                opacity: { duration: 0.6, delay: badge.delay },
                scale: { duration: 0.6, delay: badge.delay },
                y: {
                  duration: 4 + idx * 0.8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
              }}
              whileHover={{
                scale: 1.12,
                z: 40,
                transition: { duration: 0.2 },
              }}
              className={`absolute z-20 ${badge.position} flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl bg-[#0e1222]/90 backdrop-blur-2xl border border-white/20 shadow-2xl hover:border-amber-400/50 hover:bg-[#141a30] transition-all`}
              style={{
                transform: 'translateZ(30px)',
              }}
            >
              <div className={`w-7 h-7 rounded-xl bg-gradient-to-tr ${badge.color} flex items-center justify-center text-white shadow-lg`}>
                <Icon className="w-3.5 h-3.5" />
              </div>
              <span className="text-[11px] font-semibold text-white tracking-tight whitespace-nowrap">
                {badge.label}
              </span>
            </motion.div>
          );
        })}

      </motion.div>
    </div>
  );
};
