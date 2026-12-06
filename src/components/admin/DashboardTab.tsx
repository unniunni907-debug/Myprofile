import React from 'react';
import { 
  FolderKanban, 
  Camera, 
  Sliders, 
  MessageSquare, 
  Star, 
  CheckCircle, 
  Sparkles, 
  TrendingUp, 
  ArrowUpRight,
  Plus
} from 'lucide-react';
import { Project, GalleryItem, Service, ContactMessage, Skill } from '../../types';

interface DashboardTabProps {
  projects: Project[];
  gallery: GalleryItem[];
  services: Service[];
  skills: Skill[];
  messages: ContactMessage[];
  onNavigateTab: (tab: string) => void;
}

export const DashboardTab: React.FC<DashboardTabProps> = ({
  projects,
  gallery,
  services,
  skills,
  messages,
  onNavigateTab,
}) => {
  const unreadMessages = messages.filter(m => !m.read);
  const featuredProjects = projects.filter(p => p.featured);
  const featuredPhotos = gallery.filter(g => g.featured);

  const stats = [
    { title: 'Total Projects', value: projects.length, icon: FolderKanban, color: 'text-amber-400', tab: 'projects' },
    { title: 'Gallery Photos', value: gallery.length, icon: Camera, color: 'text-sky-400', tab: 'gallery' },
    { title: 'Active Services', value: services.length, icon: Sparkles, color: 'text-emerald-400', tab: 'services' },
    { title: 'Skills Listed', value: skills.length, icon: Sliders, color: 'text-indigo-400', tab: 'skills' },
    { title: 'Total Inquiries', value: messages.length, icon: MessageSquare, color: 'text-amber-300', badge: unreadMessages.length > 0 ? `${unreadMessages.length} unread` : undefined, tab: 'messages' },
  ];

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent border border-amber-400/25 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-400 text-xs font-mono tracking-wider uppercase mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Creative Studio CMS</span>
          </div>
          <h2 className="text-2xl font-bold text-white font-display">
            Welcome to Unni Bindulal Portfolio Manager
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-xl">
            Control your live portfolio, upload high-resolution photographs with Cloudinary, adjust services, and respond to clients across Bahrain.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigateTab('projects')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold font-mono transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Project</span>
          </button>
          <button
            onClick={() => onNavigateTab('gallery')}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-mono border border-white/15 transition-all"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Upload Photos</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((st) => {
          const Icon = st.icon;
          return (
            <div
              key={st.title}
              onClick={() => onNavigateTab(st.tab)}
              className="p-5 rounded-2xl bg-[#111422] border border-white/8 hover:border-amber-400/30 cursor-pointer transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400">{st.title}</span>
                <div className="p-2 rounded-lg bg-white/5 group-hover:bg-amber-500/10 transition-colors">
                  <Icon className={`w-4 h-4 ${st.color}`} />
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className={`text-3xl font-bold font-display ${st.color}`}>
                  {st.value}
                </span>
                {st.badge && (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-amber-500/20 text-amber-300 font-bold">
                    {st.badge}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Two Column Grid: Recent Inquiries & Spotlight Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Recent Inquiries */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#111422] border border-white/8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/8">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-amber-400" />
              <span>Recent Client Inquiries</span>
            </h3>
            <button
              onClick={() => onNavigateTab('messages')}
              className="text-xs font-mono text-amber-400 hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {messages.slice(0, 4).map((msg) => (
              <div
                key={msg.id}
                onClick={() => onNavigateTab('messages')}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  !msg.read
                    ? 'bg-amber-500/10 border-amber-400/30'
                    : 'bg-white/5 border-white/8 hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-white font-display">
                    {msg.name}
                  </span>
                  <span className="text-[10px] font-mono text-slate-400">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="text-[11px] font-mono text-amber-300 mb-1">
                  Service: {msg.service}
                </div>
                <p className="text-xs text-slate-300 line-clamp-1">
                  {msg.message}
                </p>
              </div>
            ))}

            {messages.length === 0 && (
              <div className="text-center py-8 text-xs font-mono text-slate-400">
                No inquiries received yet.
              </div>
            )}
          </div>
        </div>

        {/* Featured Content Spotlight */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-[#111422] border border-white/8 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/8">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              <span>Spotlight Projects</span>
            </h3>
            <span className="text-xs font-mono text-slate-400">{featuredProjects.length} featured</span>
          </div>

          <div className="space-y-3">
            {featuredProjects.slice(0, 3).map((proj) => (
              <div
                key={proj.id}
                className="flex items-center gap-3 p-2.5 rounded-xl bg-white/5 border border-white/8"
              >
                <div className="w-14 h-12 rounded-lg overflow-hidden bg-black/40 shrink-0">
                  <img
                    src={proj.coverImage}
                    alt={proj.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="overflow-hidden flex-1">
                  <h4 className="text-xs font-bold text-white font-display truncate">
                    {proj.title}
                  </h4>
                  <span className="text-[10px] font-mono text-amber-300 uppercase">
                    {proj.category}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-white/8">
            <div className="flex items-center justify-between text-xs font-mono text-slate-400">
              <span>Published Projects:</span>
              <span className="text-white font-bold">{projects.filter(p => p.published).length} / {projects.length}</span>
            </div>
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mt-2">
              <span>Published Photos:</span>
              <span className="text-white font-bold">{gallery.filter(g => g.published).length} / {gallery.length}</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};
