import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Smartphone, 
  Sparkles, 
  Layers, 
  Zap, 
  ArrowUpRight, 
  Database, 
  ShieldCheck, 
  CheckCircle2,
  ExternalLink,
  Code2
} from 'lucide-react';
import { Project } from '../types';

interface AppsSectionProps {
  appProjects: Project[];
  onOpenProject: (project: Project) => void;
}

export const AppsSection: React.FC<AppsSectionProps> = ({ appProjects, onOpenProject }) => {
  const [activeTab, setActiveTab] = useState<'mobile' | 'portal' | 'dashboard'>('mobile');

  const appFeatures = [
    { title: 'Zero-Code & Fast Turnaround', desc: 'Working production apps deployed in days rather than months.' },
    { title: 'Integrated Cloud Databases', desc: 'Secure live data syncing, user auth, and file uploads.' },
    { title: 'Tailored for Bahrain & GCC', desc: 'Custom workflows for local salons, photography studios, restaurants and gyms.' },
    { title: 'Pixel-Perfect UI/UX', desc: 'Sleek dark-mode aesthetic with tactile micro-interactions.' },
  ];

  return (
    <section id="apps" className="py-24 relative overflow-hidden bg-[#0a0a0b]">
      {/* Frosted ambient glow orbs */}
      <div className="absolute top-1/2 left-0 w-[500px] h-[500px] bg-[#1A237E]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-emerald-400 text-xs font-mono tracking-widest uppercase mb-3 shadow-lg">
            <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Digital Products & No-Code</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
            Apps & Digital Systems
          </h2>
          <p className="text-slate-400 max-w-xl text-sm sm:text-base mt-3">
            Combining visual aesthetics with software utility — building modern mobile applications and business client portals.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-emerald-500 to-amber-300 rounded-full mt-4" />
        </div>

        {/* Feature Grid with Spotlight App */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Apps Narrative & Features */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-widest text-emerald-400">
                No-Code Architecture & UI Engineering
              </span>
              <h3 className="text-2xl sm:text-3xl font-bold text-white font-display">
                Modern mobile apps built for performance and simplicity.
              </h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                As a creator who bridges visual design and technology, I develop bespoke digital applications for businesses across Bahrain — from booking systems and portfolio managers to custom member dashboards.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {appFeatures.map((item, idx) => (
                <div key={idx} className="p-4 rounded-2xl glass-card">
                  <h4 className="text-xs font-bold text-white font-display mb-1 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{item.title}</span>
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>

            <div className="pt-2 flex items-center gap-4">
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs tracking-wide transition-all shadow-lg shadow-emerald-500/20"
              >
                <span>Build an App for Your Business</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Column: Interactive App Showcase Cards */}
          <div className="lg:col-span-6 space-y-4">
            {appProjects.map((proj) => (
              <motion.div
                key={proj.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                onClick={() => onOpenProject(proj)}
                className="p-5 rounded-3xl glass-card hover:border-white/25 cursor-pointer transition-all flex flex-col sm:flex-row items-center gap-5 group shadow-xl"
              >
                <div className="w-full sm:w-36 h-28 sm:h-28 rounded-2xl overflow-hidden bg-[#131625] shrink-0">
                  <img
                    src={proj.coverImage}
                    alt={proj.title}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                </div>

                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono uppercase bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                      {proj.category}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {proj.projectDate}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors font-display line-clamp-1">
                    {proj.title}
                  </h4>

                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">
                    {proj.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {proj.tools?.slice(0, 3).map((tool, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/[0.06] border border-white/10 text-slate-300"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-white/[0.06] border border-white/10 flex items-center justify-center text-slate-400 group-hover:text-emerald-300 group-hover:border-emerald-400/30 transition-all shrink-0">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </motion.div>
            ))}
          </div>

        </div>

      </div>
    </section>
  );
};
