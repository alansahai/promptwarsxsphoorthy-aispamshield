"use client";

import Image from "next/image";
import React, { useEffect, useId, useRef, useState } from "react";
import {
  buildSelectedImageData,
  formatKilobytes,
  type SelectedImageData,
  validateSelectedFile,
} from "@/components/analyzer/imageFileHelpers";
import { MAX_TEXT_LENGTH } from "@/config/constants";

export type { SelectedImageData };

interface ImageUploadPanelProps {
  selectedImage: SelectedImageData | null;
  contextText: string;
  error: string | null;
  disabled: boolean;
  onImageChange: (image: SelectedImageData | null, validationError: string | null) => void;
  onContextTextChange: (value: string) => void;
}

function ImagePreviewCard({
  image,
  disabled,
  onRemove,
}: {
  image: SelectedImageData;
  disabled: boolean;
  onRemove: () => void;
}): React.JSX.Element {
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border-subtle bg-surface-elevated p-3 sm:flex-row sm:items-center">
      <Image
        src={image.previewUrl}
        alt={`Preview of uploaded screenshot ${image.fileName}`}
        width={200}
        height={160}
        unoptimized
        className="max-h-40 max-w-full rounded-md border border-border-subtle object-contain sm:max-w-[200px]"
      />
      <div className="flex flex-1 flex-col gap-2">
        <p className="text-sm font-medium text-text-primary break-all">{image.fileName}</p>
        <p className="text-xs text-text-secondary">
          {image.mimeType} · {formatKilobytes(image.sizeBytes)}
        </p>
        <div>
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-border-strong bg-surface-muted px-3 py-2 text-xs font-semibold text-text-primary hover:bg-surface-subtle focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            Remove screenshot
          </button>
        </div>
      </div>
    </div>
  );
}

function ScreenshotContextField({
  contextText,
  disabled,
  onChange,
}: {
  contextText: string;
  disabled: boolean;
  onChange: (value: string) => void;
}): React.JSX.Element {
  const noteId = useId();
  return (
    <div>
      <label htmlFor={noteId} className="block text-sm font-semibold text-text-primary">
        Optional context (where did you receive this?)
      </label>
      <textarea
        id={noteId}
        name="screenshotContext"
        rows={2}
        maxLength={MAX_TEXT_LENGTH}
        disabled={disabled}
        value={contextText}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Example: Received on WhatsApp from an unknown number claiming to be my bank..."
        className="mt-1.5 w-full rounded-xl border border-border-strong bg-surface-elevated p-3 text-base text-text-primary placeholder:text-text-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      />
    </div>
  );
}

function ScreenshotDropZone(props: {
  fileInputId: string;
  describedBy: string;
  hasError: boolean;
  disabled: boolean;
  isReading: boolean;
  selectedImage: SelectedImageData | null;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
  onFileChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
}): React.JSX.Element {
  const { fileInputId, describedBy, hasError, disabled, isReading, selectedImage, fileInputRef } =
    props;
  return (
    <div className="mt-2.5 flex flex-col gap-3 rounded-xl border-2 border-dashed border-border-strong bg-surface-muted p-4">
      <input
        ref={fileInputRef}
        id={fileInputId}
        name="screenshot"
        type="file"
        accept="image/png,image/jpeg,image/webp"
        disabled={disabled || isReading}
        aria-describedby={describedBy}
        aria-invalid={hasError}
        onChange={props.onFileChange}
        className="block w-full min-h-[44px] cursor-pointer text-sm text-text-primary file:mr-4 file:min-h-[40px] file:cursor-pointer file:rounded-lg file:border file:border-border-strong file:bg-surface-elevated file:px-3.5 file:py-2 file:text-sm file:font-semibold file:text-text-primary hover:file:bg-surface-subtle focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
      />
      {isReading ? <p className="text-sm text-text-secondary">Preparing screenshot...</p> : null}
      {selectedImage ? (
        <ImagePreviewCard image={selectedImage} disabled={disabled} onRemove={props.onRemove} />
      ) : null}
    </div>
  );
}

function useFileSelection(
  selectedImage: SelectedImageData | null,
  onImageChange: (image: SelectedImageData | null, validationError: string | null) => void,
  fileInputRef: React.RefObject<HTMLInputElement | null>,
): {
  isReading: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => Promise<void>;
  onRemove: () => void;
} {
  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    const url = selectedImage?.previewUrl;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [selectedImage?.previewUrl]);

  const onFileChange = async (event: React.ChangeEvent<HTMLInputElement>): Promise<void> => {
    const file = event.target.files?.[0];
    if (!file) return onImageChange(null, null);
    const err = validateSelectedFile(file);
    if (err) {
      event.target.value = "";
      return onImageChange(null, err);
    }
    setIsReading(true);
    try {
      onImageChange(await buildSelectedImageData(file), null);
    } catch {
      onImageChange(null, "Unable to read the selected screenshot. Please try another file.");
    } finally {
      setIsReading(false);
    }
  };

  const onRemove = (): void => {
    if (fileInputRef.current) fileInputRef.current.value = "";
    onImageChange(null, null);
  };

  return { isReading, onFileChange, onRemove };
}

function UploadLabelHeader({
  fileInputId,
  hintId,
}: {
  fileInputId: string;
  hintId: string;
}): React.JSX.Element {
  return (
    <>
      <label htmlFor={fileInputId} className="block text-sm font-semibold text-text-primary">
        Upload a screenshot (PNG, JPG, or WebP)
      </label>
      <p id={hintId} className="mt-1 text-xs text-text-secondary">
        Max size 4 MB. Sent securely for one-time inspection and never stored.
      </p>
    </>
  );
}

/**
 * Lazy-loaded screenshot uploader supporting PNG/JPG/WebP up to 4 MB.
 * Images stay strictly in browser memory and are never persisted.
 */
export function ImageUploadPanel(props: ImageUploadPanelProps): React.JSX.Element {
  const { selectedImage, contextText, error, disabled, onImageChange, onContextTextChange } = props;
  const fileInputId = useId();
  const hintId = useId();
  const errorId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { isReading, onFileChange, onRemove } = useFileSelection(
    selectedImage,
    onImageChange,
    fileInputRef,
  );

  return (
    <div className="space-y-4">
      <div>
        <UploadLabelHeader fileInputId={fileInputId} hintId={hintId} />
        <ScreenshotDropZone
          fileInputId={fileInputId}
          describedBy={error ? `${hintId} ${errorId}` : hintId}
          hasError={Boolean(error)}
          disabled={disabled}
          isReading={isReading}
          selectedImage={selectedImage}
          fileInputRef={fileInputRef}
          onFileChange={(e) => void onFileChange(e)}
          onRemove={onRemove}
        />
        {error ? (
          <p id={errorId} role="alert" className="mt-2 text-sm font-medium text-danger-text">
            {error}
          </p>
        ) : null}
      </div>
      <ScreenshotContextField
        contextText={contextText}
        disabled={disabled}
        onChange={onContextTextChange}
      />
    </div>
  );
}
