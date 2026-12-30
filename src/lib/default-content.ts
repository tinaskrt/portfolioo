import type {
  ProfileData,
  PortfolioSnapshot,
} from "@/types/portfolio";

/**
 * Honest, non-fabricated fallback content used ONLY before Maria populates
 * her real records through the Firebase-backed Admin Dashboard.
 * Intentionally avoids inventing fake schools, employers, projects, certificates, or awards.
 */
export const DEFAULT_PROFILE: ProfileData = {
  fullName: "Maria Cristina Florida",
  tagline: "Personal Digital Portfolio — Story, Craft & Milestones",
  intro:
    "Welcome to my interactive digital space. Update this introduction, upload your portrait, and attach your résumé directly from the Admin Dashboard.",
  bio: "This biography area is ready for your personal story—share your background, the work that excites you, and the perspective you bring to technology and design.",
  interests:
    "Editable in Admin Dashboard: highlight your areas of focus, technical interests, and creative passions.",
  goals:
    "Editable in Admin Dashboard: share your aspirations, the problems you want to solve, and where your journey is heading next.",
  profileImageUrl: "/images/maria-cristina-portrait.png",
  cvUrl: "",
  email: "",
  location: "",
  socials: {
    linkedin: "",
    github: "",
    instagram: "",
    facebook: "",
    x: "",
    website: "",
  },
};

export const EMPTY_PLACEHOLDER_SNAPSHOT: PortfolioSnapshot = {
  profile: DEFAULT_PROFILE,
  education: [],
  experience: [],
  projects: [],
  certificates: [],
  awards: [],
  source: "placeholder",
  configured: false,
};
