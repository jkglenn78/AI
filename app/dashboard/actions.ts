"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  deleteLinkForUser,
  getLinkByShortCode,
  insertLink,
  updateLinkForUser,
} from "@/data/links";

const linkFieldsSchema = z.object({
  originalUrl: z
    .string()
    .trim()
    .max(2048, "URL is too long")
    .pipe(z.url({ protocol: /^https?$/, error: "Enter a valid http(s) URL" })),
  shortCode: z
    .string()
    .trim()
    .regex(
      /^([a-zA-Z0-9_-]{3,32})?$/,
      "Use 3–32 letters, numbers, hyphens or underscores",
    ),
  title: z.string().trim().max(255, "Title is too long"),
  isActive: z.boolean(),
});

const createLinkSchema = linkFieldsSchema;
const updateLinkSchema = linkFieldsSchema.extend({ id: z.number().int() });
const deleteLinkSchema = z.object({ id: z.number().int() });

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
export type DeleteLinkInput = z.infer<typeof deleteLinkSchema>;

type ActionResult = { success: true } | { success: false; error: string };

const ALPHABET = "abcdefghijklmnopqrstuvwxyz0123456789";

function generateShortCode(length = 7) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

function firstError(error: z.ZodError) {
  return error.issues[0]?.message ?? "Invalid input";
}

export async function createLink(input: CreateLinkInput): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstError(parsed.error) };

  const { shortCode, title, ...rest } = parsed.data;
  const code = shortCode || generateShortCode();

  if (await getLinkByShortCode(code)) {
    return { success: false, error: "That short code is already taken" };
  }

  try {
    await insertLink({ ...rest, shortCode: code, title: title || null, userId });
  } catch {
    return { success: false, error: "Could not create the link" };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function updateLink(input: UpdateLinkInput): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = updateLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstError(parsed.error) };

  const { id, shortCode, title, ...rest } = parsed.data;
  if (!shortCode) return { success: false, error: "Short code is required" };

  const existing = await getLinkByShortCode(shortCode);
  if (existing && existing.id !== id) {
    return { success: false, error: "That short code is already taken" };
  }

  try {
    const link = await updateLinkForUser(userId, id, {
      ...rest,
      shortCode,
      title: title || null,
    });
    if (!link) return { success: false, error: "Link not found" };
  } catch {
    return { success: false, error: "Could not update the link" };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteLink(input: DeleteLinkInput): Promise<ActionResult> {
  const { userId } = await auth();
  if (!userId) return { success: false, error: "Unauthorized" };

  const parsed = deleteLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: firstError(parsed.error) };

  try {
    const link = await deleteLinkForUser(userId, parsed.data.id);
    if (!link) return { success: false, error: "Link not found" };
  } catch {
    return { success: false, error: "Could not delete the link" };
  }

  revalidatePath("/dashboard");
  return { success: true };
}
