import z from "zod";
import {
  ImageReferenceSchema,
  BlockContentSchema,
  FamilySchema,
} from "~/types";

export const WikiListItemSchema = z.object({
  _id: z.string(),
  title: z.string(),
  slug: z.object({
    current: z.string(),
  }),
  ageGroup: z.string().optional().nullable(),
  summary: z.string(),
  coverImage: ImageReferenceSchema.optional().nullable(),
  careLevel: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  featured: z.boolean().optional().default(false),
  publishedAt: z.string(),
  lastUpdated: z.string().optional().nullable(),
  authorName: z.string().optional().nullable(),
});

export const WikiSchema = z.object({
  _id: z.string(),
  title: z.string().min(1, "Title is required"),
  slug: z.object({
    current: z.string(),
  }),
  families: z.array(FamilySchema).optional().default([]).nullable(),
  ageGroup: z.string().optional().nullable(),
  summary: z.string().min(1, "Summary is required"),
  coverImage: ImageReferenceSchema.optional().nullable(),
  content: BlockContentSchema.optional().nullable(),
  careLevel: z.string().optional().nullable(),
  tags: z.array(z.string()).optional().default([]),
  featured: z.boolean().optional().default(false),
  publishedAt: z.string(),
  lastUpdated: z.string().optional().nullable(),
  authorName: z.string().optional().nullable(),
});
