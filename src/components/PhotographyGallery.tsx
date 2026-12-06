import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Sparkles, 
  MapPin, 
  Eye, 
  Sliders, 
  Maximize2,
  Tag,
  ExternalLink,
  Shield,
  Lock,
  ShoppingBag
} from 'lucide-react';
import { GalleryItem, PhotoCategory, SiteSettings } from '../types';

interface PhotographyGalleryProps {
  gallery: GalleryItem[];
  settings?: SiteSettings;
  onOpenLightbox: (item: GalleryItem) => void;
}

const photoCategories: { id: PhotoCategory; label: string }[] = [
  { id: 'All', label: 'All Photos' },
  { id: 'Bahrain', label: 'Bahrain' },
  { id: 'Portrait', label: 'Portraits' },
  { id: 'Wedding', label: 'Weddings' },
  { id: 'Landscape', label: 'Landscapes' },
  { id: 'Street', label: 'Street & Heritage' },
  { id: 'Creative', label: 'Creative & Art' },
  { id: 'Events', label: 'Events' },
];

export const PhotographyGallery: React.FC<PhotographyGalleryProps> = ({
  gallery,
  settings,
  onOpenLightbox,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<PhotoCategory>('All');

  const filteredItems = selectedCategory === 'All'
    ? gallery
    : gallery.filter(item => item.category === selectedCategory);

  const handlePhotoClick = (photo: GalleryItem, e: React.MouseEvent) => {
    // If user clicked specifically on the expand/preview button, open lightbox
    // If photo has an external stock link (Shutterstock, Adobe Stock), open that site in a new tab!
    if (photo.externalUrl) {
      window.open(photo.externalUrl, '_blank', 'noopener,noreferrer');
    } else {
      onOpenLightbox(photo);
    }
  };

  const isProtectionEnabled = settings?.enableGalleryProtection !== false;

  return (
    <section id="photography" className="py-24 relative overflow-hidden bg-[#0a0a0b]">
      {/* Frosted ambient glow orbs */}
      <div className="absolute top-1/4 right-0 w-[550px] h-[550px] bg-[#1A237E]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-[550px] h-[550px] bg-[#4A148C]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-amber-300 text-xs font-mono tracking-widest uppercase mb-3 shadow-lg">
            <Camera className="w-3.5 h-3.5 text-amber-400" />
            <span>Fine Art, Commercial & Stock Licensing</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
            Photography Gallery
          </h2>
          <p className="text-slate-400 max-w-xl text-sm sm:text-base mt-3">
            Atmospheric moments, timeless weddings, candid heritage street scenes, Bahrain landscapes, and curated stock photo licensing.
          </p>

          {/* Protection Notice Badge */}
          {isProtectionEnabled && (
            <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900/80 border border-white/10 text-slate-400 text-[11px] font-mono">
              <Shield className="w-3 h-3 text-amber-400" />
              <span>Protected Visual Assets • Anti-Download Shield Active</span>
            </div>
          )}

          <div className="w-16 h-1 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full mt-4" />
        </div>

        {/* Category Filters */}
        <div className="flex items-center justify-center flex-wrap gap-2 mb-12">
          {photoCategories.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-all backdrop-blur-xl ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-500/25 scale-105 border border-amber-300/40'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.1] border border-white/10'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Masonry / Responsive Photo Grid */}
        <motion.div 
          layout
          className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6"
        >
          <AnimatePresence>
            {filteredItems.map((photo, idx) => (
              <motion.div
                key={photo.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: idx * 0.04 }}
                onClick={(e) => handlePhotoClick(photo, e)}
                onContextMenu={(e) => {
                  if (isProtectionEnabled || photo.isProtected !== false) {
                    e.preventDefault();
                    e.stopPropagation();
                    return false;
                  }
                }}
                data-cursor={photo.externalUrl ? "stock" : "photo"}
                className="group relative rounded-3xl overflow-hidden glass-card cursor-pointer break-inside-avoid hover:border-amber-400/40 shadow-2xl transition-all duration-500 select-none"
              >
                {/* Photo Image with Anti-Theft Mask & Shield */}
                <div 
                  className="relative w-full overflow-hidden bg-[#11131c]"
                  onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
                  onDragStart={(e) => e.preventDefault()}
                >
                  <img
                    src={photo.cloudinaryUrl}
                    alt={photo.title}
                    draggable={false}
                    className="w-full h-auto object-cover filter contrast-105 group-hover:scale-106 transition-transform duration-700 ease-out pointer-events-none select-none"
                    style={{ WebkitUserDrag: 'none', userSelect: 'none' } as React.CSSProperties}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />

                  {/* Transparent Click Shield & Anti-Download Overlay */}
                  <div 
                    className="absolute inset-0 z-[5] select-none"
                    style={{ WebkitTouchCallout: 'none' }}
                  />

                  {/* Subtle Copyright Watermark (if configured) */}
                  {(settings?.enableWatermark || photo.watermarkText) && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20 select-none z-[6] rotate-[-18deg]">
                      <span className="text-white text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1.5 border border-white/20 rounded-lg bg-black/50 backdrop-blur-sm shadow-xl">
                        {photo.watermarkText || settings?.watermarkText || '© UNNI BINDULAL — ALL RIGHTS RESERVED'}
                      </span>
                    </div>
                  )}

                  {/* Dark Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/40 to-transparent opacity-0 group-hover:opacity-95 transition-opacity duration-300 flex flex-col justify-between p-6 z-[8]" />

                  {/* Top Category & Stock Badge */}
                  <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-white/[0.08] backdrop-blur-xl border border-white/20 text-amber-300 font-semibold shadow-lg">
                      {photo.category}
                    </span>

                    {photo.externalUrl && (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-amber-500/20 backdrop-blur-xl border border-amber-500/40 text-amber-300 font-bold shadow-lg">
                        <ShoppingBag className="w-3 h-3 text-amber-400" />
                        <span>{photo.stockPlatform || 'Stock License'}</span>
                      </span>
                    )}
                  </div>

                  {/* Top Action Icons (Expand Lightbox & Stock Link) */}
                  <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {photo.externalUrl ? (
                      <a
                        href={photo.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        title={`Open on ${photo.stockPlatform || 'Stock Website'}`}
                        className="w-8 h-8 rounded-full bg-amber-500 text-slate-950 font-bold flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : null}

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenLightbox(photo);
                      }}
                      title="Preview in Lightbox"
                      className="w-8 h-8 rounded-full bg-white/[0.12] backdrop-blur-xl border border-white/20 text-white flex items-center justify-center hover:bg-white/20 transition-colors shadow-lg"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Hover Bottom Metadata Drawer */}
                  <div className="absolute bottom-0 inset-x-0 p-5 z-10 translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                    <h3 className="text-base font-bold text-white font-display mb-1">
                      {photo.title}
                    </h3>

                    {photo.externalUrl && (
                      <div className="inline-flex items-center gap-1.5 text-xs text-amber-300 font-mono font-semibold mb-2">
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Click to view on {photo.stockPlatform || 'Stock Platform'}</span>
                      </div>
                    )}
                    
                    <div className="flex flex-wrap items-center gap-3 text-[11px] font-mono text-slate-300 mt-1">
                      {photo.location && (
                        <span className="flex items-center gap-1 text-amber-300 font-semibold">
                          <MapPin className="w-3 h-3" />
                          <span>{photo.location}</span>
                        </span>
                      )}
                      {photo.cameraInfo && (
                        <span className="flex items-center gap-1 text-slate-400">
                          <Camera className="w-3 h-3" />
                          <span>{photo.cameraInfo}</span>
                        </span>
                      )}
                    </div>
                  </div>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredItems.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-sm font-mono">
            No photographs found in this category.
          </div>
        )}

      </div>
    </section>
  );
};

