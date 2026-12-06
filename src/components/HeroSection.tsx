import React from 'react';
import { motion } from 'motion/react';
import { 
  Camera, 
  Sparkles, 
  ArrowDown, 
  Send,
  Eye
} from 'lucide-react';
import { Profile } from '../types';
import { ThreeDNameReveal } from './ThreeDNameReveal';
import { HeroAvatarPortal } from './HeroAvatarPortal';

interface HeroSectionProps {
  profile: Profile;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ profile }) => {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="relative min-h-[92vh] flex items-center justify-center pt-28 pb-16 overflow-hidden">
      {/* Background Lighting Gradients - Frosted Glass Theme Ambient Orbs */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] md:w-[800px] md:h-[800px] bg-[#1A237E]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 right-4 w-[450px] h-[450px] bg-[#4A148C]/20 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          
          {/* Left Text Content with 3D Letter-by-Letter Writing Animation */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            {/* Main Headline with 3D Letter-by-Letter Animated Reveal */}
            <div className="relative mb-5 w-full">
              {/* Dynamic Aura Glow behind the name */}
              <motion.div
                animate={{
                  scale: [1, 1.15, 1],
                  opacity: [0.35, 0.6, 0.35],
                  rotate: [0, 5, -5, 0],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="absolute -inset-x-6 -inset-y-4 bg-gradient-to-r from-amber-500/20 via-[#4A148C]/25 to-blue-600/20 rounded-3xl blur-2xl -z-10 pointer-events-none"
              />

              {/* Floating Sparkle/Light Particle Accents */}
              <motion.div
                animate={{
                  y: [0, -10, 0],
                  opacity: [0.4, 0.9, 0.4],
                  scale: [0.9, 1.1, 0.9],
                }}
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute -top-6 left-1/4 -z-10 pointer-events-none text-amber-400/60"
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>

              {/* Subtle animated orbital ring behind name */}
              <div className="absolute -left-8 -top-8 w-32 h-32 rounded-full border border-amber-500/15 animate-spin-slow pointer-events-none -z-10 opacity-60" />

              <h1 className="relative text-4xl sm:text-5xl md:text-6xl xl:text-7xl font-black tracking-tight text-white leading-[1.15] font-display">
                <span className="block text-slate-300 text-3xl sm:text-4xl md:text-5xl font-extrabold mb-1">
                  Hi, I&apos;m
                </span>
                {/* 3D Letter-by-Letter Typing Effect Component */}
                <ThreeDNameReveal
                  name={profile.name || 'Unni Bindulal'}
                  delay={0.3}
                  className="text-4xl sm:text-6xl md:text-7xl xl:text-8xl"
                />
              </h1>
            </div>

            {/* Subtitle with Creative Titles */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.1 }}
              className="mb-6"
            >
              <div className="text-sm sm:text-base md:text-lg font-mono text-amber-300 font-medium tracking-wide flex flex-wrap items-center justify-center lg:justify-start gap-x-2 gap-y-1">
                <span className="hover:text-amber-200 transition-colors">Graphic Designer</span>
                <span className="text-amber-500/50">•</span>
                <span className="hover:text-amber-200 transition-colors">Photographer</span>
                <span className="text-amber-500/50">•</span>
                <span className="hover:text-amber-200 transition-colors">Photo Editor</span>
                <span className="text-amber-500/50">•</span>
                <span className="hover:text-amber-200 transition-colors">Video Editor</span>
                <span className="text-amber-500/50">•</span>
                <span className="text-amber-200 font-bold">App Builder</span>
              </div>
            </motion.div>

            {/* Supporting Bio Text */}
            <motion.p 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.25 }}
              className="text-base sm:text-lg text-slate-300 max-w-xl font-normal leading-relaxed mb-8"
            >
              {profile.bio || 'I create visual experiences through design, photography, editing and digital products in the Kingdom of Bahrain.'}
            </motion.p>

            {/* Call To Action Buttons */}
            <motion.div 
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 1.4 }}
              className="flex flex-wrap items-center justify-center lg:justify-start gap-4 w-full sm:w-auto"
            >
              <button
                onClick={() => scrollTo('portfolio')}
                className="group relative px-8 py-3.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 text-slate-950 font-bold text-sm tracking-wide shadow-xl shadow-amber-500/25 hover:shadow-amber-500/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2.5"
              >
                <Eye className="w-4 h-4 text-slate-950 group-hover:scale-110 transition-transform" />
                <span>View My Work</span>
              </button>

              <button
                onClick={() => scrollTo('contact')}
                className="px-7 py-3.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-slate-200 hover:text-white font-medium text-sm border border-white/15 hover:border-white/30 backdrop-blur-xl shadow-lg transition-all flex items-center gap-2"
              >
                <Send className="w-4 h-4 text-amber-400" />
                <span>Contact Me</span>
              </button>

              <button
                onClick={() => scrollTo('photography')}
                className="px-5 py-3.5 rounded-full bg-white/[0.03] hover:bg-white/[0.08] text-slate-300 hover:text-amber-300 text-xs font-mono tracking-wider border border-white/10 backdrop-blur-md transition-all flex items-center gap-2"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Explore Gallery</span>
              </button>
            </motion.div>

            {/* Micro Highlights */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.6 }}
              className="grid grid-cols-3 gap-6 pt-10 mt-8 border-t border-white/10 w-full max-w-lg"
            >
              <div className="text-center lg:text-left">
                <div className="text-2xl sm:text-3xl font-extrabold font-display text-white">
                  {profile.photographyYears || 7}+
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mt-0.5">
                  Years Photography
                </div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl sm:text-3xl font-extrabold font-display text-amber-300">
                  {profile.completedProjects || 100}+
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mt-0.5">
                  Creative Projects
                </div>
              </div>
              <div className="text-center lg:text-left">
                <div className="text-2xl sm:text-3xl font-extrabold font-display text-emerald-400">
                  100%
                </div>
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-400 mt-0.5">
                  Quality Focus
                </div>
              </div>
            </motion.div>

          </motion.div>

          {/* Right Profile 3D Holographic Aperture Portal with Dynamic Entrance & Mouse Tilt */}
          <div className="lg:col-span-5 flex items-center justify-center relative">
            <HeroAvatarPortal
              profile={profile}
              onExploreGallery={() => scrollTo('photography')}
            />
          </div>

        </div>
      </div>

      {/* Scroll Down Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
        <button
          onClick={() => scrollTo('about')}
          className="p-2 rounded-full bg-white/5 border border-white/10 hover:border-amber-400/50 transition-colors animate-bounce"
          aria-label="Scroll down to About section"
        >
          <ArrowDown className="w-4 h-4 text-amber-300" />
        </button>
      </div>
    </section>
  );
};
