"use client";

import { useState } from "react";
import ImageUpload from "@/components/image-upload";
import ColorCorrection from "@/components/color-correction";
import Upscale from "@/components/upscale";
import OCRDetection from "@/components/ocr-detection";
import FinalComposition from "@/components/final-composition";
import { Card } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

type ProcessingState = {
  originalUrl: string | null;
  colorCorrectedUrl: string | null;
  metadataFixedUrl: string | null;
  upscaledUrl: string | null;
  patchUrl: string | null;
  finalImageUrl: string | null;
};

export default function Home() {
  const [state, setState] = useState<ProcessingState>({
    originalUrl: null,
    colorCorrectedUrl: null,
    metadataFixedUrl: null,
    upscaledUrl: null,
    patchUrl: null,
    finalImageUrl: null,
  });
  const [error, setError] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);

  const handleUploadComplete = (url: string) => {
    setState((prev) => ({ ...prev, originalUrl: url }));
    setCurrentStep(1);
    setError(null);
  };

  const handleColorCorrectionComplete = (
    colorCorrectedUrl: string,
    metadataFixedUrl: string
  ) => {
    setState((prev) => ({
      ...prev,
      colorCorrectedUrl,
      metadataFixedUrl,
    }));
    setCurrentStep(2);
    setError(null);
  };

  const handleUpscaleComplete = (url: string) => {
    setState((prev) => ({ ...prev, upscaledUrl: url }));
    setCurrentStep(3);
    setError(null);
  };

  const handleOCRComplete = (url: string) => {
    setState((prev) => ({ ...prev, patchUrl: url }));
    setCurrentStep(4);
    setError(null);
  };

  const handleCompositionComplete = (url: string) => {
    setState((prev) => ({ ...prev, finalImageUrl: url }));
    setError(null);
  };

  const handleError = (errorMsg: string) => {
    setError(errorMsg);
  };

  const handleReset = () => {
    setState({
      originalUrl: null,
      colorCorrectedUrl: null,
      metadataFixedUrl: null,
      upscaledUrl: null,
      patchUrl: null,
      finalImageUrl: null,
    });
    setCurrentStep(0);
    setError(null);
  };

  return (
    <main className="min-h-screen bg-linear-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-slate-50 mb-2">
            Image Processing Pipeline
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Upload an image and enhance it through our 4-step processing
            pipeline
          </p>
        </div>

        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Progress Indicator */}
        <div className="mb-8 flex gap-2 justify-between md:flex-row flex-wrap">
          {[
            { step: 0, label: "Upload" },
            { step: 1, label: "Color Correction" },
            { step: 2, label: "Upscale" },
            { step: 3, label: "OCR Detection" },
            { step: 4, label: "Composition" },
          ].map(({ step, label }) => (
            <div key={step} className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold transition-all ${
                  currentStep >= step
                    ? "bg-blue-600 text-white"
                    : "bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400"
                }`}
              >
                {step + 1}
              </div>
              <span className="text-xs mt-2 text-center text-slate-600 dark:text-slate-400">
                {label}
              </span>
            </div>
          ))}
        </div>

        {/* Steps Container */}
        <div className="space-y-6">
          {/* Step 0: Upload */}
          <Card className="p-6">
            <ImageUpload
              onComplete={handleUploadComplete}
              onError={handleError}
            />
          </Card>

          {/* Step 1: Color Correction & Metadata Fix */}
          {state.originalUrl && (
            <Card className="p-6">
              <ColorCorrection
                imageUrl={state.originalUrl}
                originalUrl={state.originalUrl}
                onComplete={handleColorCorrectionComplete}
                onError={handleError}
              />
            </Card>
          )}

          {/* Step 2: Upscale */}
          {state.metadataFixedUrl && (
            <Card className="p-6">
              <Upscale
                imageUrl={state.metadataFixedUrl}
                onComplete={handleUpscaleComplete}
                onError={handleError}
              />
            </Card>
          )}

          {/* Step 3: OCR Detection */}
          {state.metadataFixedUrl && (
            <Card className="p-6">
              <OCRDetection
                imageUrl={state.metadataFixedUrl}
                onComplete={handleOCRComplete}
                onError={handleError}
              />
            </Card>
          )}

          {/* Step 4: Final Composition */}
          {state.patchUrl && (
            <Card className="p-6">
              <FinalComposition
                baseImageUrl={state.upscaledUrl!}
                patchUrl={state.patchUrl}
                onComplete={handleCompositionComplete}
                onError={handleError}
              />
            </Card>
          )}

          {/* Final Result */}
          {state.finalImageUrl && (
            <Card className="p-6 bg-slate-50 dark:bg-slate-900">
              <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">
                ✨ Final Result
              </h3>
              <div className="rounded-lg overflow-hidden bg-white dark:bg-slate-800">
                <img
                  src={state.finalImageUrl || "/placeholder.svg"}
                  alt="Final processed image"
                  className="w-full h-auto"
                />
              </div>
              <button
                onClick={handleReset}
                className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
              >
                Process Another Image
              </button>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}
