import { NextResponse } from "next/server";
import {
  ALLOWED_DOC_TYPES,
  ALLOWED_IMAGE_TYPES,
  MAX_DOC_BYTES,
  MAX_IMAGE_BYTES,
  getCloudinaryServerConfig,
  matchesFileSignature,
  parseCloudinaryAssetUrl,
  sanitizeUploadFolder,
  signCloudinaryParams,
  verifyFirebaseAdminRequest,
} from "@/lib/cloudinary/server";

export const runtime = "nodejs";

/**
 * Authenticated, admin-only server-side Cloudinary upload endpoint.
 * - Verifies Firebase ID Token + admin role (`/admins/{uid}` or `admin: true` claim).
 * - Validates folder allowlist, MIME type, magic-byte file signature, and file size.
 * - Signs upload requests server-side; CLOUDINARY_API_SECRET is never exposed to clients.
 * - Optionally cleans up the previous Cloudinary asset when replacing a file.
 */
export async function POST(req: Request) {
  // 1. Verify authenticated admin
  const authResult = await verifyFirebaseAdminRequest(req.headers.get("authorization"));
  if (!authResult.ok) {
    return NextResponse.json(
      { ok: false, error: authResult.error },
      { status: authResult.status }
    );
  }

  // 2. Confirm Cloudinary server env vars are configured
  const config = getCloudinaryServerConfig();
  if (!config) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Cloudinary is not configured yet. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to .env.local.",
      },
      { status: 500 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const rawFolder = formData.get("folder");
    const previousUrl = formData.get("previousUrl");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, error: "No file was provided for upload." },
        { status: 400 }
      );
    }

    if (typeof rawFolder !== "string") {
      return NextResponse.json(
        { ok: false, error: "Invalid upload folder." },
        { status: 400 }
      );
    }

    const safeFolder = sanitizeUploadFolder(rawFolder);
    if (!safeFolder) {
      return NextResponse.json(
        { ok: false, error: "Upload folder is not allowed." },
        { status: 400 }
      );
    }

    const rootFolder = safeFolder.split("/")[0];
    const allowsPdf =
      rootFolder === "cv" || rootFolder === "certificates" || rootFolder === "awards";
    const allowedMimeSet = allowsPdf ? ALLOWED_DOC_TYPES : ALLOWED_IMAGE_TYPES;
    const maxBytes = allowsPdf ? MAX_DOC_BYTES : MAX_IMAGE_BYTES;

    const mimeType = file.type.toLowerCase();
    if (!allowedMimeSet.has(mimeType)) {
      return NextResponse.json(
        {
          ok: false,
          error: allowsPdf
            ? "Unsupported file type. Allowed formats: PDF, JPG, PNG, WebP, AVIF, GIF."
            : "Unsupported file type. Allowed formats: JPG, PNG, WebP, AVIF, GIF.",
        },
        { status: 400 }
      );
    }

    if (file.size === 0) {
      return NextResponse.json({ ok: false, error: "Uploaded file is empty." }, { status: 400 });
    }

    if (file.size > maxBytes) {
      return NextResponse.json(
        {
          ok: false,
          error: `File exceeds the maximum allowed size of ${Math.round(
            maxBytes / (1024 * 1024)
          )} MB.`,
        },
        { status: 413 }
      );
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    if (!matchesFileSignature(buffer, mimeType)) {
      return NextResponse.json(
        {
          ok: false,
          error: "File contents do not match the declared file type.",
        },
        { status: 400 }
      );
    }

    const isPdf = mimeType === "application/pdf";
    const resourceType: "image" | "raw" = isPdf ? "raw" : "image";
    const timestamp = Math.floor(Date.now() / 1000);
    const targetFolder = `${config.baseFolder}/${safeFolder}`.replace(/\/+/g, "/");

    const paramsToSign: Record<string, string | number> = {
      folder: targetFolder,
      timestamp,
    };

    const signature = signCloudinaryParams(paramsToSign, config.apiSecret);

    // Forward signed multipart upload to Cloudinary
    const outbound = new FormData();
    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    outbound.append("file", new Blob([buffer], { type: mimeType }), safeFileName);
    outbound.append("api_key", config.apiKey);
    outbound.append("timestamp", String(timestamp));
    outbound.append("folder", targetFolder);
    outbound.append("signature", signature);

    const cloudRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(
        config.cloudName
      )}/${resourceType}/upload`,
      {
        method: "POST",
        body: outbound,
      }
    );

    const cloudJson = (await cloudRes.json()) as {
      secure_url?: string;
      public_id?: string;
      resource_type?: string;
      format?: string;
      bytes?: number;
      width?: number;
      height?: number;
      error?: { message?: string };
    };

    if (!cloudRes.ok || !cloudJson.secure_url) {
      const cloudinaryMessage = cloudJson.error?.message || "Cloudinary rejected the upload.";
      const missingCreatePermission =
        cloudRes.status === 403 &&
        /missing permissions|actions=.*create/i.test(cloudinaryMessage);

      return NextResponse.json(
        {
          ok: false,
          error: missingCreatePermission
            ? "Cloudinary denied uploads because the configured API key lacks create permission. Rotate or replace CLOUDINARY_API_KEY/CLOUDINARY_API_SECRET in .env.local and Vercel, then redeploy."
            : cloudinaryMessage,
        },
        {
          status: missingCreatePermission ? 503 : 502,
        }
      );
    }

    // Best-effort cleanup of replaced asset inside this portfolio's Cloudinary folder
    if (typeof previousUrl === "string" && previousUrl.trim()) {
      const oldAsset = parseCloudinaryAssetUrl(previousUrl.trim());
      if (
        oldAsset &&
        oldAsset.publicId.startsWith(`${config.baseFolder}/`) &&
        oldAsset.publicId !== cloudJson.public_id
      ) {
        const delTimestamp = Math.floor(Date.now() / 1000);
        const delSig = signCloudinaryParams(
          { public_id: oldAsset.publicId, timestamp: delTimestamp },
          config.apiSecret
        );
        const delBody = new FormData();
        delBody.append("public_id", oldAsset.publicId);
        delBody.append("api_key", config.apiKey);
        delBody.append("timestamp", String(delTimestamp));
        delBody.append("signature", delSig);

        // Non-blocking best-effort deletion
        void fetch(
          `https://api.cloudinary.com/v1_1/${encodeURIComponent(
            config.cloudName
          )}/${oldAsset.resourceType}/destroy`,
          { method: "POST", body: delBody }
        ).catch(() => {});
      }
    }

    return NextResponse.json({
      ok: true,
      url: cloudJson.secure_url,
      publicId: cloudJson.public_id || "",
      resourceType: (cloudJson.resource_type === "raw" ? "raw" : "image") as "image" | "raw",
      format: cloudJson.format || (isPdf ? "pdf" : ""),
      bytes: cloudJson.bytes || file.size,
      width: cloudJson.width,
      height: cloudJson.height,
    });
  } catch (err) {
    console.error("Cloudinary upload route error:", err);
    return NextResponse.json(
      { ok: false, error: "Unexpected error while uploading file." },
      { status: 500 }
    );
  }
}
