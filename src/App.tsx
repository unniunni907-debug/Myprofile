import React, { useState, useEffect } from 'react';
import { 
  Profile, 
  Project, 
  GalleryItem, 
  Service, 
  Skill, 
  SocialLink, 
  ContactMessage, 
  SiteSettings, 
  AdminUser 
} from './types';
import { api, setAuthToken } from './services/api';
import { initialProfile, initialProjects, initialGallery, initialServices, initialSkills, initialSocialLinks, initialSettings } from './data/initialData';

import { CustomCursor } from './components/CustomCursor';
import { CinematicIntro } from './components/CinematicIntro';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { SkillsSection } from './components/SkillsSection';
import { ServicesSection } from './components/ServicesSection';
import { FeaturedWorkSection } from './components/FeaturedWorkSection';
import { PhotographyGallery } from './components/PhotographyGallery';
import { AppsSection } from './components/AppsSection';
import { ContactSection } from './components/ContactSection';
import { SocialSection } from './components/SocialSection';
import { Footer } from './components/Footer';
import { ProjectModal } from './components/ProjectModal';
import { Lightbox } from './components/Lightbox';
import { AdminLogin } from './components/admin/AdminLogin';
import { AdminLayout } from './components/admin/AdminLayout';

export default function App() {
  // Intro Sequence State
  const [introCompleted, setIntroCompleted] = useState(() => {
    return sessionStorage.getItem('unni_intro_viewed') === 'true';
  });

  // Core Data State
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [services, setServices] = useState<Service[]>(initialServices);
  const [skills, setSkills] = useState<Skill[]>(initialSkills);
  const [socialLinks, setSocialLinks] = useState<SocialLink[]>(initialSocialLinks);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(initialSettings);
  const [dataLoaded, setDataLoaded] = useState(false);

  // Modals & Overlay States
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryItem | null>(null);
  const [selectedServicePreset, setSelectedServicePreset] = useState<string>('Photography');

  // Admin CMS State (kept strictly in JS/React memory)
  const [adminUser, setAdminUser] = useState<AdminUser | null>(null);
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  // Fetch live state from API on initial load
  const loadPortfolioData = async () => {
    try {
      const data = await api.getFullState();
      setProfile(data.profile);
      setProjects(data.projects);
      setGallery(data.gallery);
      setServices(data.services);
      setSkills(data.skills);
      setSocialLinks(data.socialLinks);
      setMessages(data.messages || []);
      setSettings(data.settings);
      setDataLoaded(true);
    } catch (err) {
      console.warn('Backend loading fallback to initial data:', err);
      setDataLoaded(true);
    }
  };

  useEffect(() => {
    loadPortfolioData();
  }, []);

  const handleIntroComplete = () => {
    sessionStorage.setItem('unni_intro_viewed', 'true');
    setIntroCompleted(true);
  };

  const handleAdminSuccess = async (user: AdminUser) => {
    setAuthToken(user.token);
    setAdminUser(user);
    setShowAdminLogin(false);
    setShowAdminPanel(true);
    try {
      const [allProjects, allGallery, allSkills, allServices, allSocial, inboxMessages, fullSettings] = await Promise.all([
        api.getProjects(true),
        api.getGallery(true),
        api.getSkills(),
        api.getServices(),
        api.getSocialLinks(),
        api.getMessages(),
        api.getSettings(),
      ]);
      setProjects(allProjects);
      setGallery(allGallery);
      setSkills(allSkills);
      setServices(allServices);
      setSocialLinks(allSocial);
      setMessages(inboxMessages);
      setSettings(fullSettings);
    } catch {
      loadPortfolioData();
    }
  };

  const handleAdminLogout = () => {
    setAuthToken(null);
    setAdminUser(null);
    setMessages([]);
    setShowAdminPanel(false);
  };

  const handleOpenAdminPortal = () => {
    if (adminUser) {
      setShowAdminPanel(true);
    } else {
      setShowAdminLogin(true);
    }
  };

  // Published & Active Filter for Public View
  const publicProjects = projects.filter(p => p.published !== false);
  const publicGallery = gallery.filter(g => g.published !== false);
  const publicSkills = skills.filter(s => s.active !== false);
  const publicServices = services.filter(s => s.active !== false);
  const publicSocialLinks = socialLinks.filter(s => s.active !== false);
  
  const appProjects = publicProjects.filter(p => 
    p.category === 'App Development' || p.category === 'UI Design' || p.tools?.some(t => t.toLowerCase().includes('flutter') || t.toLowerCase().includes('react') || t.toLowerCase().includes('no-code'))
  );

  return (
    <div className="min-h-screen bg-[#0a0a0b] text-slate-100 selection:bg-amber-500 selection:text-slate-950">
      
      {/* Interactive Custom Cursor */}
      {settings.enableCustomCursor !== false && <CustomCursor />}

      {/* Cinematic Opening Intro Sequence */}
      {settings.showIntroAnimation !== false && !introCompleted && (
        <CinematicIntro 
          onComplete={handleIntroComplete}
          name={profile?.name || 'Unni Bindulal'}
          profileImage={profile?.profileImage}
        />
      )}

      {/* Public View Header Navigation */}
      <Navbar
        profile={profile}
        settings={settings}
        onOpenAdmin={handleOpenAdminPortal}
        isAdminLoggedIn={!!adminUser}
      />

      {/* Main Website Sections */}
      <main className="relative">
        {/* 1. Hero Section */}
        {settings.showHeroSection !== false && (
          <HeroSection
            profile={profile}
            settings={settings}
          />
        )}

        {/* 2. About Unni & Bahrain Journey */}
        {settings.showAboutSection !== false && (
          <AboutSection
            profile={profile}
          />
        )}

        {/* 3. Skills & Software Mastery */}
        {settings.showSkillsSection !== false && (
          <SkillsSection
            skills={publicSkills}
          />
        )}

        {/* 4. Services & Expertise */}
        {settings.showServicesSection !== false && (
          <ServicesSection
            services={publicServices}
            onSelectService={(serviceTitle) => {
              setSelectedServicePreset(serviceTitle);
            }}
          />
        )}

        {/* 5. Featured Work Portfolio */}
        {settings.showProjectsSection !== false && (
          <FeaturedWorkSection
            projects={publicProjects}
            onOpenProject={(project) => setSelectedProject(project)}
          />
        )}

        {/* 6. Photography Gallery with Masonry & Lightbox */}
        {settings.showGallerySection !== false && (
          <PhotographyGallery
            gallery={publicGallery}
            settings={settings}
            onOpenLightbox={(photo) => setSelectedPhoto(photo)}
          />
        )}

        {/* 7. Apps & No-Code Systems Showcase */}
        {settings.showAppsSection !== false && (
          <AppsSection
            appProjects={appProjects.length > 0 ? appProjects : publicProjects.slice(0, 2)}
            onOpenProject={(project) => setSelectedProject(project)}
          />
        )}

        {/* 8. Contact Section */}
        {settings.showContactSection !== false && (
          <ContactSection
            profile={profile}
            services={publicServices}
            selectedServicePreset={selectedServicePreset}
          />
        )}

        {/* 9. Social Channels Area */}
        {settings.showSocialSection !== false && (
          <SocialSection
            socialLinks={publicSocialLinks}
          />
        )}
      </main>

      {/* Footer */}
      {settings.showFooter !== false && (
        <Footer
          profile={profile}
          socialLinks={publicSocialLinks}
          onOpenAdmin={handleOpenAdminPortal}
        />
      )}

      {/* Project Details Modal */}
      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Photography Fullscreen Lightbox */}
      <Lightbox
        item={selectedPhoto}
        items={publicGallery}
        settings={settings}
        onClose={() => setSelectedPhoto(null)}
        onSelect={(item) => setSelectedPhoto(item)}
      />

      {/* Admin Login Modal */}
      {showAdminLogin && (
        <AdminLogin
          onSuccess={handleAdminSuccess}
          onClose={() => setShowAdminLogin(false)}
        />
      )}

      {/* Full Admin CMS Dashboard Portal */}
      {showAdminPanel && adminUser && (
        <AdminLayout
          user={adminUser}
          profile={profile}
          projects={projects}
          gallery={gallery}
          services={services}
          skills={skills}
          socialLinks={socialLinks}
          messages={messages}
          settings={settings}
          onLogout={handleAdminLogout}
          onCloseAdmin={() => setShowAdminPanel(false)}
          onProfileUpdate={(updatedProfile) => setProfile(updatedProfile)}
          onProjectsChange={(updatedProjects) => setProjects(updatedProjects)}
          onGalleryChange={(updatedGallery) => setGallery(updatedGallery)}
          onServicesChange={(updatedServices) => setServices(updatedServices)}
          onSkillsChange={(updatedSkills) => setSkills(updatedSkills)}
          onSocialLinksChange={(updatedLinks) => setSocialLinks(updatedLinks)}
          onMessagesChange={(updatedMessages) => setMessages(updatedMessages)}
          onSettingsChange={(updatedSettings) => setSettings(updatedSettings)}
          onFullReset={loadPortfolioData}
        />
      )}

    </div>
  );
}
