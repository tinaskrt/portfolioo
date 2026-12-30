import { z } from "zod";

const optionalUrlSchema = z
  .string()
  .trim()
  .max(2000)
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const u = new URL(val);
        return u.protocol === "https:" || u.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "Must be a valid http(s) URL or relative path" }
  );

export const contactFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(120, "Name must be 120 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(254, "Email address is too long."),
  subject: z
    .string()
    .trim()
    .min(2, "Please enter a subject.")
    .max(200, "Subject must be 200 characters or fewer."),
  body: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters in your message.")
    .max(5000, "Message must be 5,000 characters or fewer."),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(1, "Full name is required.").max(120),
  tagline: z.string().trim().max(240),
  intro: z.string().trim().max(1000),
  bio: z.string().trim().max(2500),
  interests: z.string().trim().max(1000),
  goals: z.string().trim().max(1000),
  profileImageUrl: optionalUrlSchema,
  cvUrl: optionalUrlSchema,
  email: z.string().trim().max(254).refine((v) => !v || z.string().email().safeParse(v).success, {
    message: "Please enter a valid email address.",
  }),
  location: z.string().trim().max(160),
  socials: z.object({
    linkedin: optionalUrlSchema.optional(),
    github: optionalUrlSchema.optional(),
    instagram: optionalUrlSchema.optional(),
    facebook: optionalUrlSchema.optional(),
    x: optionalUrlSchema.optional(),
    website: optionalUrlSchema.optional(),
  }),
});

export const educationSchema = z.object({
  school: z.string().trim().min(1, "School or institution is required.").max(200),
  degree: z.string().trim().min(1, "Degree or program is required.").max(200),
  startYear: z.string().trim().min(1, "Start year is required.").max(24),
  endYear: z.string().trim().max(24),
  description: z.string().trim().max(2000),
  highlights: z.array(z.string().trim().max(240)).max(20),
  order: z.number().int().min(0).max(9999),
});

export const experienceSchema = z.object({
  position: z.string().trim().min(1, "Position or role is required.").max(200),
  organization: z.string().trim().min(1, "Organization is required.").max(200),
  startDate: z.string().trim().min(1, "Start date is required.").max(40),
  endDate: z.string().trim().max(40),
  description: z.string().trim().max(2500),
  location: z.string().trim().max(160),
  type: z.enum(["work", "internship", "activity"]),
  order: z.number().int().min(0).max(9999),
});

export const projectSchema = z.object({
  title: z.string().trim().min(1, "Project title is required.").max(180),
  shortDescription: z.string().trim().min(1, "Short description is required.").max(400),
  overview: z.string().trim().max(4000),
  objectives: z.string().trim().max(2500),
  features: z.array(z.string().trim().max(300)).max(30),
  technologies: z.array(z.string().trim().max(80)).max(30),
  category: z.string().trim().max(100),
  role: z.string().trim().max(240),
  thumbnailUrl: optionalUrlSchema,
  galleryUrls: z.array(optionalUrlSchema).max(12),
  liveUrl: optionalUrlSchema,
  repoUrl: optionalUrlSchema,
  year: z.string().trim().max(24),
  featured: z.boolean(),
  order: z.number().int().min(0).max(9999),
});

export const certificateSchema = z.object({
  title: z.string().trim().min(1, "Certificate title is required.").max(200),
  issuer: z.string().trim().min(1, "Issuing organization is required.").max(200),
  issueDate: z.string().trim().max(40),
  imageUrl: optionalUrlSchema,
  fileUrl: optionalUrlSchema,
  credentialUrl: optionalUrlSchema,
  description: z.string().trim().max(2000),
  order: z.number().int().min(0).max(9999),
});

export const awardSchema = z.object({
  title: z.string().trim().min(1, "Award title is required.").max(200),
  organization: z.string().trim().min(1, "Awarding organization is required.").max(200),
  date: z.string().trim().max(40),
  imageUrl: optionalUrlSchema,
  description: z.string().trim().max(2000),
  order: z.number().int().min(0).max(9999),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
