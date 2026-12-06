import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, ArrowUpRight } from 'lucide-react';
import { SocialLink } from '../types';
import { renderDynamicIcon } from '../lib/icons';

interface SocialSectionProps {
  socialLinks: SocialLink[];
}

export const SocialSection: React.FC<SocialSectionProps> = ({ socialLinks }) => {
  const activeLinks = socialLinks.filter(l => l.active);

  if (activeLinks.length === 0) return null;

  return (
    <section className="py-20 relative overflow-hidden bg-[#0a0a0b] border-t border-white/10">
      <div className="absolute top-1/2 left-1/3 w-[450px] h-[450px] bg-[#1A237E]/15 rounded-full blur-[140px] pointer-events-none" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="flex flex-col items-center text-center mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-amber-300 text-xs font-mono tracking-widest uppercase mb-3 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Connect Across Platforms</span>
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-display">
            Follow My Work
          </h2>
          <p className="text-slate-400 max-w-md text-xs sm:text-sm mt-2">
            Explore daily photography stories, behind-the-scenes editing timelapses, and brand projects.
          </p>
        </div>

        {/* Social Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {activeLinks.map((item, idx) => (
            <motion.a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              className="p-5 rounded-3xl glass-card hover:border-white/25 hover:-translate-y-1 transition-all flex flex-col items-center justify-center text-center group shadow-xl"
            >
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all mb-3 shadow-md">
                {renderDynamicIcon(item.iconName || 'Share2', { className: 'w-5 h-5' })}
              </div>
              <span className="text-xs font-bold text-white group-hover:text-amber-300 transition-colors font-display">
                {item.platform}
              </span>
              <span className="text-[10px] font-mono text-slate-400 mt-0.5 truncate max-w-full">
                {item.username || 'Follow'}
              </span>
            </motion.a>
          ))}
        </div>

      </div>
    </section>
  );
};
