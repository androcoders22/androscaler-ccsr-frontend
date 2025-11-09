"use client"

import type React from "react"

import { useCallback, useState, useRef } from "react"
import { Upload, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface ImageUploadProps {
  onComplete: (url: string) => void
  onError: (error: string) => void
}

export default function ImageUpload({ onComplete, onError }: ImageUploadProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [preview, setPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadFile = useCallback(
    async (file: File) => {
      setIsLoading(true)
      try {
        const formData = new FormData()
        formData.append("file", file)

        const response = await fetch("http://45.194.3.227:8001/upload?folder=temp", {
          method: "POST",
          body: formData,
        })

        if (!response.ok) {
          throw new Error("Upload failed")
        }

        const data = await response.json()
        const fullUrl = `http://45.194.3.227:8001${data.url}`

        setPreview(fullUrl)
        onComplete(fullUrl)
      } catch (err) {
        onError(err instanceof Error ? err.message : "Upload failed")
      } finally {
        setIsLoading(false)
      }
    },
    [onComplete, onError],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()

      const files = e.dataTransfer.files
      if (files.length > 0) {
        uploadFile(files[0])
      }
    },
    [uploadFile],
  )

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.currentTarget.files
      if (files && files.length > 0) {
        uploadFile(files[0])
      }
    },
    [uploadFile],
  )

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Step 1: Upload Image</h2>

      {preview ? (
        <div className="space-y-4">
          <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
            <img src={preview || "/placeholder.svg"} alt="Uploaded preview" className="w-full h-auto" />
          </div>
          <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="w-full">
            Upload Different Image
          </Button>
        </div>
      ) : (
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg p-8 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition"
        >
          <Upload className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <p className="text-slate-700 dark:text-slate-300 font-medium">Drag and drop your image here</p>
          <p className="text-slate-500 dark:text-slate-400 text-sm">or click to select a file</p>
        </div>
      )}

      <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />

      {isLoading && (
        <div className="flex items-center justify-center gap-2 text-slate-600 dark:text-slate-400">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Uploading...</span>
        </div>
      )}
    </div>
  )
}
