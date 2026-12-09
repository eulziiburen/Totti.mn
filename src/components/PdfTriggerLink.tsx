"use client";

import type { AnchorHTMLAttributes } from "react";
import { usePdfModal } from "@/components/PdfModalProvider";
import type { PdfKey } from "@/lib/data";

export function PdfTriggerLink({
  pdfKey,
  className,
  children,
  ...rest
}: {
  pdfKey: PdfKey;
  children: React.ReactNode;
} & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { open, documents } = usePdfModal();
  // If this PDF was deleted in the admin, fall back to another one; hide the link if none is left.
  const key = documents[pdfKey]
    ? pdfKey
    : (Object.keys(documents) as PdfKey[]).find((k) => documents[k]);
  if (!key) return null;

  return (
    <a
      href={`#players-${key}`}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        open(key);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
