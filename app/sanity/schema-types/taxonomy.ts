import { defineField, defineType } from "sanity";
import { z } from "zod";

// =============================================================================
// KINGDOM SCHEMA
// =============================================================================

export const kingdom = defineType({
  name: "kingdom",
  title: "Kingdom",
  type: "document",
  fields: [
    defineField({
      name: "scientificName",
      title: "Scientific Name",
      type: "string",
      description: "e.g., 'Animalia'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "commonName",
      title: "Common Name",
      type: "string",
      description: "e.g., 'Animals'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "scientificName",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "scientificName",
      subtitle: "commonName",
    },
  },
});

// =============================================================================
// PHYLUM SCHEMA
// =============================================================================

export const phylum = defineType({
  name: "phylum",
  title: "Phylum",
  type: "document",
  fields: [
    defineField({
      name: "scientificName",
      title: "Scientific Name",
      type: "string",
      description: "e.g., 'Chordata'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "commonName",
      title: "Common Name",
      type: "string",
      description: "e.g., 'Vertebrates'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "scientificName",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "kingdom",
      title: "Kingdom",
      type: "reference",
      to: [{ type: "kingdom" }],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "scientificName",
      subtitle: "commonName",
      kingdom: "kingdom.scientificName",
    },
    prepare({ title, subtitle, kingdom }) {
      return {
        title,
        subtitle: `${subtitle} • ${kingdom || ""}`,
      };
    },
  },
});

// =============================================================================
// CLASS SCHEMA
// =============================================================================

export const taxonomyClass = defineType({
  name: "taxonomyClass",
  title: "Class",
  type: "document",
  fields: [
    defineField({
      name: "scientificName",
      title: "Scientific Name",
      type: "string",
      description: "e.g., 'Mammalia'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "commonName",
      title: "Common Name",
      type: "string",
      description: "e.g., 'Mammals'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "scientificName",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "phylum",
      title: "Phylum",
      type: "reference",
      to: [{ type: "phylum" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      description: "Brief description for display",
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "scientificName",
      subtitle: "commonName",
      phylum: "phylum.scientificName",
    },
    prepare({ title, subtitle, phylum }) {
      const display = title;
      return {
        title: display,
        subtitle: `${subtitle} • ${phylum || ""}`,
      };
    },
  },
});

// =============================================================================
// ORDER SCHEMA
// =============================================================================

export const order = defineType({
  name: "order",
  title: "Order",
  type: "document",
  fields: [
    defineField({
      name: "scientificName",
      title: "Scientific Name",
      type: "string",
      description: "e.g., 'Rodentia'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "commonName",
      title: "Common Name",
      type: "string",
      description: "e.g., 'Rodents'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "scientificName",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "class",
      title: "Class",
      type: "reference",
      to: [{ type: "taxonomyClass" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      description: "Brief description of this order",
    }),
  ],
  preview: {
    select: {
      title: "scientificName",
      subtitle: "commonName",
      class: "class.scientificName",
    },
    prepare({ title, subtitle, class: taxonomyClass }) {
      return {
        title,
        subtitle: `${subtitle} • ${taxonomyClass || ""}`,
      };
    },
  },
});

// =============================================================================
// FAMILY SCHEMA (Primary organizational level)
// =============================================================================

export const family = defineType({
  name: "family",
  title: "Family",
  type: "document",
  fields: [
    defineField({
      name: "scientificName",
      title: "Scientific Name",
      type: "string",
      description: "e.g., 'Sciuridae'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "commonName",
      title: "Common Name",
      type: "string",
      description: "e.g., 'Squirrels'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "commonName",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "order",
      title: "Order",
      type: "reference",
      to: [{ type: "order" }],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      description: "Brief description for rehabbers",
    }),
    defineField({
      name: "careNotes",
      title: "General Care Notes",
      type: "text",
      description: "Common care considerations for this family",
    }),
    defineField({
      name: "displayOrder",
      title: "Display Order",
      type: "number",
      description: "Order to display families (lower numbers first)",
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: "coverImage",
      title: "Cover Image",
      type: "image",
      options: {
        hotspot: true,
      },
    }),
  ],
  preview: {
    select: {
      title: "commonName",
      subtitle: "scientificName",
      order: "order.commonName",
    },
    prepare({ title, subtitle, order }) {
      const display = title;
      return {
        title: display,
        subtitle: `${subtitle} • ${order || ""}`,
      };
    },
  },
});

// =============================================================================
// GENUS SCHEMA
// =============================================================================

export const genus = defineType({
  name: "genus",
  title: "Genus",
  type: "document",
  fields: [
    defineField({
      name: "scientificName",
      title: "Scientific Name",
      type: "string",
      description: "e.g., 'Sciurus'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "commonName",
      title: "Common Name",
      type: "string",
      description: "e.g., 'Tree Squirrels'",
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "scientificName",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "family",
      title: "Family",
      type: "reference",
      to: [{ type: "family" }],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: "scientificName",
      subtitle: "commonName",
      family: "family.commonName",
    },
    prepare({ title, subtitle, family }) {
      return {
        title,
        subtitle: subtitle ? `${subtitle} • ${family}` : family || "",
      };
    },
  },
});

// =============================================================================
// ZOD SCHEMAS
// =============================================================================

// Kingdom schemas
export const KingdomSchema = z.object({
  _id: z.string(),
  scientificName: z.string(),
  commonName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
});

// Phylum schemas
export const PhylumSchema = z.object({
  _id: z.string(),
  scientificName: z.string(),
  commonName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
  kingdom: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
  }),
});

// Class schemas
export const ClassSchema = z.object({
  _id: z.string().optional().nullable(),
  scientificName: z.string().optional().nullable(),
  commonName: z.string().optional().nullable(),
  slug: z
    .object({
      current: z.string(),
    })
    .optional()
    .nullable(),
  phylum: z
    .object({
      _ref: z.string(),
      _type: z.literal("reference"),
    })
    .optional()
    .nullable(),
  description: z.string().optional().nullable(),
});

// Order schemas
export const OrderSchema = z.object({
  _id: z.string(),
  scientificName: z.string(),
  commonName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
  class: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
  }),
  description: z.string().optional().nullable(),
});

// Image schema for animals
const ImageReferenceSchema = z.object({
  _type: z.literal("image").optional(),
  asset: z.object({
    _ref: z.string().optional(),
    _id: z.string().optional(),
    url: z.string().optional(),
    _type: z.literal("reference").optional(),
  }),
  alt: z.string().optional(),
  hotspot: z
    .object({
      x: z.number(),
      y: z.number(),
      height: z.number(),
      width: z.number(),
    })
    .optional(),
});

// Family schemas
export const FamilySchema = z.object({
  _id: z.string(),
  scientificName: z.string(),
  commonName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
  order: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
  }),
  description: z.string().optional().nullable(),
  careNotes: z.string().optional().nullable(),
  displayOrder: z.number().optional().nullable(),
  coverImage: ImageReferenceSchema.optional().nullable(),
});

// Genus schemas
export const GenusSchema = z.object({
  _id: z.string(),
  scientificName: z.string(),
  commonName: z.string().optional().nullable(),
  slug: z.object({
    current: z.string(),
  }),
  family: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
  }),
});

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type Kingdom = z.infer<typeof KingdomSchema>;
export type Phylum = z.infer<typeof PhylumSchema>;
export type Class = z.infer<typeof ClassSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type Family = z.infer<typeof FamilySchema>;
export type Genus = z.infer<typeof GenusSchema>;
