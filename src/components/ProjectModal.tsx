import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  ExternalLink, 
  Github, 
  Calendar, 
  User, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Sparkles,
  Layers,
  Share2
} from 'lucide-react';
import { Project } from '../types';

interface ProjectModalProps {
  project: Project | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);

  if (!project) return null;

  // Combine cover image and gallery images into single array
  const allImages = [
    { url: project.coverImage, caption: 'Main Showcase Cover' },
    ...(project.galleryImages?.map(img => ({ url: img.cloudinaryUrl, caption: img.caption || 'Project Showcase Image' })) || [])
  ];

  const nextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % allImages.length);
  };

  const prevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 md:p-10 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-xl -z-10"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-5xl bg-[#0a0a0b]/95 backdrop-blur-2xl border border-white/15 rounded-3xl overflow-hidden shadow-2xl my-auto max-h-[92vh] flex flex-col"
        >
          {/* Header Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-white/[0.03] backdrop-blur-xl">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-medium tracking-wider uppercase bg-amber-500/15 border border-amber-400/30 text-amber-300">
                {project.category}
              </span>
              <span className="text-xs font-mono text-slate-400">
                {project.projectDate}
              </span>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-slate-300 hover:text-white border border-white/10 transition-colors"
              aria-label="Close project modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body: Scrollable */}
          <div className="overflow-y-auto p-6 md:p-8 space-y-8">
            
            {/* Visual Media Viewer */}
            <div className="relative rounded-2xl overflow-hidden bg-black/60 border border-white/10 aspect-video md:aspect-[16/9] flex items-center justify-center group">
              {project.videoUrl && isPlayingVideo ? (
                <div className="w-full h-full">
                  <iframe
                    src={project.videoUrl.replace('watch?v=', 'embed/')}
                    title={project.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              ) : (
                <>
                  <img
                    src={allImages[activeImageIndex]?.url}
                    alt={project.title}
                    className="w-full h-full object-contain md:object-cover"
                    referrerPolicy="no-referrer"
                  />

                  {/* Video Play Overlay */}
                  {project.videoUrl && (
                    <button
                      onClick={() => setIsPlayingVideo(true)}
                      className="absolute inset-0 flex items-center justify-center bg-black/40 hover:bg-black/60 transition-colors"
                    >
                      <div className="w-16 h-16 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-xl shadow-amber-500/30 group-hover:scale-110 transition-transform">
                        <Play className="w-7 h-7 fill-current translate-x-0.5" />
                      </div>
                    </button>
                  )}

                  {/* Navigation Arrows for multi-images */}
                  {allImages.length > 1 && !isPlayingVideo && (
                    <>
                      <button
                        onClick={prevImage}
                        className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Previous image"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        onClick={nextImage}
                        className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/15 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity"
                        aria-label="Next image"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>

                      {/* Image Counter Badge */}
                      <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-xs font-mono text-slate-300">
                        {activeImageIndex + 1} / {allImages.length}
                      </div>
                    </>
                  )}
                </>
              )}
            </div>

            {/* Thumbnail Strip */}
            {allImages.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-2">
                {allImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setActiveImageIndex(i);
                      setIsPlayingVideo(false);
                    }}
                    className={`relative w-20 h-14 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                      activeImageIndex === i
                        ? 'border-amber-400 scale-105'
                        : 'border-white/10 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.url}
                      alt={`Thumbnail ${i + 1}`}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Information Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              {/* Left Column: Title & Detailed Description */}
              <div className="lg:col-span-8 space-y-4">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-white font-display">
                  {project.title}
                </h2>
                
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                  {project.longDescription || project.description}
                </p>

                {/* External Action Links */}
                <div className="flex flex-wrap items-center gap-3 pt-4">
                  {project.externalUrl && (
                    <a
                      href={project.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs tracking-wide transition-all shadow-lg shadow-amber-500/20"
                    >
                      <span>Live Project / Showcase</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-mono tracking-wider transition-all"
                    >
                      <Github className="w-3.5 h-3.5" />
                      <span>Source Code</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Right Column: Metadata Details Card */}
              <div className="lg:col-span-4 p-5 rounded-2xl glass-card space-y-4">
                {/* Client Info */}
                {project.client && (
                  <div>
                    <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-amber-400" />
                      <span>Client / Entity</span>
                    </div>
                    <div className="text-sm font-semibold text-white">
                      {project.client}
                    </div>
                  </div>
                )}

                {/* Date */}
                <div>
                  <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" />
                    <span>Timeline / Release</span>
                  </div>
                  <div className="text-sm font-semibold text-white">
                    {project.projectDate}
                  </div>
                </div>

                {/* Software / Tools Badges */}
                {project.tools && project.tools.length > 0 && (
                  <div>
                    <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      <span>Tools & Gear</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {project.tools.map((t, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-white/[0.06] border border-white/10 text-[11px] font-mono text-amber-200"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
