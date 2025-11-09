"use client"

import { useState, useCallback, useRef, useEffect } from "react"
import { Loader2, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

interface FinalCompositionProps {
  baseImageUrl: string
  patchUrl: string
  onComplete: (url: string) => void
  onError: (error: string) => void
}

export default function FinalComposition({ baseImageUrl, patchUrl, onComplete, onError }: FinalCompositionProps) {
  const [isLoading, setIsLoading] = useState(true)
  const [result, setResult] = useState<string | null>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const composeImages = useCallback(async () => {
    const canvas = canvasRef.current
    if (!canvas) return

    setIsLoading(true)
    try {
      // Load both images
      const baseImg = new Image()
      const patchImg = new Image()

      baseImg.crossOrigin = "anonymous"
      patchImg.crossOrigin = "anonymous"

      await Promise.all([
        new Promise<void>((resolve, reject) => {
          baseImg.onload = () => resolve()
          baseImg.onerror = reject
          baseImg.src = baseImageUrl
        }),
        new Promise<void>((resolve, reject) => {
          patchImg.onload = () => resolve()
          patchImg.onerror = reject
          patchImg.src = patchUrl
        }),
      ])

      // Set canvas dimensions to match base image
      canvas.width = baseImg.width
      canvas.height = baseImg.height

      const ctx = canvas.getContext("2d")
      if (!ctx) throw new Error("Failed to get canvas context")

      // Draw base image
      ctx.drawImage(baseImg, 0, 0)

      // Calculate scaling to preserve aspect ratio
      const scaleX = baseImg.width / patchImg.width
      const scaleY = baseImg.height / patchImg.height
      const scale = Math.min(scaleX, scaleY)

      // Calculate centered position
      const x = (baseImg.width - patchImg.width * scale) / 2
      const y = (baseImg.height - patchImg.height * scale) / 2

      // Draw patch image on top, preserving aspect ratio
      ctx.drawImage(patchImg, x, y, patchImg.width * scale, patchImg.height * scale)

      // Convert to blob and create data URL
      canvas.toBlob((blob) => {
        if (blob) {
          const url = URL.createObjectURL(blob)
          setResult(url)
          onComplete(url)
        }
      })
    } catch (err) {
      onError(err instanceof Error ? err.message : "Failed to compose images. Check CORS settings.")
    } finally {
      setIsLoading(false)
    }
  }, [baseImageUrl, patchUrl, onComplete, onError])

  useEffect(() => {
    composeImages()
  }, [composeImages])

  const downloadImage = useCallback(() => {
    if (!result) return

    const link = document.createElement("a")
    link.href = result
    link.download = "processed-image.png"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }, [result])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Step 6: Final Composition</h2>

      {isLoading && !result ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
          <p className="text-slate-600 dark:text-slate-400">Composing images...</p>
        </div>
      ) : result ? (
        <div className="space-y-4">
          <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
            <img src={result || "/placeholder.svg"} alt="Final composed" className="w-full h-auto" />
          </div>
          <div className="flex gap-2">
            <Button onClick={composeImages} variant="outline" className="flex-1 bg-transparent">
              Recompose
            </Button>
            <Button onClick={downloadImage} className="flex-1">
              <Download className="w-4 h-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      ) : null}

      {/* Hidden canvas for composition */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  )
}
