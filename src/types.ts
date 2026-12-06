export type CategoryType = 
  | 'Graphic Design'
  | 'Photography'
  | 'Photo Editing'
  | 'Video Editing'
  | 'App Development'
  | 'UI Design'
  | 'Branding';

export type PhotoCategory =
  | 'All'
  | 'Bahrain'
  | 'Portrait'
  | 'Wedding'
  | 'Landscape'
  | 'Street'
  | 'Creative'
  | 'Events'
  | 'Other';

export interface Profile {
  id: string;
  name: string;
  title: string;
  subtitle: string;
  bio: string;
  detailedBio?: string;
  profileImage: string;
  location: string;
  email: string;
  phone: string;
  whatsapp: string;
  yearsExperience: number;
  completedProjects: number;
  photographyYears: number;
  clientsCount: number;
  availableForHire: boolean;
  resumeUrl?: string;
  updatedAt: string;
}

export interface Skill {
  id: string;
  name: string;
  category: 'Graphic Design' | 'Photography' | 'Photo Editing' | 'Video Editing' | 'App Building' | 'Other';
  percentage: number;
  iconName: string;
  displayOrder: number;
  active: boolean;
}

export interface Service {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  iconName: string;
  features: string[];
  displayOrder: number;
  active: boolean;
  startingPrice?: string;
}

export interface ProjectImage {
  id: string;
  projectId?: string;
  cloudinaryPublicId?: string;
  cloudinaryUrl: string;
  caption?: string;
  displayOrder: number;
}

export interface Project {
  id: string;
  title: string;
  category: CategoryType;
  description: string;
  longDescription?: string;
  coverImage: string;
  galleryImages: ProjectImage[];
  videoUrl?: string;
  tools: string[];
  projectDate: string;
  client?: string;
  externalUrl?: string;
  githubUrl?: string;
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: PhotoCategory;
  description?: string;
  location?: string;
  cloudinaryPublicId?: string;
  cloudinaryUrl: string;
  width?: number;
  height?: number;
  cameraInfo?: string;
  lensInfo?: string;
  settings?: string;
  tags: string[];
  featured: boolean;
  published: boolean;
  displayOrder: number;
  createdAt: string;
  // Stock Integration & Link Embedding
  externalUrl?: string;
  stockPlatform?: 'Shutterstock' | 'Adobe Stock' | 'Getty Images' | 'Unsplash' | 'Freepik' | 'Behance' | '500px' | 'Custom' | string;
  isProtected?: boolean;
  watermarkText?: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  service: string;
  message: string;
  read: boolean;
  createdAt: string;
}

export interface SocialLink {
  id: string;
  platform: 'Instagram' | 'Facebook' | 'YouTube' | 'WhatsApp' | 'Behance' | 'LinkedIn' | 'GitHub' | 'Twitter' | 'TikTok' | 'Other';
  url: string;
  username?: string;
  iconName: string;
  active: boolean;
  displayOrder: number;
}

export interface WebsiteSettings {
  websiteTitle: string;
  seoDescription: string;
  heroHeadline: string;
  heroSubtitle?: string;
  heroSubheadline?: string;
  heroSupportingText?: string;
  aboutHeadline?: string;
  aboutText?: string;
  showIntroAnimation?: boolean;
  enableCustomCursor?: boolean;
  // Section Visibility Toggles
  showHeroSection?: boolean;
  showAboutSection?: boolean;
  showSkillsSection?: boolean;
  showServicesSection?: boolean;
  showProjectsSection?: boolean;
  showGallerySection?: boolean;
  showAppsSection?: boolean;
  showContactSection?: boolean;
  showSocialSection?: boolean;
  showFooter?: boolean;
  // Image Protection & Watermarking
  enableGalleryProtection?: boolean;
  enableWatermark?: boolean;
  watermarkText?: string;
  // Integrations & Styling
  cloudinaryCloudName?: string;
  cloudinaryApiKey?: string;
  cloudinaryUploadPreset?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  primaryColor?: string;
}

export type SiteSettings = WebsiteSettings;

export interface AdminUser {
  email: string;
  token: string;
  name: string;
}
