import React from 'react';
import { ArrowUp, Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { Profile, SocialLink } from '../types';
import { renderDynamicIcon } from '../lib/icons';

interface FooterProps {
  profile: Profile;
  socialLinks: SocialLink[];
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ profile, socialLinks, onOpenAdmin }) => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const navLinks = [
    { label: 'Home', href: '#home' },
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Services', href: '#services' },
    { label: 'Portfolio', href: '#portfolio' },
    { label: 'Photography', href: '#photography' },
    { label: 'Apps & Projects', href: '#apps' },
    { label: 'Contact', href: '#contact' },
  ];

  return (
    <footer className="relative bg-[#0a0a0b] border-t border-white/10 pt-16 pb-12 overflow-hidden text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Col */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 p-[2px] flex items-center justify-center shadow-lg shadow-amber-500/20 overflow-hidden shrink-0">
                <img
                  src={profile.profileImage || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=800&auto=format&fit=crop&q=80'}
                  alt={profile.name || 'Unni Bindulal'}
                  className="w-full h-full rounded-full object-cover object-center"
                  referrerPolicy="no-referrer"
                />
              </div>
              <span className="font-display font-bold text-base text-white">
                {profile.name || 'Unni Bindulal'}
              </span>
            </div>

            <p className="text-xs font-mono text-amber-300 font-medium">
              {profile.subtitle || 'Graphic Designer • Photographer • Photo Editor • Video Editor • App Builder'}
            </p>

            <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
              Creating compelling visual identities, fine art photography, video productions, and interactive apps in the Kingdom of Bahrain.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-white font-semibold">
              Navigation
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              {navLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="hover:text-amber-300 transition-colors py-0.5"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          {/* Location & Admin */}
          <div className="md:col-span-3 space-y-3">
            <div className="text-xs font-mono uppercase tracking-widest text-white font-semibold">
              Location & Studio
            </div>
            <p className="text-slate-300 text-xs">
              {profile.location || 'Manama, Kingdom of Bahrain'}
            </p>
            <p className="text-slate-400 text-xs">
              {profile.email || 'unniunni907@gmail.com'}
            </p>

            <div className="pt-2">
              <button
                onClick={onOpenAdmin}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-amber-300 text-xs font-mono border border-white/10 backdrop-blur-md transition-colors"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Admin CMS Portal</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Bar with Back to Top */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-slate-500 font-mono text-[11px]">
            © {new Date().getFullYear()} {profile.name || 'Unni Bindulal'}. All Rights Reserved.
          </div>

          {/* Back to Top */}
          <button
            onClick={scrollToTop}
            className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] text-slate-300 hover:text-amber-300 border border-white/10 backdrop-blur-md transition-all text-xs font-mono group"
          >
            <span>Back to Top</span>
            <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

      </div>
    </footer>
  );
};
