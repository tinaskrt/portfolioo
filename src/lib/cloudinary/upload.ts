import { getFirebaseAuth } from "@/lib/firebase/config";

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  resourceType: "image" | "raw";
  format: string;
  bytes: number;
  width?: number;
  height?: number;
}

/**
 * Uploads a file through our authenticated server-side `/api/upload` endpoint
 * to Cloudinary, reporting real upload progress percentages via XMLHttpRequest.
 * Never exposes Cloudinary API secrets to the browser.
 */
export async function uploadToCloudinary(
  file: File,
  folderPath: string,
  options?: {
    previousUrl?: string;
    onProgress?: (percent: number) => void;
  }
): Promise<CloudinaryUploadResult> {
  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!user) {
    throw new Error("You must be signed in as an administrator to upload files.");
  }

  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", folderPath);
  if (options?.previousUrl) {
    formData.append("previousUrl", options.previousUrl);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.setRequestHeader("Authorization", `Bearer ${idToken}`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && options?.onProgress) {
        const pct = Math.min(99, Math.round((event.loaded / event.total) * 100));
        options.onProgress(pct);
      }
    };

    xhr.onload = () => {
      try {
        const payload = JSON.parse(xhr.responseText || "{}") as {
          ok?: boolean;
          error?: string;
          url?: string;
          publicId?: string;
          resourceType?: "image" | "raw";
          format?: string;
          bytes?: number;
          width?: number;
          height?: number;
        };

        if (xhr.status >= 200 && xhr.status < 300 && payload.ok && payload.url) {
          options?.onProgress?.(100);
          resolve({
            url: payload.url,
            publicId: payload.publicId || "",
            resourceType: payload.resourceType || "image",
            format: payload.format || "",
            bytes: payload.bytes || file.size,
            width: payload.width,
            height: payload.height,
          });
        } else {
          reject(new Error(payload.error || `Upload failed (${xhr.status}).`));
        }
      } catch {
        reject(new Error("Unexpected server response during upload."));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Network error while uploading file. Please try again."));
    };

    xhr.send(formData);
  });
}
