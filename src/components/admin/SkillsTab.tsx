import React, { useState } from 'react';
import { Sliders, Plus, Edit3, Trash2, Save, X, CheckCircle2, Sparkles } from 'lucide-react';
import { Skill } from '../../types';
import { api } from '../../services/api';
import { renderDynamicIcon } from '../../lib/icons';

interface SkillsTabProps {
  skills: Skill[];
  onSkillsChange: (skills: Skill[]) => void;
}

const skillCategories = [
  'Graphic Design',
  'Photography',
  'Photo Editing',
  'Video Editing',
  'App Building',
];

const availableIcons = [
  'Layers', 'Camera', 'Sliders', 'Video', 'Smartphone', 'Sparkles', 'Palette', 'PenTool', 'Monitor', 'Film'
];

export const SkillsTab: React.FC<SkillsTabProps> = ({ skills, onSkillsChange }) => {
  const [editingSkill, setEditingSkill] = useState<Partial<Skill> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const handleCreateNew = () => {
    setEditingSkill({
      name: '',
      percentage: 85,
      category: 'Graphic Design',
      iconName: 'Layers',
      displayOrder: skills.length + 1,
    });
    setIsNew(true);
  };

  const handleEdit = (s: Skill) => {
    setEditingSkill({ ...s });
    setIsNew(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this skill?')) return;
    try {
      await api.deleteSkill(id);
      onSkillsChange(skills.filter(s => s.id !== id));
      setStatusMessage('Skill deleted successfully.');
    } catch (err: any) {
      alert('Delete failed: ' + err.message);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSkill?.name) return;

    setSaving(true);
    try {
      if (isNew) {
        const created = await api.createSkill(editingSkill);
        onSkillsChange([...skills, created]);
        setStatusMessage('Skill created successfully!');
      } else {
        const updated = await api.updateSkill(editingSkill.id!, editingSkill);
        onSkillsChange(skills.map(s => s.id === updated.id ? updated : s));
        setStatusMessage('Skill updated successfully!');
      }
      setEditingSkill(null);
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
            <Sliders className="w-5 h-5 text-amber-400" />
            <span>Skills & Tools Proficiency</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Edit software capabilities, mastery percentages, categories, and icons.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Skill</span>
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

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {skills.map((s) => (
          <div
            key={s.id}
            className="p-4 rounded-2xl bg-[#111422] border border-white/8 hover:border-white/20 transition-all flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
                {renderDynamicIcon(s.iconName || 'Layers', { className: 'w-5 h-5' })}
              </div>
              <div>
                <h4 className="text-sm font-bold text-white font-display">
                  {s.name}
                </h4>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    {s.category}
                  </span>
                  <span className="text-[11px] font-mono font-bold text-amber-300">
                    {s.percentage}%
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => handleEdit(s)}
                className="p-2 rounded-lg text-amber-300 hover:bg-amber-500/20 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(s.id)}
                className="p-2 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal */}
      {editingSkill && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setEditingSkill(null)} className="fixed inset-0 bg-black/80 backdrop-blur-md -z-10" />

          <div className="relative w-full max-w-md bg-[#0e101a] border border-white/12 rounded-3xl p-6 shadow-2xl">
            <h3 className="text-base font-bold text-white font-display mb-4">
              {isNew ? 'Create Skill' : `Edit: ${editingSkill.name}`}
            </h3>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Skill / Tool Name *
                </label>
                <input
                  type="text"
                  required
                  value={editingSkill.name || ''}
                  onChange={(e) => setEditingSkill({ ...editingSkill, name: e.target.value })}
                  placeholder="e.g. Adobe Lightroom"
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Category *
                </label>
                <select
                  value={editingSkill.category || 'Graphic Design'}
                  onChange={(e) => setEditingSkill({ ...editingSkill, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-[#141726] border border-white/10 text-white text-xs"
                >
                  {skillCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[11px] font-mono uppercase text-slate-300">
                    Proficiency Percentage
                  </label>
                  <span className="text-xs font-mono font-bold text-amber-300">
                    {editingSkill.percentage}%
                  </span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="100"
                  value={editingSkill.percentage || 85}
                  onChange={(e) => setEditingSkill({ ...editingSkill, percentage: Number(e.target.value) })}
                  className="w-full accent-amber-500"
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
                      onClick={() => setEditingSkill({ ...editingSkill, iconName: ic })}
                      className={`p-2.5 rounded-xl border flex items-center justify-center transition-all ${
                        editingSkill.iconName === ic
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
                  onClick={() => setEditingSkill(null)}
                  className="px-4 py-2 rounded-xl bg-white/5 text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono uppercase"
                >
                  Save Skill
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
