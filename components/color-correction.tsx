"use client";

import { useState, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ColorCorrectionProps {
  imageUrl: string;
  originalUrl: string;
  onComplete: (colorCorrectedUrl: string, metadataFixedUrl: string) => void;
  onError: (error: string) => void;
}

export default function ColorCorrection({
  imageUrl,
  originalUrl,
  onComplete,
  onError,
}: ColorCorrectionProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [metadataFixResult, setMetadataFixResult] = useState<string | null>(
    null
  );
  const [isFixingMetadata, setIsFixingMetadata] = useState(false);

  const processMetadataFix = useCallback(
    async (colorCorrectedUrl: string) => {
      setIsFixingMetadata(true);
      try {
        const response = await fetch(
          "http://45.194.3.227:8001/fix-image-misc",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              before: originalUrl,
              after: colorCorrectedUrl,
            }),
          }
        );

        if (!response.ok) {
          throw new Error("Metadata fix failed");
        }

        const data = await response.json();
        const fullUrl = `http://45.194.3.227:8001${data.url}`;

        setMetadataFixResult(fullUrl);
        onComplete(colorCorrectedUrl, fullUrl);
      } catch (err) {
        onError(err instanceof Error ? err.message : "Metadata fix failed");
      } finally {
        setIsFixingMetadata(false);
      }
    },
    [originalUrl, onComplete, onError]
  );

  const processColorCorrection = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetch(
        "http://45.194.3.227:8001/color-correction",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image_link: imageUrl }),
        }
      );

      if (!response.ok) {
        throw new Error("Color correction failed");
      }

      const data = await response.json();
      const fullUrl = `http://45.194.3.227:8001${data.url}`;

      setResult(fullUrl);
      await processMetadataFix(fullUrl);
    } catch (err) {
      onError(err instanceof Error ? err.message : "Color correction failed");
    } finally {
      setIsLoading(false);
    }
  }, [imageUrl, processMetadataFix, onError]);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-50">
        Step 2: Color Correction & Metadata Fix
      </h2>

      {metadataFixResult ? (
        <div className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                Original
              </p>
              <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
                <img
                  src={imageUrl || "/placeholder.svg"}
                  alt="Original"
                  className="w-full h-auto"
                />
              </div>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-2">
                Color Corrected & Metadata Fixed
              </p>
              <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
                <img
                  src={metadataFixResult || "/placeholder.svg"}
                  alt="Processed"
                  className="w-full h-auto"
                />
              </div>
            </div>
          </div>
          <Button
            onClick={processColorCorrection}
            variant="outline"
            className="w-full bg-transparent"
          >
            Reprocess
          </Button>
        </div>
      ) : (
        <Button
          onClick={processColorCorrection}
          disabled={isLoading || isFixingMetadata}
          className="w-full"
          size="lg"
        >
          {isLoading || isFixingMetadata ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              {isFixingMetadata
                ? "Fixing Metadata..."
                : "Applying Color Correction..."}
            </>
          ) : (
            "Apply Color Correction"
          )}
        </Button>
      )}
    </div>
  );
}
