import React, { useState } from 'react';
import { Settings, Save, RefreshCw, Key, Shield, Cloud, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { SiteSettings } from '../../types';
import { api } from '../../services/api';

interface SettingsTabProps {
  settings: SiteSettings;
  onSettingsChange: (settings: SiteSettings) => void;
  onFullReset: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  onSettingsChange,
  onFullReset,
}) => {
  const [formData, setFormData] = useState<SiteSettings>({ ...settings });
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    try {
      const updated = await api.updateSettings(formData);
      onSettingsChange(updated);
      setStatusMessage({ type: 'success', text: 'Site settings and integrations saved successfully!' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save settings' });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm('Warning: This will reset all projects, photography, skills, and services back to initial Bahrain showcase demo state. Continue?')) {
      return;
    }

    setResetting(true);
    try {
      await api.resetDatabase();
      onFullReset();
      setStatusMessage({ type: 'success', text: 'Database reset to initial demo state successfully.' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: 'Reset failed: ' + err.message });
    } finally {
      setResetting(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      
      {/* Header */}
      <div className="flex items-center justify-between pb-6 border-b border-white/8">
        <div>
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <Settings className="w-5 h-5 text-amber-400" />
            <span>Site Configuration & Cloud Integrations</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configure SEO metadata, hero headlines, Cloudinary delivery, and database backups.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Settings</span>
        </button>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-xl text-xs font-mono flex items-center gap-2 ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-500/10 border border-emerald-500/25 text-emerald-300' 
            : 'bg-red-500/10 border border-red-500/25 text-red-400'
        }`}>
          {statusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* General SEO & Branding */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-4">
        <h3 className="text-sm font-bold text-white font-display">
          SEO & Meta Details
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Website Title
            </label>
            <input
              type="text"
              value={formData.websiteTitle || ''}
              onChange={(e) => setFormData({ ...formData, websiteTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              SEO Tagline
            </label>
            <input
              type="text"
              value={formData.seoDescription || ''}
              onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
            Hero Main Headline
          </label>
          <input
            type="text"
            value={formData.heroHeadline || ''}
            onChange={(e) => setFormData({ ...formData, heroHeadline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
            Hero Sub-Headline
          </label>
          <textarea
            rows={2}
            value={formData.heroSubheadline || ''}
            onChange={(e) => setFormData({ ...formData, heroSubheadline: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50 resize-none"
          />
        </div>
      </div>

      {/* Cloudinary Integration */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
            <Cloud className="w-4 h-4 text-sky-400" />
            <span>Cloudinary Media Cloud Integration</span>
          </h3>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
            Active / Auto-Optimizing
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Cloudinary provides CDN distribution, lossless WebP/AVIF compression, and fast global media rendering for Unni&apos;s photography portfolio.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Cloudinary Cloud Name
            </label>
            <input
              type="text"
              value={formData.cloudinaryCloudName || ''}
              onChange={(e) => setFormData({ ...formData, cloudinaryCloudName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Cloudinary API Key
            </label>
            <input
              type="text"
              value={formData.cloudinaryApiKey || ''}
              onChange={(e) => setFormData({ ...formData, cloudinaryApiKey: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
            />
          </div>
        </div>
      </div>

      {/* Quick Section Toggles */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-4">
        <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
          <Settings className="w-4 h-4 text-amber-400" />
          <span>Quick Section Visibility Toggles (Show / Hide)</span>
        </h3>
        <p className="text-xs text-slate-400">
          Turn any section on or off. Hidden sections will not appear on the live site.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {[
            { key: 'showHeroSection', label: 'Hero Banner', hint: 'മെയിൻ ഹീറോ ബാനർ' },
            { key: 'showAboutSection', label: 'About Me Section', hint: 'എബൗട്ട് മീ (About Me)' },
            { key: 'showSkillsSection', label: 'Skills & Tools', hint: 'സ്കിൽസ് & സോഫ്റ്റ്‌വെയർ' },
            { key: 'showServicesSection', label: 'Services List', hint: 'സർവീസുകൾ (Services)' },
            { key: 'showProjectsSection', label: 'Projects Portfolio', hint: 'പ്രോജക്ട് വർക്കുകൾ' },
            { key: 'showGallerySection', label: 'Photography Gallery', hint: 'ഫോട്ടോ ഗാലറി' },
            { key: 'showAppsSection', label: 'Apps & Systems', hint: 'ആപ്പുകൾ & സിസ്റ്റംസ്' },
            { key: 'showContactSection', label: 'Contact Form', hint: 'കോൺടാക്ട് ഫോം' },
            { key: 'showSocialSection', label: 'Social Channels', hint: 'സോഷ്യൽ ലിങ്കുകൾ' },
            { key: 'showIntroAnimation', label: 'Intro Animation', hint: 'ഇൻട്രോ അനിമേഷൻ' },
          ].map((item) => {
            const isChecked = (formData as any)[item.key] !== false;
            return (
              <label
                key={item.key}
                className={`p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                  isChecked
                    ? 'bg-white/5 border-amber-400/30'
                    : 'bg-white/[0.02] border-white/5 opacity-50'
                }`}
              >
                <div>
                  <div className="text-xs font-bold text-white">{item.label}</div>
                  <div className="text-[10px] font-mono text-amber-400/75">{item.hint}</div>
                </div>

                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={(e) => setFormData({ ...formData, [item.key]: e.target.checked })}
                  className="w-4 h-4 rounded text-amber-500 accent-amber-500 bg-white/10 cursor-pointer"
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* Global Anti-Theft & Stock Gallery Protection */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>Photography Anti-Theft, Masking & Stock Licensing</span>
          </h3>
          <span className="text-[11px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
            Anti-Download Shield
          </span>
        </div>

        <p className="text-xs text-slate-400 leading-relaxed">
          Protects your gallery images from unauthorized downloads by disabling right-click context menus, image dragging, direct browser file links, and keyboard save hotkeys. Visitors clicking stock-embedded photographs will be directed to your Shutterstock / Adobe Stock pages.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <label className="p-4 rounded-xl border border-white/10 bg-white/5 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.enableGalleryProtection !== false}
              onChange={(e) => setFormData({ ...formData, enableGalleryProtection: e.target.checked })}
              className="w-4 h-4 mt-0.5 rounded text-emerald-500 accent-emerald-500 bg-white/10"
            />
            <div>
              <div className="text-xs font-bold text-white">Enable Anti-Download Mask</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Disables right-click, context menu, and image dragging across the gallery and lightbox.
              </div>
            </div>
          </label>

          <label className="p-4 rounded-xl border border-white/10 bg-white/5 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.enableWatermark || false}
              onChange={(e) => setFormData({ ...formData, enableWatermark: e.target.checked })}
              className="w-4 h-4 mt-0.5 rounded text-amber-500 accent-amber-500 bg-white/10"
            />
            <div>
              <div className="text-xs font-bold text-white">Enable Global Watermark Overlay</div>
              <div className="text-[11px] text-slate-400 mt-0.5">
                Renders a copyright watermark stamp across gallery thumbnails and lightbox view.
              </div>
            </div>
          </label>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
            Global Watermark Text
          </label>
          <input
            type="text"
            value={formData.watermarkText || ''}
            onChange={(e) => setFormData({ ...formData, watermarkText: e.target.value })}
            placeholder="e.g. © UNNI BINDULAL — ALL RIGHTS RESERVED"
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
          />
        </div>
      </div>

      {/* Danger Zone: Reset Data */}
      <div className="p-6 rounded-2xl bg-red-950/20 border border-red-500/20 space-y-4">
        <h3 className="text-sm font-bold text-red-300 font-display flex items-center gap-2">
          <RefreshCw className="w-4 h-4 text-red-400" />
          <span>System Reset & Database Seed</span>
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          If you wish to restore the initial Bahrain demo data (all 6 projects, 6 photography showcases, 18 skills, and 8 services), click below.
        </p>

        <button
          type="button"
          disabled={resetting}
          onClick={handleReset}
          className="px-5 py-2.5 rounded-xl bg-red-600/30 hover:bg-red-600/50 border border-red-500/40 text-red-200 text-xs font-mono transition-all flex items-center gap-2"
        >
          {resetting ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          <span>Restore Original Seed Database</span>
        </button>
      </div>

    </form>
  );
};
