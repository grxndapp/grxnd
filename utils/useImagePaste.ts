"use client";
import { useEffect } from "react";

export function useImagePaste(onPaste: (file: File) => void, enabled = true) {
   useEffect(() => {
      if (!enabled) return;

      function handlePaste(event: ClipboardEvent) {
         const items = event.clipboardData?.items;

         if (!items) return;

         for (const item of Array.from(items)) {
         if (item.kind === "file" && item.type.startsWith("image/")) {
            const file = item.getAsFile();

            if (!file) continue;

            event.preventDefault();
            onPaste(file);
            break;
         }
         }
      }

      window.addEventListener("paste", handlePaste);

      return () => {
         window.removeEventListener("paste", handlePaste);
      };
   }, [onPaste, enabled]);
}