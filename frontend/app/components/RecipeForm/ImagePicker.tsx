"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, RefreshCw, Trash } from "lucide-react";
import { Blob3 } from "@/components/ui/blob";
import { Button } from "@/components/ui/button";
import { recipeImageUrl } from "../../lib/recipeImageUrl";
import { resizeImage } from "../../lib/resizeImage";
import type { RecipeDraftControls } from "./useRecipeDraft";

type ImagePickerProps = Pick<RecipeDraftControls, "draft" | "setImageFile" | "clearImage">;

/** Square photo picker (Figma "Food Image" 79:541): empty state, or a preview to change/remove. */
export const ImagePicker = ({ draft, setImageFile, clearImage }: ImagePickerProps) => {
  const input = useRef<HTMLInputElement>(null);

  // Local preview for a newly picked file; revoked when it changes or unmounts.
  const [fileUrl, setFileUrl] = useState<string | null>(null);
  useEffect(() => {
    if (!draft.imageFile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing with an external resource (object URL)
      setFileUrl(null);
      return;
    }
    const url = URL.createObjectURL(draft.imageFile);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [draft.imageFile]);

  const previewUrl = fileUrl ?? (draft.imageId ? recipeImageUrl(draft.imageId) : null);

  const pickFile = () => input.current?.click();

  const onFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = ""; // allow picking the same file again
    if (!file || !file.type.startsWith("image/")) return;
    setImageFile(await resizeImage(file));
  };

  return (
    <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-card">
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onFileChange}
        tabIndex={-1}
        aria-hidden
      />
      {previewUrl ? (
        <>
          {/* Local object URLs can't go through next/image's optimizer. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={previewUrl} alt="Recipe photo" className="size-full object-cover" />
          <div className="absolute right-2 bottom-2 flex gap-2">
            <Button type="button" variant="secondary" className="shadow-md" onClick={pickFile}>
              Change
              <RefreshCw />
            </Button>
            <Button
              type="button"
              variant="secondary"
              className="bg-card text-icon-danger shadow-md hover:bg-muted"
              onClick={clearImage}
            >
              Remove
              <Trash />
            </Button>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={pickFile}
          className="relative flex size-full flex-col items-center justify-center gap-1 outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50"
        >
          <Blob3 className="absolute inset-x-0 mx-auto h-[63%] w-[88%] text-blob-green" aria-hidden />
          <ImagePlus className="relative size-[40%]" strokeWidth={1} aria-hidden />
          <span className="relative">Add an image</span>
        </button>
      )}
    </div>
  );
};
