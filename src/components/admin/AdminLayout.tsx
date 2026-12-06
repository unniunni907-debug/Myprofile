import React, { useState } from 'react';
import { 
  LayoutDashboard, 
  User, 
  FolderKanban, 
  Camera, 
  Sliders, 
  Sparkles, 
  Share2, 
  MessageSquare, 
  Settings, 
  LogOut, 
  Eye, 
  Menu, 
  X,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';
import { 
  AdminUser, 
  Profile, 
  Project, 
  GalleryItem, 
  Service, 
  Skill, 
  SocialLink, 
  ContactMessage, 
  SiteSettings 
} from '../../types';
import { DashboardTab } from './DashboardTab';
import { ProfileTab } from './ProfileTab';
import { ProjectsTab } from './ProjectsTab';
import { GalleryTab } from './GalleryTab';
import { SkillsTab } from './SkillsTab';
import { ServicesTab } from './ServicesTab';
import { SocialTab } from './SocialTab';
import { MessagesTab } from './MessagesTab';
import { SettingsTab } from './SettingsTab';
import { SectionsTab } from './SectionsTab';

interface AdminLayoutProps {
  user: AdminUser;
  profile: Profile;
  projects: Project[];
  gallery: GalleryItem[];
  services: Service[];
  skills: Skill[];
  socialLinks: SocialLink[];
  messages: ContactMessage[];
  settings: SiteSettings;
  onLogout: () => void;
  onCloseAdmin: () => void;
  onProfileUpdate: (p: Profile) => void;
  onProjectsChange: (p: Project[]) => void;
  onGalleryChange: (g: GalleryItem[]) => void;
  onServicesChange: (s: Service[]) => void;
  onSkillsChange: (sk: Skill[]) => void;
  onSocialLinksChange: (sl: SocialLink[]) => void;
  onMessagesChange: (m: ContactMessage[]) => void;
  onSettingsChange: (st: SiteSettings) => void;
  onFullReset: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  user,
  profile,
  projects,
  gallery,
  services,
  skills,
  socialLinks,
  messages,
  settings,
  onLogout,
  onCloseAdmin,
  onProfileUpdate,
  onProjectsChange,
  onGalleryChange,
  onServicesChange,
  onSkillsChange,
  onSocialLinksChange,
  onMessagesChange,
  onSettingsChange,
  onFullReset,
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const unreadCount = messages.filter(m => !m.read).length;

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'sections', label: 'Sections Visibility', icon: Eye },
    { id: 'profile', label: 'Profile & Bio', icon: User },
    { id: 'projects', label: 'Projects Work', icon: FolderKanban, count: projects.length },
    { id: 'gallery', label: 'Photo Gallery', icon: Camera, count: gallery.length },
    { id: 'skills', label: 'Skills & Tools', icon: Sliders, count: skills.length },
    { id: 'services', label: 'Services', icon: Sparkles, count: services.length },
    { id: 'social', label: 'Social Channels', icon: Share2, count: socialLinks.length },
    { id: 'messages', label: 'Client Inquiries', icon: MessageSquare, badge: unreadCount > 0 ? unreadCount : undefined },
    { id: 'settings', label: 'Site Settings', icon: Settings },
  ];

  return (
    <div className="fixed inset-0 z-50 flex bg-[#07080c] text-slate-100 overflow-hidden font-sans">
      
      {/* Sidebar Desktop */}
      <aside className="hidden lg:flex flex-col w-64 bg-[#0a0c14] border-r border-white/8 shrink-0">
        {/* Brand Header */}
        <div className="p-6 border-b border-white/8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-300 p-[1px] flex items-center justify-center">
              <div className="w-full h-full bg-[#0d0f17] rounded-[11px] flex items-center justify-center font-display font-black text-amber-400 text-xs">
                UB
              </div>
            </div>
            <div>
              <h1 className="text-sm font-bold text-white font-display">Unni Bindulal</h1>
              <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest block">Studio CMS</span>
            </div>
          </div>
        </div>

        {/* Navigation items */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-1.5 custom-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono tracking-wide transition-all ${
                  isActive
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-lg shadow-amber-500/20'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </div>

                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    isActive ? 'bg-slate-950 text-amber-400' : 'bg-amber-500/20 text-amber-300'
                  }`}>
                    {item.badge}
                  </span>
                )}

                {item.count !== undefined && item.badge === undefined && (
                  <span className={`text-[10px] opacity-60 ${isActive ? 'text-slate-900' : 'text-slate-400'}`}>
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-white/8 space-y-2">
          <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-400 font-bold text-xs">
              {user.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <div className="text-xs font-bold text-white truncate">{user.name}</div>
              <div className="text-[10px] font-mono text-slate-400 truncate">{user.email}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={onCloseAdmin}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-mono transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Preview</span>
            </button>
            <button
              onClick={onLogout}
              className="flex items-center justify-center p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#07080c]">
        
        {/* Top Header Bar */}
        <header className="h-16 px-6 border-b border-white/8 flex items-center justify-between bg-[#0a0c14]/80 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 text-slate-300 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm font-bold text-white font-display uppercase tracking-wider">
              {navItems.find(i => i.id === activeTab)?.label}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onCloseAdmin}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/10 border border-amber-400/30 text-amber-300 hover:bg-amber-500/20 text-xs font-mono transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Public Website</span>
            </button>
          </div>
        </header>

        {/* Content View Container */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-8 custom-scrollbar">
          {activeTab === 'dashboard' && (
            <DashboardTab
              projects={projects}
              gallery={gallery}
              services={services}
              skills={skills}
              messages={messages}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'sections' && (
            <SectionsTab
              settings={settings}
              onSettingsChange={onSettingsChange}
              counts={{
                projects: projects.length,
                photos: gallery.length,
                skills: skills.length,
                services: services.length,
                social: socialLinks.length,
              }}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileTab
              profile={profile}
              onUpdate={onProfileUpdate}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsTab
              projects={projects}
              onProjectsChange={onProjectsChange}
            />
          )}

          {activeTab === 'gallery' && (
            <GalleryTab
              gallery={gallery}
              onGalleryChange={onGalleryChange}
            />
          )}

          {activeTab === 'skills' && (
            <SkillsTab
              skills={skills}
              onSkillsChange={onSkillsChange}
            />
          )}

          {activeTab === 'services' && (
            <ServicesTab
              services={services}
              onServicesChange={onServicesChange}
            />
          )}

          {activeTab === 'social' && (
            <SocialTab
              socialLinks={socialLinks}
              onSocialLinksChange={onSocialLinksChange}
            />
          )}

          {activeTab === 'messages' && (
            <MessagesTab
              messages={messages}
              onMessagesChange={onMessagesChange}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsTab
              settings={settings}
              onSettingsChange={onSettingsChange}
              onFullReset={onFullReset}
            />
          )}
        </main>

      </div>

      {/* Mobile Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <div className="relative w-64 bg-[#0a0c14] border-r border-white/10 flex flex-col z-10">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="font-bold text-white text-sm font-display">Unni Bindulal CMS</span>
              <button onClick={() => setMobileSidebarOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-mono ${
                      isActive ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                  </button>
                );
              })}
            </nav>

            <div className="p-4 border-t border-white/10">
              <button
                onClick={onLogout}
                className="w-full py-2.5 rounded-xl bg-red-500/10 text-red-400 text-xs font-mono"
              >
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
