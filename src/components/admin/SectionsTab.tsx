import React, { useState } from 'react';
import { 
  Eye, 
  EyeOff, 
  Save, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Layout, 
  Sparkles, 
  User, 
  Sliders, 
  FolderKanban, 
  Camera, 
  Smartphone, 
  MessageSquare, 
  Share2, 
  MousePointer, 
  Film,
  ToggleLeft,
  ToggleRight,
  Shield,
  Layers
} from 'lucide-react';
import { SiteSettings } from '../../types';
import { api } from '../../services/api';

interface SectionsTabProps {
  settings: SiteSettings;
  onSettingsChange: (settings: SiteSettings) => void;
  counts?: {
    projects: number;
    photos: number;
    skills: number;
    services: number;
    social: number;
  };
}

interface SectionConfig {
  key: keyof SiteSettings;
  label: string;
  malayalamHint: string;
  description: string;
  icon: React.ElementType;
  color: string;
  category: 'core' | 'content' | 'interactive';
  anchorId: string;
}

export const SectionsTab: React.FC<SectionsTabProps> = ({
  settings,
  onSettingsChange,
  counts,
}) => {
  const [formData, setFormData] = useState<SiteSettings>({
    showHeroSection: true,
    showAboutSection: true,
    showSkillsSection: true,
    showServicesSection: true,
    showProjectsSection: true,
    showGallerySection: true,
    showAppsSection: true,
    showContactSection: true,
    showSocialSection: true,
    showFooter: true,
    showIntroAnimation: true,
    enableCustomCursor: true,
    ...settings,
  });

  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const sectionsList: SectionConfig[] = [
    {
      key: 'showHeroSection',
      label: 'Hero Main Banner',
      malayalamHint: 'മെയിൻ ഹീറോ ബാനർ',
      description: 'Top welcoming headline, dynamic typing badges, avatar, and call-to-actions.',
      icon: Sparkles,
      color: 'text-amber-400',
      category: 'core',
      anchorId: 'home',
    },
    {
      key: 'showAboutSection',
      label: 'About Me & Bahrain Story',
      malayalamHint: 'എബൗട്ട് മീ സെക്ഷൻ (About Me)',
      description: 'Animated background card, biography, photography experience in Bahrain, stats, and badges.',
      icon: User,
      color: 'text-purple-400',
      category: 'core',
      anchorId: 'about',
    },
    {
      key: 'showSkillsSection',
      label: 'Skills & Software Mastery',
      malayalamHint: 'സ്കിൽസ് & സോഫ്റ്റ്‌വെയർ',
      description: 'Progress meters and categorized toolkits (Photoshop, Premiere, Flutter, Figma, etc.).',
      icon: Sliders,
      color: 'text-cyan-400',
      category: 'content',
      anchorId: 'skills',
    },
    {
      key: 'showServicesSection',
      label: 'Services & Creative Offerings',
      malayalamHint: 'സർവീസുകൾ (Services)',
      description: 'Photography, Graphic Design, Video Editing, UI/App packages with feature checklists.',
      icon: Sparkles,
      color: 'text-emerald-400',
      category: 'content',
      anchorId: 'services',
    },
    {
      key: 'showProjectsSection',
      label: 'Featured Portfolio Work',
      malayalamHint: 'പ്രോജക്ട് പോർട്ട്ഫോളിയോ',
      description: 'Graphic design, branding, and multimedia case studies with category filtering and modal views.',
      icon: FolderKanban,
      color: 'text-amber-300',
      category: 'content',
      anchorId: 'portfolio',
    },
    {
      key: 'showGallerySection',
      label: 'Photography Gallery Showcase',
      malayalamHint: 'ഫോട്ടോഗ്രാഫി ഗാലറി',
      description: 'Bahrain street, architecture, portraits, and wedding photography with masonry grid & lightbox.',
      icon: Camera,
      color: 'text-sky-400',
      category: 'content',
      anchorId: 'photography',
    },
    {
      key: 'showAppsSection',
      label: 'Apps & Digital Systems Showcase',
      malayalamHint: 'ആപ്ലിക്കേഷൻസ് & സിസ്റ്റംസ്',
      description: 'App development, UI mockups, tools stack, and interactive previews.',
      icon: Smartphone,
      color: 'text-pink-400',
      category: 'content',
      anchorId: 'apps',
    },
    {
      key: 'showContactSection',
      label: 'Contact & Hire Me Form',
      malayalamHint: 'കോൺടാക്ട് ഫോം (Contact Form)',
      description: 'Direct inquiry submission form, email, phone, location, and WhatsApp connect button.',
      icon: MessageSquare,
      color: 'text-indigo-400',
      category: 'core',
      anchorId: 'contact',
    },
    {
      key: 'showSocialSection',
      label: 'Social Channels Banner',
      malayalamHint: 'സോഷ്യൽ മീഡിയ ലിങ്കുകൾ',
      description: 'Instagram, YouTube, Behance, WhatsApp, LinkedIn social channel grid.',
      icon: Share2,
      color: 'text-rose-400',
      category: 'content',
      anchorId: 'social',
    },
    {
      key: 'showIntroAnimation',
      label: 'Cinematic Intro Splash Animation',
      malayalamHint: 'തുടക്കത്തിലെ സിനിമറ്റിക് ഇൻട്രോ',
      description: 'Luminous opening animation shown on initial website load.',
      icon: Film,
      color: 'text-amber-400',
      category: 'interactive',
      anchorId: 'intro',
    },
    {
      key: 'enableCustomCursor',
      label: 'Interactive Glowing Cursor',
      malayalamHint: 'കസ്റ്റം ലൈറ്റ് കർസർ',
      description: 'Amber glowing smooth custom cursor with hover magnet reactions on desktop.',
      icon: MousePointer,
      color: 'text-emerald-400',
      category: 'interactive',
      anchorId: 'cursor',
    },
    {
      key: 'showFooter',
      label: 'Website Footer Area',
      malayalamHint: 'ഫൂട്ടർ ഏരിയ',
      description: 'Bottom copyright, quick links, and quick admin trigger button.',
      icon: Layout,
      color: 'text-slate-400',
      category: 'core',
      anchorId: 'footer',
    },
  ];

  const handleToggle = (key: keyof SiteSettings) => {
    setFormData((prev) => ({
      ...prev,
      [key]: prev[key] === false ? true : false,
    }));
  };

  const handleSetAll = (state: boolean) => {
    const updated = { ...formData };
    sectionsList.forEach((s) => {
      (updated as any)[s.key] = state;
    });
    setFormData(updated);
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    try {
      const updated = await api.updateSettings(formData);
      onSettingsChange(updated);
      setStatusMessage({ 
        type: 'success', 
        text: 'All section visibility changes saved! Website is now updated immediately.' 
      });
    } catch (err: any) {
      setStatusMessage({ 
        type: 'error', 
        text: err.message || 'Failed to save visibility settings' 
      });
    } finally {
      setSaving(false);
    }
  };

  const visibleCount = sectionsList.filter(s => formData[s.key] !== false).length;

  return (
    <div className="space-y-8 max-w-5xl">
      
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/8">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
              <Eye className="w-5 h-5 text-amber-400" />
              <span>Section Visibility & Show/Hide Controls</span>
            </h2>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {visibleCount}/{sectionsList.length} Active
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Toggle any section on or off. Turning a section off immediately hides it from the live portfolio and removes its navbar link.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => handleSetAll(true)}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-mono border border-white/10 transition-all"
          >
            Show All
          </button>
          
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>Save Changes</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-2xl text-xs font-mono flex items-center gap-3 ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300' 
            : 'bg-red-500/15 border border-red-500/30 text-red-400'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" /> : <AlertCircle className="w-5 h-5 shrink-0" />}
          <div>
            <span className="font-bold">{statusMessage.type === 'success' ? 'Updated: ' : 'Error: '}</span>
            <span>{statusMessage.text}</span>
          </div>
        </div>
      )}

      {/* Grid of Sections with Switches */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {sectionsList.map((sec) => {
          const Icon = sec.icon;
          const isVisible = formData[sec.key] !== false;

          return (
            <div
              key={sec.key}
              onClick={() => handleToggle(sec.key)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between group ${
                isVisible
                  ? 'bg-[#111424] border-white/12 hover:border-amber-400/40 shadow-lg shadow-black/30'
                  : 'bg-[#0b0c14]/70 border-white/5 opacity-60 hover:opacity-85'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                
                {/* Icon & Title */}
                <div className="flex items-start gap-3.5">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isVisible
                      ? 'bg-amber-500/15 border border-amber-500/30 text-amber-300'
                      : 'bg-white/5 border border-white/10 text-slate-500'
                  }`}>
                    <Icon className="w-5 h-5" />
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-bold text-white font-display group-hover:text-amber-300 transition-colors">
                        {sec.label}
                      </h3>
                    </div>
                    <span className="text-[11px] font-mono text-amber-400/80 block mt-0.5">
                      {sec.malayalamHint}
                    </span>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {sec.description}
                    </p>
                  </div>
                </div>

                {/* Switch Button */}
                <div className="shrink-0 pt-0.5">
                  <div
                    className={`relative w-12 h-6.5 rounded-full transition-colors p-0.5 flex items-center ${
                      isVisible ? 'bg-emerald-500 justify-end' : 'bg-slate-700 justify-start'
                    }`}
                  >
                    <div className="w-5 h-5 rounded-full bg-white shadow-md transform transition-transform" />
                  </div>
                </div>

              </div>

              {/* Status Footer */}
              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono">
                <div className="flex items-center gap-1.5">
                  {isVisible ? (
                    <>
                      <Eye className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-semibold">Visible on Website</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5 text-slate-500" />
                      <span className="text-slate-500">Hidden from Website</span>
                    </>
                  )}
                </div>

                <span className="text-slate-500 group-hover:text-slate-300 transition-colors">
                  Click card to toggle
                </span>
              </div>

            </div>
          );
        })}
      </div>

      {/* Save Action Sticky Bar */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-[#141829] to-[#121422] border border-amber-400/20 flex items-center justify-between">
        <div>
          <h4 className="text-xs font-mono uppercase tracking-wider text-amber-400 font-bold">
            Ready to apply changes?
          </h4>
          <p className="text-xs text-slate-300 mt-0.5">
            Click save to push section visibility live to your portfolio viewers.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/25 disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Changes</span>
        </button>
      </div>

    </div>
  );
};
