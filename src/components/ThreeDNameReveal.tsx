import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, RotateCcw } from 'lucide-react';

interface ThreeDNameRevealProps {
  name: string;
  className?: string;
  delay?: number;
}

export const ThreeDNameReveal: React.FC<ThreeDNameRevealProps> = ({
  name = 'Unni Bindulal',
  className = '',
  delay = 0.3,
}) => {
  const [animationKey, setAnimationKey] = useState(0);
  const [isTypingComplete, setIsTypingComplete] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Split name into words and letters for precise layout & wrapping
  const words = name.split(' ');

  // Calculate total letters for timing
  const totalLetters = name.replace(/\s+/g, '').length;
  const letterInterval = 0.07;
  const totalTypingDuration = (totalLetters * letterInterval + delay) * 1000;

  useEffect(() => {
    setIsTypingComplete(false);
    const timer = setTimeout(() => {
      setIsTypingComplete(true);
    }, totalTypingDuration + 400);

    return () => clearTimeout(timer);
  }, [name, animationKey, totalTypingDuration]);

  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsTypingComplete(false);
    setAnimationKey((prev) => prev + 1);
  };

  let globalLetterIdx = 0;

  return (
    <div className={`relative inline-block select-none perspective-1000 ${className}`}>
      {/* 3D Depth Lighting Atmosphere */}
      <div className="absolute -inset-x-8 -inset-y-4 bg-gradient-to-r from-amber-500/20 via-amber-300/10 to-indigo-600/20 blur-3xl -z-10 rounded-full opacity-60 pointer-events-none" />

      <div className="flex flex-wrap items-baseline gap-x-3 sm:gap-x-4 md:gap-x-5 preserve-3d">
        {words.map((word, wordIdx) => {
          const wordLetters = word.split('');
          return (
            <span
              key={`${animationKey}-word-${wordIdx}`}
              className="inline-flex items-center preserve-3d"
            >
              {wordLetters.map((char, charIdx) => {
                const currentGlobalIdx = globalLetterIdx++;
                const letterDelay = delay + currentGlobalIdx * letterInterval;

                return (
                  <motion.span
                    key={`${animationKey}-letter-${currentGlobalIdx}`}
                    initial={{
                      opacity: 0,
                      scale: 0.1,
                      y: 40,
                      rotateX: -90,
                      rotateY: 45,
                      filter: 'blur(8px)',
                    }}
                    animate={{
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      rotateX: 0,
                      rotateY: 0,
                      filter: 'blur(0px)',
                    }}
                    transition={{
                      duration: 0.65,
                      delay: letterDelay,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    whileHover={{
                      scale: 1.18,
                      y: -8,
                      rotateY: 15,
                      rotateX: -10,
                      transition: { duration: 0.2 },
                    }}
                    onMouseEnter={() => setHoveredIndex(currentGlobalIdx)}
                    onMouseLeave={() => setHoveredIndex(null)}
                    className={`relative inline-block font-display font-black tracking-tight cursor-pointer transition-colors duration-300 ${
                      hoveredIndex === currentGlobalIdx
                        ? 'text-amber-200 text-3d-glow'
                        : 'text-3d-gold'
                    }`}
                    style={{
                      transformStyle: 'preserve-3d',
                      WebkitTransformStyle: 'preserve-3d',
                    }}
                  >
                    {/* Metallic 3D Letter Body */}
                    <span className="relative z-10 block drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]">
                      {char}
                    </span>

                    {/* Subtle 3D Depth Extrusion Shadow Layer */}
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 z-0 text-amber-800/80 pointer-events-none select-none"
                      style={{
                        transform: 'translateZ(-12px) translateY(3px)',
                      }}
                    >
                      {char}
                    </span>

                    {/* Interactive Hover Sparkle Particle */}
                    {hoveredIndex === currentGlobalIdx && (
                      <motion.span
                        initial={{ opacity: 0, scale: 0, y: 0 }}
                        animate={{ opacity: 1, scale: 1, y: -16 }}
                        exit={{ opacity: 0 }}
                        className="absolute -top-3 left-1/2 -translate-x-1/2 pointer-events-none text-amber-300"
                      >
                        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                      </motion.span>
                    )}
                  </motion.span>
                );
              })}
            </span>
          );
        })}

        {/* 3D Glowing Typewriter Pen / Stylus Cursor while writing */}
        {!isTypingComplete && (
          <motion.span
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{
              opacity: [0, 1, 1, 0],
              scaleY: [0.6, 1.1, 1, 0.6],
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="inline-block w-1 sm:w-1.5 h-8 sm:h-12 md:h-16 lg:h-20 bg-gradient-to-b from-amber-200 via-amber-400 to-amber-600 rounded-full shadow-[0_0_18px_#fbbf24] ml-1 self-center align-middle"
          />
        )}
      </div>

      {/* Floating 3D Sparkle Gleam after typing finishes */}
      {isTypingComplete && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="absolute -top-3 -right-6 sm:-right-8 flex items-center gap-1.5 pointer-events-auto"
        >
          <motion.span
            animate={{
              rotate: [0, 15, -15, 0],
              scale: [1, 1.15, 1],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="text-amber-300 filter drop-shadow-[0_0_8px_#fde047]"
          >
            <Sparkles className="w-4 h-4 sm:w-5 sm:h-5" />
          </motion.span>

          {/* Replay 3D Typing Button */}
          <button
            onClick={handleReplay}
            title="Replay 3D Name Animation"
            className="opacity-40 hover:opacity-100 p-1 rounded-full bg-white/5 hover:bg-white/15 text-amber-300 transition-all text-[10px] font-mono flex items-center gap-1 backdrop-blur-md border border-white/10"
          >
            <RotateCcw className="w-2.5 h-2.5" />
          </button>
        </motion.div>
      )}
    </div>
  );
};
