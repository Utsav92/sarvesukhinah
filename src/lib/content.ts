import { z } from "zod";

export const PLACEHOLDER = "Description pending editorial review.";
/** A service may be published only with real, original copy. */
export const canPublishService = (summary: string) => summary.trim().length >= 60 && summary.trim() !== PLACEHOLDER;

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
export const serviceEditSchema = z.object({
  summary: z.string().trim().max(600),
  significance: z.string().trim().max(2000).optional().default(""),
  samagri: z.string().max(2000).transform(lines).pipe(z.array(z.string().max(80)).max(60)),
  aliases: z.string().max(500).transform((s) => s.split(",").map((x) => x.trim()).filter(Boolean)).pipe(z.array(z.string().max(80)).max(20)),
  seoTitle: z.string().trim().max(70).optional().default(""),
  seoDescription: z.string().trim().max(170).optional().default(""),
  status: z.enum(["DRAFT", "REVIEW", "PUBLISHED", "ARCHIVED"]),
}).refine((d) => d.status !== "PUBLISHED" || canPublishService(d.summary), { message: "To publish, write a real summary of at least 60 characters (not the placeholder).", path: ["summary"] });

export const articleSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(20, "Write at least 20 characters").max(6000),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
});
