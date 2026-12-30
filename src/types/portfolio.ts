export interface SocialLinks {
  linkedin?: string;
  github?: string;
  instagram?: string;
  facebook?: string;
  x?: string;
  website?: string;
}

export interface ProfileData {
  fullName: string;
  tagline: string;
  intro: string;
  bio: string;
  interests: string;
  goals: string;
  profileImageUrl: string;
  cvUrl: string;
  email: string;
  location: string;
  socials: SocialLinks;
  updatedAt?: string;
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  startYear: string;
  endYear: string;
  description: string;
  highlights: string[];
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type ExperienceType = "work" | "internship" | "activity";

export interface ExperienceItem {
  id: string;
  position: string;
  organization: string;
  startDate: string;
  endDate: string;
  description: string;
  location: string;
  type: ExperienceType;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  shortDescription: string;
  overview: string;
  objectives: string;
  features: string[];
  technologies: string[];
  category: string;
  role: string;
  thumbnailUrl: string;
  galleryUrls: string[];
  liveUrl: string;
  repoUrl: string;
  year: string;
  featured: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  issuer: string;
  issueDate: string;
  imageUrl: string;
  fileUrl: string;
  credentialUrl: string;
  description: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AwardItem {
  id: string;
  title: string;
  organization: string;
  date: string;
  imageUrl: string;
  description: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export type MessageStatus = "unread" | "read" | "archived";

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  body: string;
  status: MessageStatus;
  createdAt?: string;
}

export type PortfolioTab = "projects" | "certificates" | "awards";

export interface PortfolioSnapshot {
  profile: ProfileData;
  education: EducationItem[];
  experience: ExperienceItem[];
  projects: ProjectItem[];
  certificates: CertificateItem[];
  awards: AwardItem[];
  source: "firebase" | "placeholder";
  configured: boolean;
  error?: string;
}
