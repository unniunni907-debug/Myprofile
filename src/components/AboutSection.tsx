import React from 'react';
import { motion } from 'motion/react';
import { 
  Camera, 
  Sparkles, 
  MapPin, 
  Award, 
  Clock, 
  FolderCheck, 
  Users, 
  Send,
  Heart,
  Palette,
  CheckCircle2
} from 'lucide-react';
import { Profile } from '../types';
import { AboutBackgroundAnimation } from './AboutBackgroundAnimation';

interface AboutSectionProps {
  profile: Profile;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ profile }) => {
  const stats = [
    {
      value: `${profile.photographyYears || 7}+`,
      label: 'Years Photography',
      subtitle: 'Capturing Bahrain & GCC stories',
      icon: Camera,
      color: 'text-amber-400',
    },
    {
      value: `${profile.completedProjects || 100}+`,
      label: 'Creative Projects',
      subtitle: 'Branding, Edits & Campaigns',
      icon: FolderCheck,
      color: 'text-amber-300',
    },
    {
      value: `${profile.yearsExperience || 7}+`,
      label: 'Years Experience',
      subtitle: 'Multidisciplinary Creation',
      icon: Clock,
      color: 'text-indigo-400',
    },
    {
      value: `${profile.clientsCount || 85}+`,
      label: 'Happy Clients',
      subtitle: 'Across Bahrain & Regional',
      icon: Users,
      color: 'text-emerald-400',
    },
  ];

  const highlights = [
    'Expert in Sony full-frame photography & prime focal lengths',
    'Specialized in Bahrain heritage, weddings & architecture',
    'Advanced colorist & high-end frequency retouching in Photoshop',
    'Cinematic 4K video storytelling with Premiere & DaVinci',
    'No-code mobile application prototyping & UI design systems',
    'Direct collaboration with agencies, influencers & private events',
  ];

  return (
    <section id="about" className="py-24 relative overflow-hidden bg-[#0a0a0b]">
      {/* Frosted Glass Ambient glow orbs */}
      <div className="absolute top-1/3 left-0 w-[450px] h-[450px] bg-[#1A237E]/20 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 right-0 w-[450px] h-[450px] bg-[#4A148C]/20 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute inset-0 bg-grid-pattern opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="flex flex-col items-center text-center mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.06] border border-white/15 backdrop-blur-xl text-amber-300 text-xs font-mono tracking-widest uppercase mb-3 shadow-lg">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Creative Identity</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight font-display">
            About Me
          </h2>
          <div className="w-16 h-1 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full mt-4" />
        </div>

        {/* Main About Showcase in Animated Horizontal Card */}
        <div className="relative rounded-[2.5rem] p-1 sm:p-2 lg:p-3 overflow-hidden shadow-[0_0_50px_-12px_rgba(245,158,11,0.25)] border border-white/10">
          
          {/* Dynamic Interactive Background with Luminous Canvas Particles, Aurora Waves & Laser Border */}
          <AboutBackgroundAnimation />

          {/* Card Content Padding Wrapper */}
          <div className="relative z-10 p-6 sm:p-8 md:p-10 lg:p-14">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
              
              {/* Left: Visual Showcase & Location Card */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="lg:col-span-5"
              >
                <div className="relative group">
                  {/* Glowing Photo Ring Gradient */}
                  <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 via-purple-500 to-cyan-400 rounded-3xl blur-md opacity-50 group-hover:opacity-80 transition-opacity duration-500 -z-10" />

                  {/* Main Photo Card */}
                  <div className="relative rounded-3xl overflow-hidden p-2 shadow-2xl border border-white/20 bg-slate-950/80 backdrop-blur-xl">
                    <div className="relative h-[390px] sm:h-[430px] rounded-2xl overflow-hidden bg-[#11131c]">
                      <img
                        src={profile.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80'}
                        alt={profile.name}
                        className="w-full h-full object-cover filter contrast-105 group-hover:scale-105 transition-transform duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090a10] via-transparent to-transparent opacity-85" />
                      
                      {/* Top floating experience pill */}
                      <div className="absolute top-4 left-4 px-3 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-amber-400/40 text-amber-300 text-xs font-mono flex items-center gap-1.5 shadow-lg">
                        <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                        <span className="font-bold">10+ Yrs In Bahrain</span>
                      </div>

                      {/* Floating location card */}
                      <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-black/70 backdrop-blur-2xl border border-white/20 shadow-2xl">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500/30 to-amber-600/10 border border-amber-500/40 flex items-center justify-center text-amber-400 shadow-inner">
                            <MapPin className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="text-[11px] font-mono uppercase tracking-widest text-amber-300/80">
                              Based In
                            </div>
                            <div className="text-sm font-bold text-white font-display">
                              {profile.location || 'Kingdom of Bahrain'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Decorative Ambient Pulsing Halo */}
                  <div className="absolute -bottom-6 -right-6 w-36 h-36 bg-gradient-to-tr from-purple-600/30 to-cyan-500/20 rounded-full -z-10 blur-xl animate-pulse" />
                </div>
              </motion.div>

              {/* Right: Narrative Bio & Capabilities */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="lg:col-span-7 flex flex-col gap-6"
              >
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-300 text-xs font-mono uppercase tracking-widest font-semibold mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Visual Artist & Digital Architect</span>
                  </div>
                  
                  <h3 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white font-display leading-[1.15] tracking-tight">
                    I craft visual narratives with{' '}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-pink-400 to-cyan-300 drop-shadow-sm">
                      passion, precision & bold design.
                    </span>
                  </h3>
                </div>

                <p className="text-slate-200 text-base sm:text-lg leading-relaxed font-normal">
                  {profile.detailedBio || profile.bio}
                </p>

                {/* Core Capability Checklist with glowing border highlights */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {highlights.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-3 rounded-2xl bg-white/[0.05] border border-white/10 hover:border-amber-400/50 hover:bg-white/[0.1] hover:shadow-[0_0_20px_rgba(245,158,11,0.15)] transition-all group"
                    >
                      <div className="w-5 h-5 rounded-full bg-amber-400/20 border border-amber-400/40 flex items-center justify-center shrink-0 mt-0.5 group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="w-3.5 h-3.5 text-amber-300" />
                      </div>
                      <span className="text-xs sm:text-sm text-slate-200 font-medium leading-tight">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Quick Contact & Action Buttons */}
                <div className="pt-4 flex flex-wrap items-center gap-4 border-t border-white/15">
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300 hover:from-amber-400 hover:to-amber-200 text-slate-950 font-extrabold text-xs tracking-wide transition-all shadow-[0_0_25px_rgba(245,158,11,0.4)] hover:scale-105 active:scale-95"
                  >
                    <span>Hire Unni for Your Next Project</span>
                    <Send className="w-4 h-4" />
                  </a>

                  <a
                    href="https://wa.me/97333000000"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-white/[0.08] hover:bg-white/[0.18] border border-white/25 text-white text-xs font-mono tracking-wider backdrop-blur-xl transition-all hover:scale-105 shadow-lg"
                  >
                    <span>WhatsApp Direct</span>
                  </a>
                </div>
              </motion.div>

            </div>
          </div>
        </div>

        {/* Viewport Animated Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mt-16">
          {stats.map((st, idx) => {
            const Icon = st.icon;
            return (
              <motion.div
                key={st.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="p-6 rounded-3xl glass-card flex flex-col gap-2 group hover:scale-[1.02]"
              >
                <div className="flex items-center justify-between">
                  <div className={`text-3xl sm:text-4xl font-extrabold font-display ${st.color}`}>
                    {st.value}
                  </div>
                  <div className="p-2.5 rounded-2xl bg-white/[0.06] border border-white/10 group-hover:bg-amber-500/10 group-hover:border-amber-500/30 transition-colors">
                    <Icon className="w-5 h-5 text-slate-400 group-hover:text-amber-400 transition-colors" />
                  </div>
                </div>
                <div className="text-sm font-bold text-white tracking-tight">
                  {st.label}
                </div>
                <div className="text-xs text-slate-400 font-mono">
                  {st.subtitle}
                </div>
              </motion.div>
            );
          })}
        </div>

      </div>
    </section>
  );
};
