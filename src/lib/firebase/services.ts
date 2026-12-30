import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  orderBy,
  query,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import {
  getFirebaseDb,
  isFirebaseConfigured,
} from "./config";
import {
  DEFAULT_PROFILE,
  EMPTY_PLACEHOLDER_SNAPSHOT,
} from "@/lib/default-content";
import type {
  ProfileData,
  EducationItem,
  ExperienceItem,
  ProjectItem,
  CertificateItem,
  AwardItem,
  ContactMessage,
  MessageStatus,
  PortfolioSnapshot,
} from "@/types/portfolio";

function serializeTimestamp(value: unknown): string | undefined {
  if (!value) return undefined;
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === "string") return value;
  return undefined;
}

function mapDoc<T>(id: string, data: Record<string, unknown>): T {
  return {
    ...data,
    id,
    createdAt: serializeTimestamp(data.createdAt),
    updatedAt: serializeTimestamp(data.updatedAt),
  } as T;
}

function requireDb() {
  const db = getFirebaseDb();
  if (!db) {
    throw new Error("Firebase is not configured. Add your environment variables in .env.local.");
  }
  return db;
}

/* ==================== PUBLIC READS ==================== */

export async function fetchPortfolioSnapshot(): Promise<PortfolioSnapshot> {
  if (!isFirebaseConfigured) {
    return EMPTY_PLACEHOLDER_SNAPSHOT;
  }

  try {
    const db = getFirebaseDb();
    if (!db) return EMPTY_PLACEHOLDER_SNAPSHOT;

    const [profileSnap, eduSnap, expSnap, projSnap, certSnap, awardSnap] =
      await Promise.all([
        getDoc(doc(db, "profile", "main")),
        getDocs(query(collection(db, "education"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "experience"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "projects"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "certificates"), orderBy("order", "asc"))),
        getDocs(query(collection(db, "awards"), orderBy("order", "asc"))),
      ]);

    const profileData = profileSnap.exists()
      ? ({
          ...DEFAULT_PROFILE,
          ...profileSnap.data(),
          socials: {
            ...DEFAULT_PROFILE.socials,
            ...(profileSnap.data()?.socials ?? {}),
          },
          updatedAt: serializeTimestamp(profileSnap.data()?.updatedAt),
        } as ProfileData)
      : DEFAULT_PROFILE;

    return {
      profile: profileData,
      education: eduSnap.docs.map((d) => mapDoc<EducationItem>(d.id, d.data())),
      experience: expSnap.docs.map((d) => mapDoc<ExperienceItem>(d.id, d.data())),
      projects: projSnap.docs.map((d) => mapDoc<ProjectItem>(d.id, d.data())),
      certificates: certSnap.docs.map((d) => mapDoc<CertificateItem>(d.id, d.data())),
      awards: awardSnap.docs.map((d) => mapDoc<AwardItem>(d.id, d.data())),
      source: "firebase",
      configured: true,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load portfolio data.";
    return {
      ...EMPTY_PLACEHOLDER_SNAPSHOT,
      configured: true,
      error: message,
    };
  }
}

/* ==================== PROFILE ==================== */

export async function saveProfile(data: Omit<ProfileData, "updatedAt">): Promise<void> {
  const db = requireDb();
  await setDoc(
    doc(db, "profile", "main"),
    {
      ...data,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/* ==================== EDUCATION ==================== */

export async function listEducation(): Promise<EducationItem[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "education"), orderBy("order", "asc")));
  return snap.docs.map((d) => mapDoc<EducationItem>(d.id, d.data()));
}

export async function createEducation(
  data: Omit<EducationItem, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireDb();
  const docRef = await addDoc(collection(db, "education"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateEducation(
  id: string,
  data: Partial<Omit<EducationItem, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "education", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteEducation(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "education", id));
}

/* ==================== EXPERIENCE ==================== */

export async function listExperience(): Promise<ExperienceItem[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "experience"), orderBy("order", "asc")));
  return snap.docs.map((d) => mapDoc<ExperienceItem>(d.id, d.data()));
}

export async function createExperience(
  data: Omit<ExperienceItem, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireDb();
  const docRef = await addDoc(collection(db, "experience"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateExperience(
  id: string,
  data: Partial<Omit<ExperienceItem, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "experience", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteExperience(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "experience", id));
}

/* ==================== PROJECTS ==================== */

export async function listProjects(): Promise<ProjectItem[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "projects"), orderBy("order", "asc")));
  return snap.docs.map((d) => mapDoc<ProjectItem>(d.id, d.data()));
}

export async function createProject(
  data: Omit<ProjectItem, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireDb();
  const docRef = await addDoc(collection(db, "projects"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateProject(
  id: string,
  data: Partial<Omit<ProjectItem, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "projects", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProject(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "projects", id));
}

/* ==================== CERTIFICATES ==================== */

export async function listCertificates(): Promise<CertificateItem[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "certificates"), orderBy("order", "asc")));
  return snap.docs.map((d) => mapDoc<CertificateItem>(d.id, d.data()));
}

export async function createCertificate(
  data: Omit<CertificateItem, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireDb();
  const docRef = await addDoc(collection(db, "certificates"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateCertificate(
  id: string,
  data: Partial<Omit<CertificateItem, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "certificates", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteCertificate(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "certificates", id));
}

/* ==================== AWARDS ==================== */

export async function listAwards(): Promise<AwardItem[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "awards"), orderBy("order", "asc")));
  return snap.docs.map((d) => mapDoc<AwardItem>(d.id, d.data()));
}

export async function createAward(
  data: Omit<AwardItem, "id" | "createdAt" | "updatedAt">
): Promise<string> {
  const db = requireDb();
  const docRef = await addDoc(collection(db, "awards"), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function updateAward(
  id: string,
  data: Partial<Omit<AwardItem, "id" | "createdAt" | "updatedAt">>
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "awards", id), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteAward(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "awards", id));
}

/* ==================== CONTACT MESSAGES ==================== */

export async function submitContactMessage(payload: {
  name: string;
  email: string;
  subject: string;
  body: string;
}): Promise<string> {
  const db = requireDb();
  const docRef = await addDoc(collection(db, "messages"), {
    name: payload.name.trim(),
    email: payload.email.trim(),
    subject: payload.subject.trim(),
    body: payload.body.trim(),
    status: "unread" as MessageStatus,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

export async function listMessages(): Promise<ContactMessage[]> {
  const db = requireDb();
  const snap = await getDocs(query(collection(db, "messages"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => mapDoc<ContactMessage>(d.id, d.data()));
}

export async function updateMessageStatus(
  id: string,
  status: MessageStatus
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "messages", id), { status });
}

export async function deleteMessage(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "messages", id));
}
