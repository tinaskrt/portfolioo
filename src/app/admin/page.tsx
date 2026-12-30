"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";
import Link from "next/link";
import type { User } from "firebase/auth";
import {
  ArrowLeft,
  User as UserIcon,
  GraduationCap,
  Briefcase,
  FolderKanban,
  FileBadge2,
  Award,
  Mail,
  LogOut,
  ShieldAlert,
  Loader2,
  Lock,
} from "lucide-react";
import { isFirebaseConfigured } from "@/lib/firebase/config";
import {
  subscribeToAuth,
  signInWithEmail,
  signInWithGoogle,
  signOutAdmin,
  checkIsAdmin,
} from "@/lib/firebase/auth";
import { ProfileEditor } from "@/components/admin/ProfileEditor";
import {
  EducationEditor,
  ExperienceEditor,
  ProjectsEditor,
  CertificatesEditor,
  AwardsEditor,
  MessagesInbox,
} from "@/components/admin/CollectionEditors";
import { ToastBanner } from "@/components/admin/AdminWidgets";
import { cn } from "@/lib/utils";

type SectionId =
  | "profile"
  | "education"
  | "experience"
  | "projects"
  | "certificates"
  | "awards"
  | "messages";

const SECTIONS: Array<{ id: SectionId; label: string; icon: typeof UserIcon }> = [
  { id: "profile", label: "Profile & CV", icon: UserIcon },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "certificates", label: "Certificates", icon: FileBadge2 },
  { id: "awards", label: "Awards", icon: Award },
  { id: "messages", label: "Messages", icon: Mail },
];

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId>("profile");

  // Login form state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const showToast = useCallback((type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 4500);
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setAuthReady(true);
      return;
    }
    return subscribeToAuth(async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setCheckingRole(true);
        const ok = await checkIsAdmin(nextUser);
        setIsAdmin(ok);
        setCheckingRole(false);
      } else {
        setIsAdmin(false);
      }
    });
  }, []);

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGoogleLogin = async () => {
    setAuthError("");
    setAuthBusy(true);
    try {
      await signInWithGoogle();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Google sign-in failed.");
    } finally {
      setAuthBusy(false);
    }
  };

  // === STATE 1: Firebase env vars not configured yet ===
  if (!isFirebaseConfigured) {
    return (
      <div className="min-h-screen bg-[#05080f] px-5 py-16 text-[#f0f4f1] flex items-center justify-center">
        <div className="glass-panel max-w-2xl w-full rounded-3xl p-8 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#3b82f6]/35 bg-[#2563eb]/15 text-[#60a5fa]">
              <ShieldAlert className="h-6 w-6" />
            </span>
            <div>
              <p className="eyebrow-mono">Setup Required</p>
              <h1 className="font-display text-3xl text-[#f4f7f4]">
                Connect Firebase to Unlock Admin
              </h1>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#a8bab1]">
            Your portfolio frontend, security rules, and Admin Dashboard are all built and ready.
            Add your Firebase credentials (Authentication &amp; Firestore) and Cloudinary keys
            (media uploads) to unlock full editing.
          </p>

          <ol className="list-decimal list-inside space-y-2 rounded-2xl border border-white/10 bg-black/30 p-5 text-xs sm:text-sm leading-relaxed text-[#cfe0d7]">
            <li>
              Copy <code className="text-[#60a5fa]">.env.example</code> to{" "}
              <code className="text-[#60a5fa]">.env.local</code> and fill in your Firebase and
              Cloudinary keys.
            </li>
            <li>
              Enable <strong>Authentication</strong> (Email/Password and/or Google) and{" "}
              <strong>Cloud Firestore</strong> in the Firebase Console.
            </li>
            <li>
              Deploy <code className="text-[#60a5fa]">firestore.rules</code>.
            </li>
            <li>
              Create your admin record at{" "}
              <code className="text-[#60a5fa]">admins/&#123;your-auth-uid&#125;</code> with{" "}
              <code className="text-[#60a5fa]">&#123; role: &quot;admin&quot; &#125;</code>.
            </li>
            <li>Restart the dev server or redeploy to Vercel.</li>
          </ol>

          <Link
            href="/"
            className="glass-button inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-medium uppercase tracking-[0.14em] text-[#60a5fa]"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Portfolio
          </Link>
        </div>
      </div>
    );
  }

  // === STATE 2: Checking auth session ===
  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen bg-[#05080f] flex items-center justify-center text-[#60a5fa]">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
    );
  }

  // === STATE 3: Signed out — Login screen ===
  if (!user) {
    return (
      <div className="relative min-h-screen bg-[#05080f] px-5 py-16 flex items-center justify-center overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/4 left-1/2 h-[480px] w-[480px] -translate-x-1/2 rounded-full bg-[#1e3a8a]/35 blur-[140px]"
        />
        <div className="glass-panel relative z-10 w-full max-w-md rounded-3xl p-8 sm:p-9 space-y-6">
          <div className="text-center space-y-2">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#3b82f6]/35 bg-[#2563eb]/15 text-[#60a5fa]">
              <Lock className="h-5 w-5" />
            </span>
            <p className="eyebrow-mono pt-1">Protected Area</p>
            <h1 className="font-display text-4xl font-medium text-[#f4f7f4]">Admin Sign In</h1>
            <p className="text-xs text-[#98aaa1]">
              Sign in with your authorized administrator account to manage Maria Cristina
              Florida&rsquo;s portfolio.
            </p>
          </div>

          <form onSubmit={handleEmailLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8d5ce]">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-3 text-sm"
                placeholder="admin@example.com"
              />
            </div>
            <div>
              <label className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.18em] text-[#c8d5ce]">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="glass-input w-full rounded-xl px-4 py-3 text-sm"
              />
            </div>

            {authError && (
              <p className="rounded-xl border border-rose-400/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="w-full rounded-2xl bg-gradient-to-b from-[#3b82f6] to-[#2563eb] py-3 text-xs font-semibold uppercase tracking-[0.15em] text-white transition hover:brightness-110 disabled:opacity-60"
            >
              {authBusy ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="flex items-center gap-3 text-[10px] font-mono uppercase tracking-[0.18em] text-[#6d8076]">
            <span className="h-px flex-1 bg-white/10" />
            or
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <button
            type="button"
            disabled={authBusy}
            onClick={() => void handleGoogleLogin()}
            className="glass-button w-full rounded-2xl py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#f0f4f1]"
          >
            Continue with Google
          </button>

          <div className="pt-2 text-center">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#8ea197] hover:text-[#60a5fa]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // === STATE 4: Signed in, but NOT authorized admin ===
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#05080f] px-5 py-16 flex items-center justify-center">
        <div className="glass-panel max-w-lg w-full rounded-3xl p-8 text-center space-y-5">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/15 text-amber-200">
            <ShieldAlert className="h-6 w-6" />
          </span>
          <h1 className="font-display text-3xl text-[#f4f7f4]">Access Denied</h1>
          <p className="text-sm text-[#9db0a6]">
            Signed in as <strong className="text-[#f0f4f1]">{user.email}</strong>, which is not
            registered as an administrator. Add this UID to the Firestore{" "}
            <code className="text-[#60a5fa]">admins</code> collection to grant access:
          </p>
          <p className="select-all rounded-xl border border-white/10 bg-black/35 px-4 py-2 font-mono text-xs text-[#60a5fa] break-all">
            {user.uid}
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              href="/"
              className="glass-button inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs uppercase tracking-[0.14em] text-[#e6ede8]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Portfolio
            </Link>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="rounded-xl bg-[#2563eb] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // === STATE 5: Authenticated Admin Dashboard ===
  return (
    <div className="min-h-screen bg-[#05080f] text-[#f0f4f1]">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070b14]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="glass-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#d5e0da]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Public Site
            </Link>
            <div className="hidden sm:block">
              <p className="font-display text-xl text-[#f4f7f4]">Portfolio Admin</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden md:inline font-mono text-[11px] text-[#8ea197]">
              {user.email}
            </span>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="glass-button inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-[11px] font-mono uppercase tracking-[0.14em] text-[#60a5fa]"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 py-8 sm:px-8 lg:grid-cols-12">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3">
          <nav
            aria-label="Admin sections"
            className="glass-panel flex lg:flex-col gap-1.5 overflow-x-auto rounded-3xl p-2.5 lg:sticky lg:top-24"
          >
            {SECTIONS.map(({ id, label, icon: Icon }) => {
              const active = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveSection(id)}
                  className={cn(
                    "flex items-center gap-2.5 whitespace-nowrap rounded-2xl px-4 py-3 text-left text-xs font-medium uppercase tracking-[0.13em] transition",
                    active
                      ? "bg-gradient-to-b from-[#3b82f6] to-[#2563eb] text-white shadow-md"
                      : "text-[#bfd0c7] hover:bg-white/6 hover:text-white"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Active Editor Area */}
        <main className="lg:col-span-9">
          {activeSection === "profile" && <ProfileEditor onToast={showToast} />}
          {activeSection === "education" && <EducationEditor onToast={showToast} />}
          {activeSection === "experience" && <ExperienceEditor onToast={showToast} />}
          {activeSection === "projects" && <ProjectsEditor onToast={showToast} />}
          {activeSection === "certificates" && <CertificatesEditor onToast={showToast} />}
          {activeSection === "awards" && <AwardsEditor onToast={showToast} />}
          {activeSection === "messages" && <MessagesInbox onToast={showToast} />}
        </main>
      </div>

      <ToastBanner toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
