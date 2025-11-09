"use client"

import { useState, useCallback } from "react"
import { Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"

interface OCRDetectionProps {
  imageUrl: string
  onComplete: (url: string) => void
  onError: (error: string) => void
}

export default function OCRDetection({ imageUrl, onComplete, onError }: OCRDetectionProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<{ url: string; detections: number } | null>(null)
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.6)

  const processOCR = useCallback(async () => {
    setIsLoading(true)
    try {
      const response = await fetch("http://45.194.3.227:8001/ocr/detect-text-transparent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          image_link: imageUrl,
          confidence_threshold: confidenceThreshold,
        }),
      })

      if (!response.ok) {
        throw new Error("OCR detection failed")
      }

      const data = await response.json()
      const fullUrl = `http://45.194.3.227:8001${data.url}`

      setResult({ url: fullUrl, detections: data.detections_count })
      onComplete(fullUrl)
    } catch (err) {
      onError(err instanceof Error ? err.message : "OCR detection failed")
    } finally {
      setIsLoading(false)
    }
  }, [imageUrl, confidenceThreshold, onComplete, onError])

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Step 5: OCR & Text Detection</h2>

      {result ? (
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <p className="text-sm text-blue-900 dark:text-blue-200">✓ Detected {result.detections} text regions</p>
          </div>
          <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
            <img src={result.url || "/placeholder.svg"} alt="OCR patch" className="w-full h-auto" />
          </div>
          <Button onClick={processOCR} variant="outline" className="w-full bg-transparent">
            Reprocess
          </Button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Confidence Threshold: {confidenceThreshold.toFixed(2)}
            </label>
            <input
              type="range"
              min="0.1"
              max="0.99"
              step="0.05"
              value={confidenceThreshold}
              onChange={(e) => setConfidenceThreshold(Number.parseFloat(e.target.value))}
              className="w-full"
            />
          </div>
          <Button onClick={processOCR} disabled={isLoading} className="w-full" size="lg">
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Detecting Text...
              </>
            ) : (
              "Detect Text & Generate Patch"
            )}
          </Button>
        </div>
      )}
    </div>
  )
}
