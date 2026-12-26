export const IMAGE_UPLOAD_MAX_SIZE_MB = 5
export const IMAGE_UPLOAD_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
] as const

export type ImageUploadValidationFailure = "type" | "size"
export type CloudinaryUploadFailure = "not-configured" | "invalid-response" | "upload-failed"

export interface CloudinaryImageUpload {
  url: string
  width: number
  height: number
}

export class CloudinaryUploadError extends Error {
  constructor(readonly reason: CloudinaryUploadFailure) {
    super(reason)
    this.name = "CloudinaryUploadError"
  }
}

/** Shared client-side constraints for unsigned image uploads. Keep these in
 * lockstep everywhere images are sent to Cloudinary so admin products and
 * community media reject the same files before upload. */
export function validateImageUploadFile(
  file: File,
  maxSizeMB = IMAGE_UPLOAD_MAX_SIZE_MB,
): ImageUploadValidationFailure | null {
  if (!(IMAGE_UPLOAD_MIME_TYPES as readonly string[]).includes(file.type)) {
    return "type"
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return "size"
  }
  return null
}

function parseCloudinaryResponse(responseText: string): CloudinaryImageUpload | null {
  try {
    const data: unknown = JSON.parse(responseText)
    if (typeof data !== "object" || data === null) return null
    const record = data as Record<string, unknown>
    const url =
      typeof record.secure_url === "string"
        ? record.secure_url
        : typeof record.url === "string"
          ? record.url
          : null
    if (
      !url ||
      typeof record.width !== "number" ||
      !Number.isFinite(record.width) ||
      typeof record.height !== "number" ||
      !Number.isFinite(record.height)
    ) {
      return null
    }
    return { url, width: record.width, height: record.height }
  } catch {
    return null
  }
}

/** Unsigned browser-to-Cloudinary image upload. This intentionally keeps the
 * existing XHR mechanism because upload progress events are not available on
 * plain fetch in every supported browser. The preset and cloud name remain
 * the public NEXT_PUBLIC_CLOUDINARY_* variables used by the admin uploader. */
export function uploadImageToCloudinary({
  file,
  folder,
  onProgress,
}: Readonly<{
  file: File
  folder: string
  onProgress?: (progress: number) => void
}>): Promise<CloudinaryImageUpload> {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET
  if (!cloudName || !uploadPreset) {
    return Promise.reject(new CloudinaryUploadError("not-configured"))
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`
  const formData = new FormData()
  formData.append("file", file)
  formData.append("upload_preset", uploadPreset)
  formData.append("folder", folder)

  return new Promise<CloudinaryImageUpload>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("POST", endpoint)
    xhr.onload = () => {
      const result = parseCloudinaryResponse(xhr.responseText)
      if (xhr.status < 200 || xhr.status >= 300) {
        reject(new CloudinaryUploadError("upload-failed"))
        return
      }
      if (!result) {
        reject(new CloudinaryUploadError("invalid-response"))
        return
      }
      resolve(result)
    }
    xhr.onerror = () => reject(new CloudinaryUploadError("upload-failed"))
    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          onProgress(Math.round((event.loaded / event.total) * 100))
        }
      }
    }
    xhr.send(formData)
  })
}
