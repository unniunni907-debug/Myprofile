import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  ArrowUpRight, 
  Layers, 
  Camera, 
  Video, 
  Smartphone, 
  Sliders, 
  ExternalLink,
  Play
} from 'lucide-react';
import { Project, CategoryType } from '../types';

interface FeaturedWorkSectionProps {
  projects: Project[];
  onOpenProject: (project: Project) => void;
}

const filterCategories = [
  { id: 'ALL', label: 'All Work' },
  { id: 'Graphic Design', label: 'Design' },
  { id: 'Photography', label: 'Photo' },
  { id: 'Video Editing', label: 'Video' },
  { id: 'App Development', label: 'Apps' },
  { id: 'UI Design', label: 'UI/UX' },
  { id: 'Branding', label: 'Branding' },
];

export const FeaturedWorkSection: React.FC<FeaturedWorkSectionProps> = ({
  projects,
  onOpenProject,
}) => {
  const [selectedFilter, setSelectedFilter] = useState('ALL');

  const filteredProjects = selectedFilter === 'ALL'
    ? projects
    : projects.filter(p => p.category === selectedFilter);

  return (
    <section id="portfolio" className="py-24 relative overflow-hidden bg-[#0a0a0b]">
      {/* Frosted ambient glow orbs */}
      <div className="absolute top-1/3 left-0 w-[500px] h-[500px] bg-[#1A237E]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-[500px] h-[500px] bg-[#4A148C]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-amber-300 text-xs font-mono tracking-widest uppercase mb-3 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Curated Portfolio</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
            Featured Work
          </h2>
          <p className="text-slate-400 max-w-xl text-sm sm:text-base mt-3">
            A selection of brand identities, photographic campaigns, video productions, and mobile apps created in Bahrain.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full mt-4" />
        </div>

        {/* Category Filters */}
        <div className="flex items-center justify-center flex-wrap gap-2 mb-12">
          {filterCategories.map((cat) => {
            const isSelected = selectedFilter === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedFilter(cat.id)}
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

        {/* Projects Masonry Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8"
        >
          <AnimatePresence>
            {filteredProjects.map((project, idx) => (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                onClick={() => onOpenProject(project)}
                data-cursor="view"
                className="group relative rounded-3xl overflow-hidden glass-card cursor-pointer hover:border-white/30 transition-all duration-500 flex flex-col justify-between"
              >
                {/* Image Container */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#11131c]">
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    className="w-full h-full object-cover filter contrast-105 group-hover:scale-108 transition-transform duration-700 ease-out"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                  />

                  {/* Dark Vignette Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0b] via-[#0a0a0b]/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                  {/* Category Pill */}
                  <div className="absolute top-4 left-4 z-10">
                    <span className="px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-wider bg-white/[0.08] backdrop-blur-xl border border-white/20 text-amber-300 font-semibold shadow-lg">
                      {project.category}
                    </span>
                  </div>

                  {/* Video Indicator */}
                  {project.videoUrl && (
                    <div className="absolute top-4 right-4 z-10 w-7 h-7 rounded-full bg-red-600/90 flex items-center justify-center text-white shadow-md">
                      <Play className="w-3 h-3 fill-current ml-0.5" />
                    </div>
                  )}

                  {/* Hover Floating Action Indicator */}
                  <div className="absolute bottom-4 right-4 z-10 w-10 h-10 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center opacity-0 group-hover:opacity-100 group-hover:scale-100 scale-75 transition-all duration-300 shadow-xl shadow-amber-500/30">
                    <ArrowUpRight className="w-5 h-5" />
                  </div>
                </div>

                {/* Card Content Footer */}
                <div className="p-6 flex flex-col justify-between flex-grow">
                  <div>
                    <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors font-display line-clamp-1 mb-2">
                      {project.title}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-4">
                      {project.description}
                    </p>
                  </div>

                  {/* Tools Badges */}
                  <div className="pt-3 border-t border-white/8 flex items-center justify-between">
                    <div className="flex flex-wrap gap-1.5 overflow-hidden max-h-6">
                      {project.tools?.slice(0, 3).map((tool, tIdx) => (
                        <span
                          key={tIdx}
                          className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] border border-white/10 text-slate-300"
                        >
                          {tool}
                        </span>
                      ))}
                    </div>

                    <span className="text-[11px] font-mono text-slate-400 shrink-0">
                      {project.projectDate}
                    </span>
                  </div>
                </div>

              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-16 text-slate-400 text-sm font-mono">
            No projects found in this category yet.
          </div>
        )}

      </div>
    </section>
  );
};
