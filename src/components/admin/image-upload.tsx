"use client"

import { useState, useRef } from "react"
import Image from "next/image"
import { Upload, X } from "lucide-react"
import { useI18n } from "@/components/i18n/provider"
import {
  CloudinaryUploadError,
  uploadImageToCloudinary,
  validateImageUploadFile,
} from "@/lib/cloudinary-upload"
import { interpolate } from "@/lib/i18n/shared"
import { cn } from "@/lib/utils"

interface ImageUploadProps {
  /** Initial image URL (edit mode). */
  readonly value?: string | null
  /** Called when upload completes with URL + real dimensions from Cloudinary. */
  readonly onChange: (result: { imagen_url: string; imagen_width: number; imagen_height: number } | null) => void
  readonly folder?: string
  readonly maxSizeMB?: number
}

export function ImageUpload({
  value,
  onChange,
  folder = "luisardito-shop/productos",
  maxSizeMB = 5,
}: ImageUploadProps) {
  const { dictionary } = useI18n()
  const t = dictionary.admin.upload
  const [preview, setPreview] = useState<string | null>(value ?? null)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const validateFile = (file: File): boolean => {
    const failure = validateImageUploadFile(file, maxSizeMB)
    if (failure === "type") {
      setError(t.invalidType)
      return false
    }
    if (failure === "size") {
      setError(interpolate(t.maxSize, { n: maxSizeMB }))
      return false
    }
    setError(null)
    return true
  }

  const startUpload = async (file: File) => {
    if (!validateFile(file)) return
    setIsUploading(true)
    setProgress(0)
    setError(null)

    try {
      const result = await uploadImageToCloudinary({
        file,
        folder,
        onProgress: setProgress,
      })
      setPreview(result.url)
      // Capture real dimensions from Cloudinary's response — this is the key
      // piece the legacy frontend threw away.
      onChange({
        imagen_url: result.url,
        imagen_width: result.width,
        imagen_height: result.height,
      })
    } catch (err) {
      if (err instanceof CloudinaryUploadError) {
        setError(
          err.reason === "not-configured"
            ? t.notConfigured
            : err.reason === "invalid-response"
              ? t.invalidResponse
              : t.uploadFailed,
        )
      } else {
        setError(t.uploadFailed)
      }
    } finally {
      setIsUploading(false)
      setProgress(0)
      if (fileInputRef.current) fileInputRef.current.value = ""
    }
  }

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) void startUpload(file)
  }

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!isUploading) setIsDragging(true)
  }

  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (isUploading) return
    const file = e.dataTransfer.files?.[0]
    if (file) void startUpload(file)
  }

  const handleRemove = () => {
    setPreview(null)
    setError(null)
    onChange(null)
  }

  return (
    <div className="flex flex-col gap-2">
      {preview ? (
        <div className="flex items-center gap-3">
          {/* Compact thumbnail — the live preview on the right shows the full image */}
          <div className="size-12 shrink-0 overflow-hidden rounded-sm border border-border bg-secondary">
            <Image
              src={preview}
              alt={t.uploadedAlt}
              width={48}
              height={48}
              className="size-full object-cover"
              unoptimized
            />
          </div>
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="h-8 rounded-full border border-border bg-secondary px-3 text-[13px] font-medium text-foreground transition-colors hover:bg-accent disabled:opacity-50"
            >
              {t.replace}
            </button>
            <button
              type="button"
              onClick={handleRemove}
              disabled={isUploading}
              className="flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
            >
              <X className="size-3.5" />
              {t.remove}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
          className={cn(
            "flex w-full cursor-pointer appearance-none flex-col items-center justify-center gap-1.5 rounded-sm border-2 border-dashed p-5 text-center transition-colors",
            isDragging ? "border-gold bg-gold/5" : "border-border bg-secondary hover:border-muted-foreground",
            isUploading && "cursor-not-allowed opacity-60",
          )}
        >
          <Upload className="size-5 text-muted-foreground" />
          <span className="text-[13px] font-medium text-foreground">{t.clickToUpload}</span>
          <span className="text-[12px] text-muted-foreground">{t.dragAndDrop}</span>
          <span className="text-[11px] text-muted-foreground">
            {interpolate(t.acceptedTypes, { n: maxSizeMB })}
          </span>
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={onInputChange}
        className="hidden"
      />

      {isUploading && (
        <div className="pt-1">
          <div className="h-1 overflow-hidden rounded-full bg-secondary">
            <div
              className="h-full rounded-full bg-gold transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-[12px] text-muted-foreground">{progress}%</p>
        </div>
      )}

      {error && (
        <p className="text-[12px] text-destructive">{error}</p>
      )}
    </div>
  )
}
