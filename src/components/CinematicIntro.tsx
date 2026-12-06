import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, SkipForward } from 'lucide-react';

interface CinematicIntroProps {
  onComplete: () => void;
  profileImage?: string;
  name?: string;
}

const titles = [
  'GRAPHIC DESIGNER',
  'PHOTOGRAPHER',
  'PHOTO EDITOR',
  'VIDEO EDITOR',
  'APP BUILDER',
];

export const CinematicIntro: React.FC<CinematicIntroProps> = ({
  onComplete,
  profileImage = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  name = 'Unni Bindulal',
}) => {
  const [step, setStep] = useState<number>(0);
  const [activeTitleIndex, setActiveTitleIndex] = useState<number>(0);

  useEffect(() => {
    // Step 0: Loading circle (0 - 600ms)
    const t0 = setTimeout(() => setStep(1), 600);

    // Step 1: Reveal "UNNI BINDULAL" (600ms - 1500ms)
    const t1 = setTimeout(() => setStep(2), 1500);

    // Step 2: Cycle through profession titles (1500ms - 3200ms)
    const titleInterval = setInterval(() => {
      setActiveTitleIndex((prev) => {
        if (prev < titles.length - 1) return prev + 1;
        return prev;
      });
    }, 380);

    // Step 3: Reveal profile photo mask (3200ms)
    const t2 = setTimeout(() => {
      clearInterval(titleInterval);
      setStep(3);
    }, 3400);

    // Step 4: Final transition out (4200ms)
    const t3 = setTimeout(() => {
      setStep(4);
      setTimeout(onComplete, 700);
    }, 4500);

    return () => {
      clearTimeout(t0);
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearInterval(titleInterval);
    };
  }, [onComplete]);

  const handleSkip = () => {
    localStorage.setItem('unni_intro_seen', 'true');
    onComplete();
  };

  return (
    <AnimatePresence>
      {step < 4 && (
        <motion.div
          key="cinematic-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.04 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#07080c] text-white select-none overflow-hidden"
        >
          {/* Subtle ambient light rays */}
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-b from-amber-500/10 via-amber-600/5 to-transparent rounded-full blur-3xl pointer-events-none" />
          <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

          {/* Skip Button */}
          <button
            onClick={handleSkip}
            className="absolute top-6 right-6 z-50 flex items-center gap-2 px-4 py-2 text-xs font-mono tracking-wider uppercase text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all backdrop-blur-md"
          >
            <span>Skip Intro</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>

          <div className="relative z-10 flex flex-col items-center max-w-2xl text-center px-6">
            {/* Step 0: Minimal loader */}
            {step === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="flex flex-col items-center gap-4"
              >
                <div className="relative w-12 h-12 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-amber-500/20 border-t-amber-400 animate-spin" />
                  <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                </div>
                <p className="text-xs font-mono uppercase tracking-[0.3em] text-slate-400">
                  Initializing Portfolio
                </p>
              </motion.div>
            )}

            {/* Step 1 & 2: Reveal Name */}
            {step >= 1 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center"
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="h-[1px] w-8 bg-amber-400/60" />
                  <span className="text-[11px] font-mono tracking-[0.25em] text-amber-400 uppercase">
                    Bahrain • Creative Studio
                  </span>
                  <span className="h-[1px] w-8 bg-amber-400/60" />
                </div>

                <div className="perspective-1000 my-2">
                  <div className="text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight font-display text-3d-gold flex items-center justify-center gap-x-3">
                    {(name || 'Unni Bindulal').split('').map((char, i) => (
                      <motion.span
                        key={i}
                        initial={{ opacity: 0, y: 30, rotateX: -90, scale: 0.3 }}
                        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
                        transition={{
                          duration: 0.5,
                          delay: 0.1 + i * 0.05,
                          ease: [0.16, 1, 0.3, 1],
                        }}
                        className={`inline-block ${char === ' ' ? 'w-4' : ''}`}
                      >
                        {char}
                      </motion.span>
                    ))}
                  </div>
                </div>

                {/* Step 2: Cycling Titles */}
                <div className="h-10 mt-4 flex items-center justify-center overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeTitleIndex}
                      initial={{ y: 20, opacity: 0, filter: 'blur(4px)' }}
                      animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
                      exit={{ y: -20, opacity: 0, filter: 'blur(4px)' }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                      className="flex items-center gap-3 px-4 py-1.5 rounded-full bg-amber-400/10 border border-amber-400/25 backdrop-blur-sm"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-ping" />
                      <span className="text-xs md:text-sm font-mono font-medium tracking-[0.2em] text-amber-300">
                        {titles[activeTitleIndex]}
                      </span>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>
            )}

            {/* Step 3: Profile Mask Reveal with 3D Holographic Aperture */}
            {step >= 3 && (
              <motion.div
                initial={{ scale: 0.4, opacity: 0, rotate: -30, filter: 'blur(12px)' }}
                animate={{ scale: 1, opacity: 1, rotate: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                className="mt-8 relative flex flex-col items-center"
              >
                {/* 3D Orbiting Glow Rings */}
                <div className="absolute -inset-6 rounded-full border border-dashed border-amber-400/40 animate-spin-slow pointer-events-none" />
                <div className="absolute -inset-10 rounded-full border border-dotted border-cyan-400/30 animate-spin-reverse-slow pointer-events-none" />
                <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-amber-500/40 via-purple-600/40 to-blue-500/40 blur-xl animate-pulse" />

                <div className="relative w-32 h-32 md:w-36 md:h-36 rounded-full p-[3px] bg-gradient-to-tr from-amber-400 via-amber-200 to-indigo-500 shadow-[0_0_40px_rgba(245,158,11,0.5)]">
                  <div className="w-full h-full rounded-full overflow-hidden bg-black relative">
                    <img
                      src={profileImage}
                      alt={name}
                      className="w-full h-full object-cover filter contrast-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent animate-light-sweep pointer-events-none" />
                  </div>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="mt-4 px-3 py-1 rounded-full bg-black/60 border border-white/10 backdrop-blur-md text-[11px] font-mono text-amber-300 tracking-widest uppercase flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span>ENTERING DIGITAL CANVAS</span>
                </motion.div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
