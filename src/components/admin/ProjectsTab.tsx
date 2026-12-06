import React, { useState } from 'react';
import { 
  FolderKanban, 
  Plus, 
  Edit3, 
  Trash2, 
  Copy, 
  Star, 
  Eye, 
  EyeOff, 
  Upload, 
  ExternalLink, 
  Loader2, 
  CheckCircle2, 
  AlertCircle,
  X,
  Layers,
  Calendar,
  User,
  Video,
  ArrowUpDown
} from 'lucide-react';
import { Project, CategoryType, ProjectImage } from '../../types';
import { api } from '../../services/api';

interface ProjectsTabProps {
  projects: Project[];
  onProjectsChange: (projects: Project[]) => void;
}

const categories: CategoryType[] = [
  'Graphic Design',
  'Photography',
  'Photo Editing',
  'Video Editing',
  'App Development',
  'UI Design',
  'Branding',
];

export const ProjectsTab: React.FC<ProjectsTabProps> = ({ projects, onProjectsChange }) => {
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [newToolInput, setNewToolInput] = useState('');

  const handleCreateNew = () => {
    setEditingProject({
      title: '',
      category: 'Graphic Design',
      description: '',
      longDescription: '',
      coverImage: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1000&auto=format&fit=crop&q=80',
      galleryImages: [],
      videoUrl: '',
      tools: ['Photoshop', 'Illustrator'],
      projectDate: `${new Date().getFullYear()}`,
      client: '',
      externalUrl: '',
      githubUrl: '',
      featured: false,
      published: true,
      displayOrder: projects.length + 1,
    });
    setIsNew(true);
  };

  const handleEdit = (p: Project) => {
    setEditingProject({ ...p });
    setIsNew(false);
  };

  const handleDuplicate = async (p: Project) => {
    try {
      const duplicated = await api.createProject({
        ...p,
        id: undefined,
        title: `${p.title} (Copy)`,
        createdAt: new Date().toISOString(),
      });
      onProjectsChange([duplicated, ...projects]);
      setStatusMessage('Project duplicated successfully!');
    } catch (err: any) {
      alert('Error duplicating: ' + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this project permanently?')) return;
    try {
      await api.deleteProject(id);
      onProjectsChange(projects.filter(p => p.id !== id));
      setStatusMessage('Project deleted successfully.');
    } catch (err: any) {
      alert('Error deleting: ' + err.message);
    }
  };

  const handleTogglePublished = async (p: Project) => {
    try {
      const updated = await api.updateProject(p.id, { published: !p.published });
      onProjectsChange(projects.map(item => item.id === p.id ? updated : item));
    } catch (err: any) {
      alert('Error updating: ' + err.message);
    }
  };

  const handleToggleFeatured = async (p: Project) => {
    try {
      const updated = await api.updateProject(p.id, { featured: !p.featured });
      onProjectsChange(projects.map(item => item.id === p.id ? updated : item));
    } catch (err: any) {
      alert('Error updating: ' + err.message);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProject) return;

    setUploading(true);
    try {
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;
        const uploadRes = await api.uploadToCloudinary(base64, 'unni_projects');
        setEditingProject(prev => prev ? { ...prev, coverImage: uploadRes.secure_url } : null);
        setUploading(false);
      };
      reader.readAsDataURL(file);
    } catch (err: any) {
      setUploading(false);
      alert('Upload failed: ' + err.message);
    }
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !editingProject) return;

    setUploading(true);
    try {
      const newImages: ProjectImage[] = [...(editingProject.galleryImages || [])];

      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const base64 = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });

        const uploadRes = await api.uploadToCloudinary(base64, 'unni_projects');
        newImages.push({
          id: `img-${Date.now()}-${i}`,
          cloudinaryUrl: uploadRes.secure_url,
          cloudinaryPublicId: uploadRes.public_id,
          caption: file.name.replace(/\.[^/.]+$/, ''),
          displayOrder: newImages.length + 1,
        });
      }

      setEditingProject(prev => prev ? { ...prev, galleryImages: newImages } : null);
      setUploading(false);
    } catch (err: any) {
      setUploading(false);
      alert('Upload failed: ' + err.message);
    }
  };

  const handleAddTool = () => {
    if (!newToolInput.trim() || !editingProject) return;
    const currentTools = editingProject.tools || [];
    if (!currentTools.includes(newToolInput.trim())) {
      setEditingProject({
        ...editingProject,
        tools: [...currentTools, newToolInput.trim()]
      });
    }
    setNewToolInput('');
  };

  const handleRemoveTool = (toolToRemove: string) => {
    if (!editingProject) return;
    setEditingProject({
      ...editingProject,
      tools: (editingProject.tools || []).filter(t => t !== toolToRemove)
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?.title) {
      alert('Title is required');
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        const created = await api.createProject(editingProject);
        onProjectsChange([created, ...projects]);
        setStatusMessage('Project created successfully!');
      } else {
        const updated = await api.updateProject(editingProject.id!, editingProject);
        onProjectsChange(projects.map(p => p.id === updated.id ? updated : p));
        setStatusMessage('Project updated successfully!');
      }
      setEditingProject(null);
    } catch (err: any) {
      alert('Error saving project: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/8">
        <div>
          <h2 className="text-xl font-bold text-white font-display flex items-center gap-2">
            <FolderKanban className="w-5 h-5 text-amber-400" />
            <span>Portfolio Projects Management</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Manage your design, photography, video editing, and app projects shown on the public website.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all shadow-lg shadow-amber-500/20"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Project</span>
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

      {/* Projects List Table */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {projects.map((proj) => (
          <div
            key={proj.id}
            className="p-5 rounded-2xl bg-[#111422] border border-white/8 hover:border-white/20 transition-all flex flex-col justify-between group"
          >
            <div>
              {/* Cover Thumbnail */}
              <div className="relative aspect-video w-full rounded-xl overflow-hidden bg-black/40 mb-3 border border-white/8">
                <img
                  src={proj.coverImage}
                  alt={proj.title}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
                
                {/* Status Badges */}
                <div className="absolute top-2 left-2 flex items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono uppercase bg-black/70 backdrop-blur-md text-amber-300 border border-white/10 font-semibold">
                    {proj.category}
                  </span>
                  {proj.featured && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500 text-slate-950 font-bold flex items-center gap-1">
                      <Star className="w-2.5 h-2.5 fill-current" />
                      <span>Featured</span>
                    </span>
                  )}
                </div>

                <div className="absolute top-2 right-2">
                  <button
                    onClick={() => handleTogglePublished(proj)}
                    className={`p-1.5 rounded-lg text-xs backdrop-blur-md transition-colors ${
                      proj.published 
                        ? 'bg-emerald-500/80 text-white' 
                        : 'bg-slate-700/80 text-slate-300'
                    }`}
                    title={proj.published ? 'Published (Click to unpublish)' : 'Unpublished (Click to publish)'}
                  >
                    {proj.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Title & Description */}
              <h3 className="text-sm font-bold text-white font-display line-clamp-1 mb-1">
                {proj.title}
              </h3>
              <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed mb-3">
                {proj.description}
              </p>

              {/* Tools */}
              <div className="flex flex-wrap gap-1 mb-4">
                {proj.tools?.slice(0, 3).map((t, idx) => (
                  <span key={idx} className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-slate-300">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            {/* Actions Bar */}
            <div className="pt-3 border-t border-white/8 flex items-center justify-between">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => handleToggleFeatured(proj)}
                  className={`p-2 rounded-lg text-xs transition-colors ${
                    proj.featured ? 'text-amber-400 bg-amber-500/10' : 'text-slate-400 hover:text-white bg-white/5'
                  }`}
                  title={proj.featured ? 'Remove from Featured' : 'Mark as Featured'}
                >
                  <Star className={`w-3.5 h-3.5 ${proj.featured ? 'fill-current' : ''}`} />
                </button>

                <button
                  onClick={() => handleDuplicate(proj)}
                  className="p-2 rounded-lg text-xs text-slate-400 hover:text-white bg-white/5 transition-colors"
                  title="Duplicate Project"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleEdit(proj)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 text-xs font-mono transition-colors"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                <button
                  onClick={() => handleDelete(proj.id)}
                  className="p-1.5 rounded-lg text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-colors"
                  title="Delete Project"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Modal */}
      {editingProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            onClick={() => setEditingProject(null)}
            className="fixed inset-0 bg-black/80 backdrop-blur-md -z-10" 
          />

          <div className="relative w-full max-w-3xl bg-[#0e101a] border border-white/12 rounded-3xl p-6 sm:p-8 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
              <h3 className="text-lg font-bold text-white font-display">
                {isNew ? 'Create New Portfolio Project' : `Edit: ${editingProject.title}`}
              </h3>
              <button
                onClick={() => setEditingProject(null)}
                className="p-2 rounded-full bg-white/5 text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProject} className="space-y-5">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Project Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={editingProject.title || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Category *
                  </label>
                  <select
                    value={editingProject.category || 'Graphic Design'}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value as CategoryType })}
                    className="w-full px-3.5 py-2 rounded-xl bg-[#141726] border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50"
                  >
                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>

              {/* Cover Image Upload & Cloudinary */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Cover Image
                </label>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-14 rounded-lg overflow-hidden bg-black/40 border border-white/10 shrink-0">
                    <img
                      src={editingProject.coverImage}
                      alt="Cover"
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="flex-1 flex flex-wrap items-center gap-2">
                    <label className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono border border-white/15 cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploading ? 'Uploading...' : 'Upload Cover'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                    </label>

                    <input
                      type="url"
                      value={editingProject.coverImage || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, coverImage: e.target.value })}
                      placeholder="Or Image URL"
                      className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                    />
                  </div>
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Short Description (Card Summary)
                </label>
                <textarea
                  rows={2}
                  required
                  value={editingProject.description || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50 resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Full Project Case Study Narrative
                </label>
                <textarea
                  rows={4}
                  value={editingProject.longDescription || ''}
                  onChange={(e) => setEditingProject({ ...editingProject, longDescription: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm focus:outline-none focus:border-amber-400/50 resize-none"
                />
              </div>

              {/* Tools Tag Manager */}
              <div>
                <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                  Tools & Software Used
                </label>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={newToolInput}
                    onChange={(e) => setNewToolInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddTool(); } }}
                    placeholder="e.g. Photoshop, Sony A7 IV, Figma..."
                    className="flex-1 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                  />
                  <button
                    type="button"
                    onClick={handleAddTool}
                    className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono"
                  >
                    Add Tool
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {editingProject.tools?.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-400/25 text-amber-300 text-xs font-mono"
                    >
                      <span>{t}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTool(t)}
                        className="text-amber-400 hover:text-white"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Metadata Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Client Name
                  </label>
                  <input
                    type="text"
                    value={editingProject.client || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, client: e.target.value })}
                    placeholder="e.g. Aura Boutique Bahrain"
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Project Date / Year
                  </label>
                  <input
                    type="text"
                    value={editingProject.projectDate || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, projectDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    Video URL (YouTube/Vimeo)
                  </label>
                  <input
                    type="url"
                    value={editingProject.videoUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/..."
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                  />
                </div>
              </div>

              {/* External Links */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    External Project Link
                  </label>
                  <input
                    type="url"
                    value={editingProject.externalUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, externalUrl: e.target.value })}
                    placeholder="https://behance.net/..."
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono uppercase text-slate-300 mb-1">
                    GitHub / Source Link
                  </label>
                  <input
                    type="url"
                    value={editingProject.githubUrl || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, githubUrl: e.target.value })}
                    placeholder="https://github.com/..."
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-xs font-mono focus:outline-none focus:border-amber-400/50"
                  />
                </div>
              </div>

              {/* Gallery Images Upload */}
              <div className="p-4 rounded-xl bg-white/5 border border-white/8 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-white font-display">
                    Project Gallery Slideshow Images
                  </label>
                  <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 text-slate-950 text-xs font-bold font-mono cursor-pointer">
                    <Upload className="w-3 h-3" />
                    <span>Upload Images</span>
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleGalleryImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {editingProject.galleryImages?.map((img, idx) => (
                    <div key={idx} className="relative aspect-video rounded-lg overflow-hidden bg-black/40 border border-white/10 group">
                      <img
                        src={img.cloudinaryUrl}
                        alt="Gallery slide"
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const updated = editingProject.galleryImages?.filter((_, i) => i !== idx);
                          setEditingProject({ ...editingProject, galleryImages: updated });
                        }}
                        className="absolute top-1 right-1 p-1 rounded-full bg-red-600/90 text-white opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Toggles */}
              <div className="flex items-center gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProject.featured || false}
                    onChange={(e) => setEditingProject({ ...editingProject, featured: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 bg-white/5 border-white/10"
                  />
                  <span>Mark as Featured</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-mono text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingProject.published !== false}
                    onChange={(e) => setEditingProject({ ...editingProject, published: e.target.checked })}
                    className="w-4 h-4 rounded text-amber-500 bg-white/5 border-white/10"
                  />
                  <span>Publish Immediately</span>
                </label>
              </div>

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="px-5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-mono"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs font-mono tracking-wider uppercase transition-all"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                  <span>Save Project</span>
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

    </div>
  );
};
