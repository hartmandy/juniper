import { defineField, defineType } from "sanity";
import { z } from "zod";

// =============================================================================
// REGION SCHEMA
// =============================================================================

export const region = defineType({
  name: "region",
  title: "Region",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Region Name",
      type: "string",
      description: "e.g., 'Pacific Northwest', 'Southeast US', 'Great Lakes'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "name",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "code",
      title: "Region Code",
      type: "string",
      description: "Short code, e.g., 'PNW', 'SE-US', 'GL'",
      validation: (Rule) => Rule.required().max(10),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      description: "Geographic boundaries and characteristics",
    }),
    defineField({
      name: "states",
      title: "States/Provinces",
      type: "array",
      of: [{ type: "string" }],
      description: "States or provinces included in this region",
    }),
    defineField({
      name: "parentRegion",
      title: "Parent Region",
      type: "reference",
      to: [{ type: "region" }],
      description:
        "Optional: for sub-regions (e.g., 'Northern California' under 'California')",
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      description: "Order for dropdowns (lower numbers first)",
      validation: (Rule) => Rule.integer().min(0),
    }),
  ],
  preview: {
    select: {
      title: "name",
      subtitle: "code",
      parent: "parentRegion.name",
    },
    prepare({ title, subtitle, parent }) {
      return {
        title,
        subtitle: parent ? `${subtitle} • Part of ${parent}` : subtitle,
      };
    },
  },
  orderings: [
    {
      title: "Display Order",
      name: "displayOrder",
      by: [{ field: "displayOrder", direction: "asc" }],
    },
    {
      title: "Name A-Z",
      name: "name",
      by: [{ field: "name", direction: "asc" }],
    },
  ],
});

// =============================================================================
// ZOD SCHEMAS
// =============================================================================

export const RegionSchema = z.object({
  _id: z.string(),
  name: z.string().min(1, "Region name is required"),
  slug: z.object({
    current: z.string(),
  }),
  code: z.string().max(10),
  description: z.string().optional().nullable(),
  states: z.array(z.string()).optional().default([]),
  parentRegion: z
    .object({
      _ref: z.string(),
      _type: z.literal("reference"),
    })
    .optional()
    .nullable(),
  displayOrder: z.number().optional().nullable(),
});

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type Region = z.infer<typeof RegionSchema>;
