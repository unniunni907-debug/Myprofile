import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';

interface CustomCursorProps {
  cursorText?: string;
  cursorVariant?: 'default' | 'hover' | 'view' | 'drag';
}

export const CustomCursor: React.FC<CustomCursorProps> = () => {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [cursorVariant, setCursorVariant] = useState<'default' | 'hover' | 'view'>('default');
  const [cursorText, setCursorText] = useState('');
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    // Check if touch device / mobile
    const checkMobile = () => {
      const isTouch = window.matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
      setIsMobile(isTouch || window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);

    const onMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY });

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const interactive = target.closest('a, button, [role="button"], input, textarea, select');
      const projectCard = target.closest('[data-cursor="view"]');
      const photoItem = target.closest('[data-cursor="photo"]');

      if (projectCard) {
        setCursorVariant('view');
        setCursorText('VIEW');
      } else if (photoItem) {
        setCursorVariant('view');
        setCursorText('ZOOM');
      } else if (interactive) {
        setCursorVariant('hover');
        setCursorText('');
      } else {
        setCursorVariant('default');
        setCursorText('');
      }
    };

    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', checkMobile);
    };
  }, []);

  if (isMobile) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {/* Small center dot */}
      <motion.div
        className="fixed top-0 left-0 w-2 h-2 bg-amber-400 rounded-full"
        animate={{
          x: mousePosition.x - 4,
          y: mousePosition.y - 4,
          opacity: cursorVariant === 'view' ? 0 : 1,
        }}
        transition={{ type: 'spring', damping: 30, stiffness: 400, mass: 0.1 }}
      />

      {/* Larger animated outer ring */}
      <motion.div
        className="fixed top-0 left-0 flex items-center justify-center rounded-full border border-amber-400/60 backdrop-blur-[2px]"
        animate={{
          x: mousePosition.x - (cursorVariant === 'view' ? 36 : cursorVariant === 'hover' ? 24 : 16),
          y: mousePosition.y - (cursorVariant === 'view' ? 36 : cursorVariant === 'hover' ? 24 : 16),
          width: cursorVariant === 'view' ? 72 : cursorVariant === 'hover' ? 48 : 32,
          height: cursorVariant === 'view' ? 72 : cursorVariant === 'hover' ? 48 : 32,
          backgroundColor: cursorVariant === 'view' ? 'rgba(245, 158, 11, 0.9)' : cursorVariant === 'hover' ? 'rgba(245, 158, 11, 0.15)' : 'rgba(245, 158, 11, 0.05)',
          borderColor: cursorVariant === 'view' ? '#f59e0b' : 'rgba(245, 158, 11, 0.4)',
        }}
        transition={{ type: 'spring', damping: 25, stiffness: 250, mass: 0.2 }}
      >
        {cursorVariant === 'view' && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-[10px] font-bold tracking-widest text-slate-950 uppercase"
          >
            {cursorText}
          </motion.span>
        )}
      </motion.div>
    </div>
  );
};
