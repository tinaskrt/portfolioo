import crypto from "crypto";

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif",
]);

export const ALLOWED_DOC_TYPES = new Set([
  "application/pdf",
  ...ALLOWED_IMAGE_TYPES,
]);

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB (Cloudinary free tier safe limit)
export const MAX_DOC_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FOLDER_PREFIXES = [
  "profile",
  "cv",
  "projects",
  "certificates",
  "awards",
] as const;

export function getCloudinaryServerConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  const baseFolder = (process.env.CLOUDINARY_UPLOAD_FOLDER || "portfolio").trim();

  if (!cloudName || !apiKey || !apiSecret) {
    return null;
  }

  return { cloudName, apiKey, apiSecret, baseFolder };
}

/**
 * Sanitizes and validates an upload subfolder against an explicit allowlist.
 * Prevents path traversal or uploads outside portfolio media folders.
 */
export function sanitizeUploadFolder(rawFolder: string): string | null {
  const cleaned = rawFolder.trim().replace(/^\/+|\/+$/g, "");
  if (!cleaned || cleaned.includes("..") || cleaned.includes("\\")) {
    return null;
  }

  const segments = cleaned.split("/");
  if (segments.length > 3) return null;

  const root = segments[0];
  if (!ALLOWED_FOLDER_PREFIXES.includes(root as (typeof ALLOWED_FOLDER_PREFIXES)[number])) {
    return null;
  }

  const safePattern = /^[a-zA-Z0-9_-]+$/;
  if (!segments.every((seg) => safePattern.test(seg))) {
    return null;
  }

  return segments.join("/");
}

/**
 * Minimal magic-byte sniffing to prevent disguised executable/HTML uploads.
 */
export function matchesFileSignature(bytes: Uint8Array, mimeType: string): boolean {
  if (bytes.length < 12) return false;

  // PDF: %PDF-
  if (mimeType === "application/pdf") {
    return bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46;
  }
  // PNG: 89 50 4E 47
  if (mimeType === "image/png") {
    return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  }
  // JPEG: FF D8 FF
  if (mimeType === "image/jpeg" || mimeType === "image/jpg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  // GIF: GIF8
  if (mimeType === "image/gif") {
    return bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38;
  }
  // WebP: RIFF....WEBP
  if (mimeType === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }
  // AVIF: ....ftypavif / ftypmif1
  if (mimeType === "image/avif") {
    return bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
  }
  return false;
}

/**
 * Generates a Cloudinary SHA-1 signature for signed server-side uploads/destroys.
 */
export function signCloudinaryParams(
  params: Record<string, string | number>,
  apiSecret: string
): string {
  const sorted = Object.keys(params)
    .filter((key) => params[key] !== undefined && params[key] !== "")
    .sort()
    .map((key) => `${key}=${params[key]}`)
    .join("&");

  return crypto.createHash("sha1").update(`${sorted}${apiSecret}`).digest("hex");
}

/**
 * Verifies a Firebase ID Token via Google's Identity Toolkit REST API and confirms
 * admin authorization via custom claim `admin: true` OR Firestore `/admins/{uid}`.
 * Works seamlessly on serverless/Vercel without requiring a service-account JSON.
 */
export async function verifyFirebaseAdminRequest(
  authHeader: string | null
): Promise<{ ok: true; uid: string; email?: string } | { ok: false; status: number; error: string }> {
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return { ok: false, status: 401, error: "Authentication required." };
  }

  const idToken = authHeader.slice("Bearer ".length).trim();
  if (!idToken) {
    return { ok: false, status: 401, error: "Missing authentication token." };
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

  if (!apiKey || !projectId) {
    return {
      ok: false,
      status: 500,
      error: "Firebase server verification environment variables are missing.",
    };
  }

  try {
    // 1. Cryptographically verify ID token against Firebase Auth
    const lookupRes = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
        cache: "no-store",
      }
    );

    if (!lookupRes.ok) {
      return { ok: false, status: 401, error: "Invalid or expired authentication session." };
    }

    const lookupData = (await lookupRes.json()) as {
      users?: Array<{
        localId: string;
        email?: string;
        customAttributes?: string;
      }>;
    };

    const user = lookupData.users?.[0];
    if (!user?.localId) {
      return { ok: false, status: 401, error: "Unable to resolve authenticated user." };
    }

    // 2. Check custom claim `admin: true`
    if (user.customAttributes) {
      try {
        const claims = JSON.parse(user.customAttributes) as Record<string, unknown>;
        if (claims.admin === true) {
          return { ok: true, uid: user.localId, email: user.email };
        }
      } catch {
        // Ignore malformed customAttributes JSON and fall through to Firestore check
      }
    }

    // 3. Check Firestore `/admins/{uid}` using caller's verified ID token (protected by firestore.rules)
    const adminDocRes = await fetch(
      `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        projectId
      )}/databases/(default)/documents/admins/${encodeURIComponent(user.localId)}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${idToken}` },
        cache: "no-store",
      }
    );

    if (adminDocRes.ok) {
      return { ok: true, uid: user.localId, email: user.email };
    }

    return { ok: false, status: 403, error: "Administrator privileges are required to upload files." };
  } catch (err) {
    console.error("Admin verification error:", err);
    return { ok: false, status: 500, error: "Unable to verify administrator credentials." };
  }
}

/**
 * Extracts a Cloudinary public_id and resource_type from a secure_url so replaced files
 * can be cleaned up safely on the server.
 */
export function parseCloudinaryAssetUrl(url: string): {
  publicId: string;
  resourceType: "image" | "raw";
} | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname !== "res.cloudinary.com") return null;
    // Pattern: /<cloud_name>/<resource_type>/upload/(v<digits>/)?<public_id>(.<ext>)?
    const parts = parsed.pathname.split("/").filter(Boolean);
    if (parts.length < 4) return null;
    const resourceType = parts[1] === "raw" ? "raw" : parts[1] === "image" ? "image" : null;
    if (!resourceType || parts[2] !== "upload") return null;

    let rest = parts.slice(3);
    if (/^v\d+$/.test(rest[0])) {
      rest = rest.slice(1);
    }
    const joined = rest.join("/");
    if (!joined) return null;

    // For `image`, Cloudinary public_id excludes file extension; for `raw`, it includes it.
    const publicId =
      resourceType === "raw" ? joined : joined.replace(/\.[^/.]+$/, "");
    return { publicId, resourceType };
  } catch {
    return null;
  }
}
