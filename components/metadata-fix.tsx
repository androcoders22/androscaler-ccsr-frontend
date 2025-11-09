"use client"

import { useState, useCallback } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface MetadataFixProps {
  originalUrl: string
  upscaledUrl: string
  onComplete: (url: string) => void
  onError: (error: string) => void
}

export default function MetadataFix({ originalUrl, upscaledUrl, onComplete, onError }: MetadataFixProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<string | null>(null)

  const processMetadataFix = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch("http://45.194.3.227:8001/fix-image-misc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          before: originalUrl,
          after: upscaledUrl,
        }),
      })

      if (!response.ok) {
        throw new Error("Metadata fix failed")
      }

      const data = await response.json()
      const fullUrl = `http://45.194.3.227:8001${data.url}`

      setResult(fullUrl)
      onComplete(fullUrl)
    } catch (err) {
      onError(err instanceof Error ? err.message : "Metadata fix failed")
    } finally {
      setIsLoading(false)
    }
  }, [originalUrl, upscaledUrl, onComplete, onError])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Step 4: Metadata & Misc Fix</h2>

      {result ? (
        <div className="space-y-4">
          <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
            <img src={result || "/placeholder.svg"} alt="Metadata fixed" className="w-full h-auto" />
          </div>
          <Button onClick={processMetadataFix} variant="outline" className="w-full bg-transparent">
            Reprocess
          </Button>
        </div>
      ) : (
        <Button onClick={processMetadataFix} disabled={isLoading} className="w-full" size="lg">
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            "Fix Metadata & Misc"
          )}
        </Button>
      )}
    </div>
  )
}
