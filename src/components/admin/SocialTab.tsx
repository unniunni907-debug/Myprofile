import React, { useState } from 'react';
import { Share2, Plus, Edit3, Trash2, Save, X, CheckCircle2, ExternalLink } from 'lucide-react';
import { SocialLink } from '../../types';
import { api } from '../../services/api';
import { renderDynamicIcon } from '../../lib/icons';

interface SocialTabProps {
  socialLinks: SocialLink[];
  onSocialLinksChange: (links: SocialLink[]) => void;
}

const availableIcons = [
  'Instagram', 'Share2', 'Youtube', 'Linkedin', 'Facebook', 'Globe', 'Twitter', 'Github', 'Sparkles'
];

export const SocialTab: React.FC<SocialTabProps> = ({ socialLinks, onSocialLinksChange }) => {
  const [editingLink, setEditingLink] = useState<Partial<SocialLink> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleCreateNew = () => {
    setEditingLink({
      platform: '',
      url: '',
      username: '',
      iconName: 'Instagram',
      active: true,
      displayOrder: socialLinks.length + 1,
    });
    setIsNew(true);
  };

  const handleEdit = (link: SocialLink) => {
    setEditingLink({ ...link });
    setIsNew(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this social link?')) return;
    try {
      await api.deleteSocialLink(id);
      onSocialLinksChange(socialLinks.filter(l => l.id !== id));
      setStatusMessage('Social link removed.');
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingLink?.platform || !editingLink?.url) return;

    setSaving(true);
    try {
      if (isNew) {
        const created = await api.createSocialLink(editingLink);
        onSocialLinksChange([...socialLinks, created]);
        setStatusMessage('Social link added!');
      } else {
        const updated = await api.updateSocialLink(editingLink.id!, editingLink);
        onSocialLinksChange(socialLinks.map(l => l.id === updated.id ? updated : l));
        setStatusMessage('Social link updated!');
      }
      setEditingLink(null);
    } catch (err: any) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex items-center justify-between pb-6 border-b border-white/8">
        <div>
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <Share2 className="w-5 h-5 text-amber-400" />
            <span>Social Media Channels</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage your public links to Instagram, Behance, YouTube, WhatsApp, and LinkedIn.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Social Channel</span>
        </button>
      </div>

      {statusMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
          <button onClick={() => setStatusMessage(null)} className="text-emerald-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {socialLinks.map((link) => (
          <div
            key={link.id}
            className="p-4 rounded-2xl bg-[#111422] border border-white/8 hover:border-white/20 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
                {renderDynamicIcon(link.iconName || 'Share2', { className: 'w-5 h-5' })}
              </div>
              <div className="overflow-hidden">
                <h4 className="text-sm font-bold text-white font-display">
                  {link.platform}
                </h4>
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] font-mono text-slate-400 hover:text-amber-300 transition-colors truncate block"
                >
                  {link.username || link.url}
                </a>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                onClick={() => handleEdit(link)}
                className="p-1.5 rounded-lg text-amber-300 hover:bg-amber-500/20 transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => handleDelete(link.id)}
                className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {editingLink && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setEditingLink(null)} className="fixed inset-0 bg-black/80 backdrop-blur-md -z-10" />

          <div className="relative w-full max-w-md bg-[#0e101a] border border-white/12 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white font-display mb-4">
              {isNew ? 'Add Social Channel' : `Edit: ${editingLink.platform}`}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Platform Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingLink.platform || ''}
                  onChange={(e) => setEditingLink({ ...editingLink, platform: e.target.value })}
                  placeholder="e.g. Instagram"
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Direct Profile URL *
                </label>
                <input
                  type="url"
                  required
                  value={editingLink.url || ''}
                  onChange={(e) => setEditingLink({ ...editingLink, url: e.target.value })}
                  placeholder="https://instagram.com/..."
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Handle / Username Label
                </label>
                <input
                  type="text"
                  value={editingLink.username || ''}
                  onChange={(e) => setEditingLink({ ...editingLink, username: e.target.value })}
                  placeholder="@unnibindulal"
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Icon Visual
                </label>
                <div className="flex flex-wrap gap-2">
                  {availableIcons.map((ic) => (
                    <button
                      key={ic}
                      type="button"
                      onClick={() => setEditingLink({ ...editingLink, iconName: ic })}
                      className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${
                        editingLink.iconName === ic
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {renderDynamicIcon(ic, { className: 'w-4 h-4' })}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingLink(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono uppercase"
                >
                  Save Channel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
