import React, { useState } from 'react';
import { 
  Save, 
  Upload, 
  User, 
  MapPin, 
  Mail, 
  Phone, 
  MessageSquare, 
  Camera, 
  Sparkles, 
  Loader2, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { Profile } from '../../types';
import { api } from '../../services/api';

interface ProfileTabProps {
  profile: Profile;
  onUpdate: (updated: Profile) => void;
}

export const ProfileTab: React.FC<ProfileTabProps> = ({ profile, onUpdate }) => {
  const [formData, setFormData] = useState<Profile>({ ...profile });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);

    try {
      const res = await api.updateProfile(formData);
      onUpdate(res);
      setStatusMessage({ type: 'success', text: 'Profile updated successfully and synced with public website!' });
    } catch (err: any) {
      setStatusMessage({ type: 'error', text: err.message || 'Failed to save profile' });
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setStatusMessage(null);

    try {
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const base64 = reader.result as string;
          const uploadRes = await api.uploadToCloudinary(base64, 'unni_profile');
          setFormData(prev => ({ ...prev, profileImage: uploadRes.secure_url }));
          setStatusMessage({ 
            type: 'success', 
            text: uploadRes.isDirectCloudinary 
              ? 'Profile photo uploaded to Cloudinary!' 
              : 'Profile photo updated locally!' 
          });
        } catch (err: any) {
          setStatusMessage({ type: 'error', text: 'Upload failed: ' + err.message });
        } finally {
          setUploading(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setUploading(false);
      setStatusMessage({ type: 'error', text: 'File read error: ' + err.message });
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-8 max-w-4xl">
      
      {/* Top Header & Save Button */}
      <div className="flex items-center justify-between pb-6 border-b border-white/8">
        <div>
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <User className="w-5 h-5 text-amber-400" />
            <span>Profile & Persona Management</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Update your personal bio, titles, statistics, location in Bahrain, and profile photo.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20 disabled:opacity-50"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          <span>Save Changes</span>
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

      {/* Profile Photo & Basic Identity */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-6">
        <h3 className="text-sm font-bold text-white font-display">
          Profile Photo & Display
        </h3>

        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="relative w-28 h-28 rounded-2xl overflow-hidden bg-black/40 border border-white/10 shrink-0">
            <img
              src={formData.profileImage}
              alt={formData.name}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            {uploading && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                <Loader2 className="w-6 h-6 animate-spin text-amber-400" />
              </div>
            )}
          </div>

          <div className="space-y-2 w-full">
            <div className="flex flex-wrap items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono border border-white/15 cursor-pointer transition-all">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload New Image</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>

              <span className="text-[11px] font-mono text-slate-400">
                Supports Cloudinary automatic WebP optimization.
              </span>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">
                Or Direct Image URL
              </label>
              <input
                type="url"
                value={formData.profileImage}
                onChange={(e) => setFormData({ ...formData, profileImage: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Names & Titles */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-4">
        <h3 className="text-sm font-bold text-white font-display">
          Personal Titles & Headlines
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Professional Title
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
            Subtitle (Professions Divider)
          </label>
          <input
            type="text"
            value={formData.subtitle}
            onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
            Short Hero Bio
          </label>
          <textarea
            rows={2}
            value={formData.bio}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50 resize-none"
          />
        </div>

        <div>
          <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
            Detailed About Me Narrative
          </label>
          <textarea
            rows={4}
            value={formData.detailedBio || ''}
            onChange={(e) => setFormData({ ...formData, detailedBio: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50 resize-none"
          />
        </div>
      </div>

      {/* Location & Contact Channels */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-4">
        <h3 className="text-sm font-bold text-white font-display">
          Contact Channels & Location
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Public Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Phone Number
            </label>
            <input
              type="text"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              WhatsApp Link Number
            </label>
            <input
              type="text"
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
            />
          </div>
        </div>
      </div>

      {/* Statistics Counters */}
      <div className="p-6 rounded-2xl bg-[#111422] border border-white/8 space-y-4">
        <h3 className="text-sm font-bold text-white font-display">
          Animated Statistics Counters
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Photography Years
            </label>
            <input
              type="number"
              value={formData.photographyYears}
              onChange={(e) => setFormData({ ...formData, photographyYears: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Creative Projects
            </label>
            <input
              type="number"
              value={formData.completedProjects}
              onChange={(e) => setFormData({ ...formData, completedProjects: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Years Experience
            </label>
            <input
              type="number"
              value={formData.yearsExperience}
              onChange={(e) => setFormData({ ...formData, yearsExperience: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-mono"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase text-slate-400 mb-1">
              Clients Count
            </label>
            <input
              type="number"
              value={formData.clientsCount}
              onChange={(e) => setFormData({ ...formData, clientsCount: Number(e.target.value) })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm font-mono"
            />
          </div>
        </div>
      </div>

    </form>
  );
};
