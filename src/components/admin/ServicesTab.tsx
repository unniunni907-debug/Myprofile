import React, { useState } from 'react';
import { Sparkles, Plus, Edit3, Trash2, CheckCircle2, X, Layers, Smartphone, Camera, Video, Sliders } from 'lucide-react';
import { Service } from '../../types';
import { api } from '../../services/api';
import { renderDynamicIcon } from '../../lib/icons';

interface ServicesTabProps {
  services: Service[];
  onServicesChange: (services: Service[]) => void;
}

const availableIcons = [
  'Sparkles', 'Palette', 'Camera', 'Sliders', 'Video', 'Share2', 'Layers', 'Smartphone', 'Monitor', 'Eye'
];

export const ServicesTab: React.FC<ServicesTabProps> = ({ services, onServicesChange }) => {
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [newFeatureInput, setNewFeatureInput] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleCreateNew = () => {
    setEditingService({
      title: '',
      shortDescription: '',
      fullDescription: '',
      iconName: 'Sparkles',
      features: ['High-resolution output', 'Fast turnaround in Bahrain'],
      displayOrder: services.length + 1,
      active: true,
    });
    setIsNew(true);
  };

  const handleEdit = (s: Service) => {
    setEditingService({ ...s });
    setIsNew(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      await api.deleteService(id);
      onServicesChange(services.filter(s => s.id !== id));
      setStatusMessage('Service removed.');
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    }
  };

  const handleAddFeature = () => {
    if (!newFeatureInput.trim() || !editingService) return;
    const current = editingService.features || [];
    setEditingService({ ...editingService, features: [...current, newFeatureInput.trim()] });
    setNewFeatureInput('');
  };

  const handleRemoveFeature = (fIdx: number) => {
    if (!editingService) return;
    setEditingService({
      ...editingService,
      features: (editingService.features || []).filter((_, i) => i !== fIdx)
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService?.title) return;

    setSaving(true);
    try {
      if (isNew) {
        const created = await api.createService(editingService);
        onServicesChange([...services, created]);
        setStatusMessage('Service added!');
      } else {
        const updated = await api.updateService(editingService.id!, editingService);
        onServicesChange(services.map(s => s.id === updated.id ? updated : s));
        setStatusMessage('Service updated!');
      }
      setEditingService(null);
    } catch (err: any) {
      alert('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex items-center justify-between pb-6 border-b border-white/8">
        <div>
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>Creative Services Offerings</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage your service cards, descriptions, feature bullet points, and icons.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add Service</span>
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

      {/* Services Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {services.map((serv) => (
          <div
            key={serv.id}
            className="p-5 rounded-2xl bg-[#111422] border border-white/8 hover:border-white/20 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                  {renderDynamicIcon(serv.iconName || 'Sparkles', { className: 'w-5 h-5' })}
                </div>
                <span className="text-[10px] font-mono text-slate-400">
                  Order: #{serv.displayOrder}
                </span>
              </div>

              <h4 className="text-base font-bold text-white font-display mb-1">
                {serv.title}
              </h4>
              <p className="text-xs text-slate-300 line-clamp-2 mb-3">
                {serv.shortDescription}
              </p>

              {serv.features && (
                <div className="space-y-1 mb-4">
                  {serv.features.slice(0, 3).map((f, i) => (
                    <div key={i} className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-amber-400 shrink-0" />
                      <span className="truncate">{f}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/8 flex items-center justify-end gap-2">
              <button
                onClick={() => handleEdit(serv)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 text-xs font-mono transition-colors"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                onClick={() => handleDelete(serv.id)}
                className="p-1.5 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setEditingService(null)} className="fixed inset-0 bg-black/80 backdrop-blur-md -z-10" />

          <div className="relative w-full max-w-xl bg-[#0e101a] border border-white/12 rounded-3xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-white font-display mb-4">
              {isNew ? 'Create Creative Service' : `Edit: ${editingService.title}`}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Service Title *
                </label>
                <input
                  type="text"
                  required
                  value={editingService.title || ''}
                  onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                  placeholder="e.g. Fine Art Photography"
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Short Card Description *
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingService.shortDescription || ''}
                  onChange={(e) => setEditingService({ ...editingService, shortDescription: e.target.value })}
                  placeholder="Key summary displayed on the card..."
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50 resize-none"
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
                      onClick={() => setEditingService({ ...editingService, iconName: ic })}
                      className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${
                        editingService.iconName === ic
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                          : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      {renderDynamicIcon(ic, { className: 'w-4 h-4' })}
                    </button>
                  ))}
                </div>
              </div>

              {/* Feature Highlights */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Feature Highlights Bullet Points
                </label>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={newFeatureInput}
                    onChange={(e) => setNewFeatureInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddFeature(); } }}
                    placeholder="e.g. RAW color grading included..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono"
                  >
                    Add
                  </button>
                </div>

                <div className="space-y-1.5">
                  {editingService.features?.map((f, idx) => (
                    <div key={idx} className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/5 border border-white/8 text-xs text-slate-300">
                      <span>{f}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-red-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingService(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono uppercase"
                >
                  Save Service
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
