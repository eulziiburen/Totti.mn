"use client";

import { useState, useTransition } from "react";
import { deletePlayerDocument, uploadPlayerDocument } from "./pdf-actions";
import { SubmitButton } from "@/components/admin/SubmitButton";
import type { PdfDocuments, PdfKey } from "@/lib/data";

const LABELS: Record<PdfKey, string> = { male: "Эрэгтэй", female: "Эмэгтэй" };

function DocUploadRow({ docKey, doc }: { docKey: PdfKey; doc: PdfDocuments[PdfKey] }) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deleting, startDelete] = useTransition();
  // Bumped after a successful upload to reset the file input.
  const [formKey, setFormKey] = useState(0);

  function handleDelete() {
    if (!doc) return;
    if (!confirm(`"${doc.name}" файлыг устгах уу?`)) return;
    setError(null);
    startDelete(async () => {
      const res = await deletePlayerDocument(docKey);
      if (res.error) setError(res.error);
    });
  }

  return (
    <form
      key={formKey}
      action={async (formData) => {
        setError(null);
        const res = await uploadPlayerDocument(docKey, formData);
        if (res.error) {
          setError(res.error);
        } else {
          setFileName(null);
          setFormKey((k) => k + 1);
        }
      }}
      className="flex flex-wrap items-center gap-4 border-b border-line px-5 py-4 last:border-b-0"
    >
      <div className="min-w-[90px]">
        <span className="text-xs font-bold uppercase tracking-wide text-muted">
          {doc?.label ?? LABELS[docKey]}
        </span>
      </div>
      {doc ? (
        <a
          href={doc.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm underline decoration-line-strong underline-offset-2 hover:decoration-chalk"
        >
          {doc.name}
        </a>
      ) : (
        <span className="text-sm italic text-muted">Файл байхгүй</span>
      )}
      <input
        type="file"
        name="file"
        accept="application/pdf"
        onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
        className="flex-1 text-xs text-muted file:mr-3 file:border file:border-line-strong file:bg-bg-0 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:uppercase file:tracking-wide"
      />
      <SubmitButton label={doc ? "Солих" : "Оруулах"} pendingLabel="Илгээж байна…" />
      {doc && (
        <button
          type="button"
          onClick={handleDelete}
          disabled={deleting}
          className="inline-flex items-center gap-2 border border-red-600 px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-red-600 hover:bg-red-600 hover:text-white disabled:opacity-60"
        >
          {deleting ? "Устгаж байна…" : "Устгах"}
        </button>
      )}
      {error && <p className="w-full text-[13px] font-semibold text-red-600">{error}</p>}
      {fileName && !error && (
        <p className="w-full text-[13px] text-muted">Сонгосон: {fileName}</p>
      )}
    </form>
  );
}

export function PlayerDocumentsSection({ documents }: { documents: PdfDocuments }) {
  return (
    <div className="mb-8">
      <h2 className="mb-3 text-sm font-bold uppercase tracking-wide text-muted">
        Тамирчдын танилцуулга PDF
      </h2>
      <div className="border border-line-strong bg-bg-0">
        <DocUploadRow docKey="male" doc={documents.male} />
        <DocUploadRow docKey="female" doc={documents.female} />
      </div>
    </div>
  );
}
