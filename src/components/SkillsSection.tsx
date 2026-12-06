import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CheckCircle, Sliders, Layers, Camera, Video, Smartphone } from 'lucide-react';
import { Skill } from '../types';
import { renderDynamicIcon } from '../lib/icons';

interface SkillsSectionProps {
  skills: Skill[];
}

const skillCategories = [
  { id: 'ALL', label: 'All Skills', icon: Sparkles },
  { id: 'Graphic Design', label: 'Graphic Design', icon: Layers },
  { id: 'Photography', label: 'Photography', icon: Camera },
  { id: 'Photo Editing', label: 'Photo Editing', icon: Sliders },
  { id: 'Video Editing', label: 'Video Editing', icon: Video },
  { id: 'App Building', label: 'App Building', icon: Smartphone },
];

export const SkillsSection: React.FC<SkillsSectionProps> = ({ skills }) => {
  const [selectedCategory, setSelectedCategory] = useState('ALL');

  const filteredSkills = selectedCategory === 'ALL'
    ? skills
    : skills.filter(s => s.category === selectedCategory);

  return (
    <section id="skills" className="py-24 relative overflow-hidden bg-[#0a0a0b]">
      {/* Ambient Frosted Orbs */}
      <div className="absolute top-1/2 right-0 w-[500px] h-[500px] bg-[#1A237E]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-10 w-[400px] h-[400px] bg-[#4A148C]/15 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-amber-300 text-xs font-mono tracking-widest uppercase mb-3 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Technical & Creative Mastery</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
            Skills & Software
          </h2>
          <p className="text-slate-400 max-w-xl text-sm sm:text-base mt-3">
            A comprehensive toolbox developed over 7+ years of delivering high-standard visual and digital assets in Bahrain.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full mt-4" />
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center justify-center flex-wrap gap-2 mb-12">
          {skillCategories.map((cat) => {
            const Icon = cat.icon;
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-mono tracking-wider uppercase transition-all backdrop-blur-xl ${
                  isSelected
                    ? 'bg-gradient-to-r from-amber-500 to-amber-400 text-slate-950 font-bold shadow-lg shadow-amber-500/25 scale-105 border border-amber-300/40'
                    : 'bg-white/[0.05] text-slate-300 hover:text-white hover:bg-white/[0.1] border border-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Skills Cards Grid */}
        <motion.div 
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          <AnimatePresence>
            {filteredSkills.map((skill) => (
              <motion.div
                key={skill.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.3 }}
                className="p-6 rounded-3xl glass-card hover:border-white/25 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 group-hover:bg-amber-500/20 transition-all">
                        {renderDynamicIcon(skill.iconName || 'Layers', { className: 'w-5 h-5' })}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white group-hover:text-amber-300 transition-colors">
                          {skill.name}
                        </h4>
                        <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                          {skill.category}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-mono font-bold text-amber-300">
                      {skill.percentage}%
                    </span>
                  </div>

                  {/* Animated Progress Bar */}
                  <div className="w-full h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden p-0.5 backdrop-blur-md">
                    <motion.div
                      initial={{ width: 0 }}
                      whileInView={{ width: `${skill.percentage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                      className="h-full rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300 shadow-sm shadow-amber-400/50"
                    />
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-[11px] font-mono text-slate-400 pt-3 border-t border-white/8">
                  <span>Proficiency Standard</span>
                  <span className="text-slate-300 font-medium">
                    {skill.percentage >= 90 ? 'Expert Master' : skill.percentage >= 80 ? 'Advanced Pro' : 'Proficient'}
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

      </div>
    </section>
  );
};
