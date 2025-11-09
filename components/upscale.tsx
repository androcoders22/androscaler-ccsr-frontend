"use client"

import { useState, useCallback } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface UpscaleProps {
  imageUrl: string
  onComplete: (url: string) => void
  onError: (error: string) => void
}

export default function Upscale({ imageUrl, onComplete, onError }: UpscaleProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const processUpscale = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch("http://45.194.3.227:8000/upscale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image_url: imageUrl }),
      })

      if (!response.ok) {
        throw new Error("Upscale failed")
      }

      const data = await response.json()
      setResult(data.link)
      onComplete(data.link)
    } catch (err) {
      onError(err instanceof Error ? err.message : "Upscale failed")
    } finally {
      setIsLoading(false)
    }
  }, [imageUrl, onComplete, onError])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Step 3: Upscale Image</h2>

      {result ? (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Original Resolution</p>
              <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
                <img src={imageUrl || "/placeholder.svg"} alt="Original" className="w-full h-auto" />
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">Upscaled</p>
              <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
                <img src={result || "/placeholder.svg"} alt="Upscaled" className="w-full h-auto" />
              </div>
            </div>
          </div>
          <Button onClick={processUpscale} variant="outline" className="w-full bg-transparent">
            Reprocess
          </Button>
        </div>
      ) : (
        <Button onClick={processUpscale} disabled={isLoading} className="w-full" size="lg">
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Upscaling...
            </>
          ) : (
            "Upscale Image"
          )}
        </Button>
      )}
    </div>
  )
}
