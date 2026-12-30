"use client";

import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Mail,
  Send,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
} from "lucide-react";
import {
  LinkedinIcon,
  GithubIcon,
  InstagramIcon,
  FacebookIcon,
  XSocialIcon,
} from "@/components/ui/BrandIcons";
import { usePortfolio } from "@/components/providers/PortfolioContext";
import { contactFormSchema } from "@/lib/validation";
import { submitContactMessage } from "@/lib/firebase/services";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import { safeHref } from "@/lib/utils";

type FieldErrors = Partial<Record<"name" | "email" | "subject" | "body", string>>;

export function ContactSection() {
  const { data } = usePortfolio();
  const { profile } = data;

  const [form, setForm] = useState({ name: "", email: "", subject: "", body: "" });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  const socialItems = [
    { label: "LinkedIn", url: safeHref(profile.socials.linkedin), icon: LinkedinIcon },
    { label: "GitHub", url: safeHref(profile.socials.github), icon: GithubIcon },
    { label: "Instagram", url: safeHref(profile.socials.instagram), icon: InstagramIcon },
    { label: "Facebook", url: safeHref(profile.socials.facebook), icon: FacebookIcon },
    { label: "X", url: safeHref(profile.socials.x), icon: XSocialIcon },
    { label: "Website", url: safeHref(profile.socials.website), icon: Globe },
  ].filter((s) => Boolean(s.url));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const parsed = contactFormSchema.safeParse(form);
    if (!parsed.success) {
      const flat = parsed.error.flatten().fieldErrors;
      setErrors({
        name: flat.name?.[0],
        email: flat.email?.[0],
        subject: flat.subject?.[0],
        body: flat.body?.[0],
      });
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      // 1. Validate & optionally send email notification via server-side API route
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await res.json()) as {
        ok: boolean;
        emailSent?: boolean;
        error?: string;
        fieldErrors?: Record<string, string[]>;
      };

      if (!res.ok || !json.ok) {
        if (json.fieldErrors) {
          setErrors({
            name: json.fieldErrors.name?.[0],
            email: json.fieldErrors.email?.[0],
            subject: json.fieldErrors.subject?.[0],
            body: json.fieldErrors.body?.[0],
          });
        }
        throw new Error(json.error || "Unable to send your message.");
      }

      // 2. Persist securely into Firestore when Firebase is configured
      let savedToFirestore = false;
      if (isFirebaseConfigured) {
        await submitContactMessage(parsed.data);
        savedToFirestore = true;
      }

      setForm({ name: "", email: "", subject: "", body: "" });
      setFeedback({
        type: "success",
        text: savedToFirestore
          ? "Thank you! Your message has been received and saved."
          : json.emailSent
          ? "Thank you! Your message has been sent."
          : "Your message passed validation. Connect Firebase or email forwarding in .env.local to store and receive submissions.",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err instanceof Error
            ? err.message
            : "Something went wrong while sending your message. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      aria-label="Contact Maria Cristina Florida"
      className="topo-dark relative overflow-x-clip py-24 sm:py-32"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 h-[440px] w-[720px] -translate-x-1/2 rounded-full bg-[#2563eb]/[0.1] blur-[150px]"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="mb-14 flex flex-col items-center text-center"
        >
          <p className="eyebrow-mono mb-3">03 / Contact</p>
          <h2 className="font-display text-4xl sm:text-5xl md:text-6xl font-extrabold text-white">
            Let&rsquo;s Start a Conversation
          </h2>
          <p className="mt-3 max-w-lg text-sm sm:text-base text-slate-400">
            Have an opportunity, collaboration idea, or question? Reach out directly or leave a
            message below.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Details & Socials */}
          <motion.div
            initial={{ opacity: 0, x: -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-5 flex flex-col justify-between gap-6"
          >
            <div className="glass-panel rounded-3xl p-7 sm:p-8 space-y-6">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60a5fa]">
                  Direct Email
                </p>
                {profile.email ? (
                  <a
                    href={`mailto:${profile.email}`}
                    className="mt-2 inline-flex items-center gap-3 text-base sm:text-lg text-white transition hover:text-[#60a5fa]"
                  >
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#3b82f6]/35 bg-[#2563eb]/15 text-[#60a5fa]">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span className="break-all">{profile.email}</span>
                  </a>
                ) : (
                  <div className="mt-2 flex items-center gap-3 text-sm text-slate-400">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-400">
                      <Mail className="h-4 w-4" />
                    </span>
                    <span>Set your email in Admin Dashboard</span>
                  </div>
                )}
              </div>

              {profile.location && (
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60a5fa]">
                    Location
                  </p>
                  <p className="mt-2 flex items-center gap-2.5 text-sm text-slate-200">
                    <MapPin className="h-4 w-4 text-[#3b82f6]" />
                    {profile.location}
                  </p>
                </div>
              )}

              <div className="h-px bg-white/10" />

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#60a5fa] mb-3.5">
                  Connect Online
                </p>
                {socialItems.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5">
                    {socialItems.map(({ label, url, icon: Icon }) => (
                      <a
                        key={label}
                        href={url!}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        title={label}
                        className="glass-button inline-flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-xs text-slate-100"
                      >
                        <Icon className="h-4 w-4 text-[#60a5fa]" />
                        <span>{label}</span>
                      </a>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-wrap gap-2.5 text-[#7d9187]">
                    {[
                      { label: "LinkedIn", Icon: LinkedinIcon },
                      { label: "GitHub", Icon: GithubIcon },
                      { label: "Instagram", Icon: InstagramIcon },
                    ].map(({ label, Icon }) => (
                      <span
                        key={label}
                        className="inline-flex items-center gap-2 rounded-xl border border-dashed border-white/12 bg-white/[0.02] px-3.5 py-2 text-xs"
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </span>
                    ))}
                    <p className="w-full pt-1 text-xs text-[#7d9187]">
                      Configure clickable social links in the Admin Dashboard.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7 }}
            className="lg:col-span-7"
          >
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-panel rounded-3xl p-7 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8d5ce]"
                  >
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Your name"
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.name && (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8d5ce]"
                  >
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                    className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                  />
                  {errors.email && (
                    <p className="mt-1.5 text-xs text-rose-300">{errors.email}</p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8d5ce]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="What is this regarding?"
                  className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                />
                {errors.subject && (
                  <p className="mt-1.5 text-xs text-rose-300">{errors.subject}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8d5ce]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder="Write your message here..."
                  className="glass-input w-full resize-y rounded-xl px-4 py-3 text-sm leading-relaxed"
                />
                {errors.body && (
                  <p className="mt-1.5 text-xs text-rose-300">{errors.body}</p>
                )}
              </div>

              {feedback && (
                <div
                  role="status"
                  className={
                    feedback.type === "success"
                      ? "flex items-start gap-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
                      : "flex items-start gap-2.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
                  }
                >
                  {feedback.type === "success" ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>{feedback.text}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary-blue inline-flex w-full sm:w-auto items-center justify-center gap-2.5 rounded-xl px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Send Message
                  </>
                )}
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
