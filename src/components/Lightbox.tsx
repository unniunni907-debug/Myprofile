import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Camera, 
  Tag, 
  Maximize2, 
  Minimize2,
  Sliders,
  Calendar,
  Share2,
  ExternalLink,
  Shield,
  ShoppingBag,
  Lock
} from 'lucide-react';
import { GalleryItem, SiteSettings } from '../types';

interface LightboxProps {
  item: GalleryItem | null;
  items: GalleryItem[];
  settings?: SiteSettings;
  onClose: () => void;
  onSelect: (item: GalleryItem) => void;
}

export const Lightbox: React.FC<LightboxProps> = ({ item, items, settings, onClose, onSelect }) => {
  const [isZoomed, setIsZoomed] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!item) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      // Block Ctrl+S / Cmd+S save hotkeys
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [item, items]);

  if (!item) return null;

  const currentIndex = items.findIndex(i => i.id === item.id);

  const handleNext = () => {
    const nextIdx = (currentIndex + 1) % items.length;
    onSelect(items[nextIdx]);
    setIsZoomed(false);
  };

  const handlePrev = () => {
    const prevIdx = (currentIndex - 1 + items.length) % items.length;
    onSelect(items[prevIdx]);
    setIsZoomed(false);
  };

  const isProtectionActive = settings?.enableGalleryProtection !== false || item.isProtected !== false;

  return (
    <AnimatePresence>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden select-none"
        onContextMenu={(e) => {
          if (isProtectionActive) {
            e.preventDefault();
            e.stopPropagation();
            return false;
          }
        }}
      >
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/92 backdrop-blur-2xl -z-10"
        />

        {/* Top Control Bar */}
        <div className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 sm:px-8 py-4 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-3">
            <span className="px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wider uppercase bg-white/[0.08] border border-white/20 backdrop-blur-xl text-amber-300 shadow-md">
              {item.category}
            </span>

            {item.externalUrl && (
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold tracking-wider uppercase bg-amber-500/20 border border-amber-500/40 text-amber-300 shadow-md">
                <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
                <span>{item.stockPlatform || 'Stock License'}</span>
              </span>
            )}

            <span className="text-xs font-mono text-slate-400 hidden sm:inline">
              {currentIndex + 1} of {items.length}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {item.externalUrl && (
              <a
                href={item.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono uppercase tracking-wider transition-all shadow-lg shadow-amber-500/25"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Open on {item.stockPlatform || 'Stock Site'}</span>
              </a>
            )}

            <button
              onClick={() => setIsZoomed(!isZoomed)}
              className="p-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 backdrop-blur-xl text-slate-200 transition-colors"
              title={isZoomed ? 'Zoom Out' : 'Zoom In'}
            >
              {isZoomed ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              onClick={onClose}
              className="p-2.5 rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 backdrop-blur-xl text-slate-200 hover:text-white transition-colors"
              aria-label="Close lightbox"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Arrows */}
        <button
          onClick={handlePrev}
          className="fixed left-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 backdrop-blur-xl transition-all hover:scale-110 shadow-2xl"
          aria-label="Previous photograph"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={handleNext}
          className="fixed right-4 top-1/2 -translate-y-1/2 z-50 p-3 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/20 backdrop-blur-xl transition-all hover:scale-110 shadow-2xl"
          aria-label="Next photograph"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Image & Info View */}
        <motion.div
          key={item.id}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.3 }}
          className="relative max-w-6xl max-h-[85vh] flex flex-col items-center justify-center"
        >
          <div 
            onClick={() => setIsZoomed(!isZoomed)}
            onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
            onDragStart={(e) => e.preventDefault()}
            className={`relative overflow-hidden rounded-3xl cursor-pointer transition-transform duration-300 max-h-[72vh] ${
              isZoomed ? 'scale-125 cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          >
            <img
              src={item.cloudinaryUrl}
              alt={item.title}
              draggable={false}
              className="w-auto h-auto max-h-[72vh] max-w-[90vw] object-contain rounded-3xl shadow-2xl border border-white/15 pointer-events-none select-none"
              style={{ WebkitUserDrag: 'none', userSelect: 'none' } as React.CSSProperties}
              referrerPolicy="no-referrer"
            />

            {/* Anti-Theft Mask / Transparent Protective Shield */}
            <div 
              className="absolute inset-0 z-10 select-none" 
              style={{ WebkitTouchCallout: 'none' }}
            />

            {/* Optional Watermark Overlay */}
            {(settings?.enableWatermark || item.watermarkText) && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-25 select-none z-20 rotate-[-15deg]">
                <span className="text-white text-xs font-mono font-bold uppercase tracking-widest px-4 py-2 border border-white/20 rounded-xl bg-black/60 backdrop-blur-md shadow-2xl">
                  {item.watermarkText || settings?.watermarkText || '© UNNI BINDULAL — ALL RIGHTS RESERVED'}
                </span>
              </div>
            )}
          </div>

          {/* Bottom Photo Metadata Bar */}
          <div className="mt-4 w-full max-w-3xl px-6 py-3.5 rounded-2xl bg-[#0a0a0b]/85 backdrop-blur-2xl border border-white/15 shadow-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white font-display">
                  {item.title}
                </h3>
                {isProtectionActive && (
                  <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <Shield className="w-2.5 h-2.5" />
                    <span>Protected</span>
                  </span>
                )}
              </div>
              {item.description && (
                <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">
                  {item.description}
                </p>
              )}
            </div>

            {/* Camera EXIF Tags & Stock Purchase Trigger */}
            <div className="flex flex-wrap items-center gap-3 text-slate-300 font-mono text-[11px]">
              {item.location && (
                <span className="flex items-center gap-1 text-amber-300">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{item.location}</span>
                </span>
              )}
              {item.cameraInfo && (
                <span className="flex items-center gap-1 text-slate-300">
                  <Camera className="w-3.5 h-3.5" />
                  <span>{item.cameraInfo}</span>
                </span>
              )}
              {item.settings && (
                <span className="flex items-center gap-1 text-slate-300">
                  <Sliders className="w-3.5 h-3.5" />
                  <span>{item.settings}</span>
                </span>
              )}

              {item.externalUrl && (
                <a
                  href={item.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-amber-400 font-bold hover:underline"
                >
                  <span>License on {item.stockPlatform || 'Stock'}</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </motion.div>

      </div>
    </AnimatePresence>
  );
};

