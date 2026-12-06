import React from 'react';
import { motion } from 'motion/react';
import { Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { Service } from '../types';
import { renderDynamicIcon } from '../lib/icons';

interface ServicesSectionProps {
  services: Service[];
  onSelectService: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ services, onSelectService }) => {
  return (
    <section id="services" className="py-24 relative overflow-hidden bg-[#0a0a0b]">
      {/* Ambient Orbs */}
      <div className="absolute top-0 left-1/4 w-[450px] h-[450px] bg-[#1A237E]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-[450px] h-[450px] bg-[#4A148C]/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-amber-300 text-xs font-mono tracking-widest uppercase mb-3 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Creative Solutions</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
            Services & Expertise
          </h2>
          <p className="text-slate-400 max-w-xl text-sm sm:text-base mt-3">
            Tailored creative services delivering unforgettable visual identity, fine photography, cinematic reels, and digital products in Bahrain.
          </p>
          <div className="w-16 h-1 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full mt-4" />
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {services.map((service, idx) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
              className="p-6 rounded-3xl glass-card flex flex-col justify-between hover:border-white/25 hover:-translate-y-1.5 transition-all duration-300 group"
            >
              <div>
                {/* Icon & Index Badge */}
                <div className="flex items-center justify-between mb-5">
                  <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:bg-amber-500 group-hover:text-slate-950 transition-all duration-300 shadow-md">
                    {renderDynamicIcon(service.iconName || 'Sparkles', { className: 'w-6 h-6' })}
                  </div>
                  <span className="text-xs font-mono text-slate-500 group-hover:text-amber-300/80 transition-colors font-bold">
                    0{idx + 1}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-bold text-white mb-2 font-display group-hover:text-amber-300 transition-colors">
                  {service.title}
                </h3>

                {/* Short Description */}
                <p className="text-xs text-slate-300 leading-relaxed mb-5">
                  {service.shortDescription}
                </p>

                {/* Feature bullets */}
                {service.features && service.features.length > 0 && (
                  <ul className="space-y-2 mb-6 pt-3 border-t border-white/5">
                    {service.features.slice(0, 3).map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2 text-[11px] text-slate-400">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-400/80 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Inquiry Action Link */}
              <button
                onClick={() => {
                  onSelectService(service.title);
                  const el = document.getElementById('contact');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 text-xs font-mono font-medium text-amber-400 hover:text-amber-300 group-hover:translate-x-1 transition-all pt-2"
              >
                <span>Request Service</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
};
