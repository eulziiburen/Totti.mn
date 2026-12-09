"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { del } from "@vercel/blob";
import { db } from "@/db/client";
import { playerDocuments } from "@/db/schema";
import { isAuthenticated } from "@/lib/auth";
import { uploadPdf } from "@/lib/upload";
import type { PdfKey } from "@/lib/data";

// Actions return { error } instead of throwing: in production Next.js hides thrown
// messages, so the admin would only see a minified React error.
export type PdfActionResult = { error: string | null };

const LABELS: Record<PdfKey, string> = { male: "Эрэгтэй", female: "Эмэгтэй" };

function isPdfKey(key: unknown): key is PdfKey {
  return key === "male" || key === "female";
}

async function saveRow(key: PdfKey, fileName: string, url: string) {
  const label = LABELS[key];
  const existing = await db.select().from(playerDocuments).where(eq(playerDocuments.key, key));
  if (existing.length > 0) {
    await db
      .update(playerDocuments)
      .set({ url, fileName, label })
      .where(eq(playerDocuments.key, key));
  } else {
    await db.insert(playerDocuments).values({ key, label, fileName, url });
  }
  return existing[0]?.url ?? null;
}

async function deleteBlob(url: string | null) {
  if (!url || !url.includes(".blob.vercel-storage.com")) return;
  try {
    await del(url);
  } catch (err) {
    console.error("Failed to delete old PDF blob", err);
  }
}

function revalidate() {
  revalidatePath("/tt-admin/roster");
  revalidatePath("/", "layout");
}

export async function uploadPlayerDocument(
  key: PdfKey,
  formData: FormData
): Promise<PdfActionResult> {
  try {
    if (!(await isAuthenticated())) return { error: "Нэвтрээгүй байна." };
    if (!isPdfKey(key)) return { error: "Буруу төрөл." };
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0) {
      return { error: "PDF файл сонгоно уу." };
    }
    const url = await uploadPdf(file, "documents");
    const oldUrl = await saveRow(key, file.name, url);
    if (oldUrl !== url) await deleteBlob(oldUrl);
    revalidate();
    return { error: null };
  } catch (err) {
    console.error("uploadPlayerDocument failed", err);
    return { error: err instanceof Error ? err.message : "Алдаа гарлаа." };
  }
}

export async function deletePlayerDocument(key: PdfKey): Promise<PdfActionResult> {
  try {
    if (!(await isAuthenticated())) return { error: "Нэвтрээгүй байна." };
    if (!isPdfKey(key)) return { error: "Буруу төрөл." };
    // Keep the row with an empty url so the static fallback in data.ts doesn't come back.
    const oldUrl = await saveRow(key, "", "");
    await deleteBlob(oldUrl);
    revalidate();
    return { error: null };
  } catch (err) {
    console.error("deletePlayerDocument failed", err);
    return { error: err instanceof Error ? err.message : "Алдаа гарлаа." };
  }
}
