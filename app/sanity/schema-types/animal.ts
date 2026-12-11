import { defineField, defineType } from "sanity";
import { z } from "zod";

export const animal = defineType({
  name: "animal",
  title: "Animal",
  type: "document",
  fields: [
    defineField({
      name: "commonName",
      title: "Common Name",
      type: "string",
      description: "e.g., 'Eastern Gray Squirrel', 'American Robin'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: async (doc: any, context: any) => {
          const species = doc?.speciesEpithet || "";

          // If genus is a reference, fetch it
          if (doc?.genus?._ref) {
            const genus = await context
              .getClient({ apiVersion: "2024-01-01" })
              .fetch(
                `*[_type == "genus" && _id == $genusId][0].scientificName`,
                { genusId: doc.genus._ref }
              );
            return genus && species ? `${genus}-${species}` : "";
          }

          // If genus has scientificName directly
          const genusName = doc?.genus?.scientificName || "";
          return genusName && species ? `${genusName}-${species}` : "";
        },
        maxLength: 300,
      },
      validation: (Rule) => Rule.required(),
    }),
    // Taxonomy references
    defineField({
      name: "genus",
      title: "Genus",
      type: "reference",
      to: [{ type: "genus" }],
      description: "Select the genus this species belongs to",
      // validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "speciesEpithet",
      title: "Species Epithet",
      type: "string",
      description:
        "Species name part, e.g., 'carolinensis' in Sciurus carolinensis",
      // validation: (Rule) => Rule.required(),
    }),

    // Direct family reference for easy access
    defineField({
      name: "family",
      title: "Family",
      type: "reference",
      to: [{ type: "family" }],
      description: "Auto-populated from genus selection or select manually",
      // validation: (Rule) => Rule.required(),
    }),

    defineField({
      name: "coverImage",
      title: "Cover Image",
      type: "image",
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: "alt",
          type: "string",
          title: "Alt Text",
          validation: (Rule) => Rule.required(),
        },
      ],
    }),
    defineField({
      name: "description",
      title: "Description",
      type: "text",
      description: "Brief description of this animal species",
      validation: (Rule) => Rule.max(300),
    }),
    defineField({
      name: "commonNames",
      title: "Other Common Names",
      type: "array",
      of: [{ type: "string" }],
      description: "Alternative names people might search for",
    }),
    defineField({
      name: "ageGroups",
      title: "Age Groups",
      type: "array",
      of: [{ type: "string" }],
      description: "Age stages relevant to rehabilitation",
      options: {
        list: [
          { title: "Newborn (Pinkie)", value: "newborn" },
          { title: "Eyes Closed", value: "eyes-closed" },
          { title: "Eyes Open", value: "eyes-open" },
          { title: "Furred", value: "furred" },
          { title: "Weaning", value: "weaning" },
          { title: "Juvenile", value: "juvenile" },
          { title: "Sub-adult", value: "subadult" },
          { title: "Adult", value: "adult" },
        ],
      },
    }),
    defineField({
      name: "seasonality",
      title: "Baby Season",
      type: "object",
      fields: [
        {
          name: "primary",
          title: "Primary Season",
          type: "string",
          description: "e.g., 'Spring (March-May)'",
        },
        {
          name: "secondary",
          title: "Secondary Season",
          type: "string",
          description: "Optional second breeding season",
        },
      ],
    }),
    defineField({
      name: "urgencyLevel",
      title: "Typical Urgency Level",
      type: "string",
      options: {
        list: [
          { title: "Critical - Immediate care needed", value: "critical" },
          { title: "Urgent - Care needed within hours", value: "urgent" },
          { title: "Moderate - Care needed same day", value: "moderate" },
          { title: "Standard - Can wait 24 hours", value: "standard" },
        ],
      },
      description: "How urgent is care typically for this species",
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      description: "Show this animal prominently",
      initialValue: false,
    }),

    // Geographic Distribution
    defineField({
      name: "regions",
      title: "Regions Found",
      type: "array",
      of: [
        {
          type: "reference",
          to: [{ type: "region" }],
        },
      ],
      description: "All regions where this species is found",
    }),
    defineField({
      name: "nativeRegions",
      title: "Native Regions",
      type: "array",
      of: [
        {
          type: "reference",
          to: [{ type: "region" }],
        },
      ],
      description: "Regions where this species is native (not introduced)",
    }),
    defineField({
      name: "rangeNotes",
      title: "Range Notes",
      type: "text",
      description: "Additional notes about distribution, invasive status, etc.",
    }),
  ],
  preview: {
    select: {
      title: "commonName",
      subtitle: "scientificName",
      media: "coverImage",
      family: "family.commonName",
    },
    prepare({ title, subtitle, media, family }) {
      return {
        title,
        subtitle: family ? `${family} • ${subtitle}` : subtitle || "",
        media,
      };
    },
  },
});

// =============================================================================
// ZOD SCHEMAS
// =============================================================================

const ImageReferenceSchema = z.object({
  _type: z.literal("image").optional(),
  asset: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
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

export const AnimalSchema = z.object({
  _id: z.string(),
  commonName: z.string().min(1, "Common name is required"),
  slug: z.object({
    current: z.string(),
  }),
  scientificName: z.string().min(1, "Scientific name is required"),
  genus: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
  }),
  speciesEpithet: z.string().min(1, "Species epithet is required"),
  family: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
  }),
  coverImage: ImageReferenceSchema.optional().nullable(),
  description: z.string().optional().nullable(),
  commonNames: z.array(z.string()).optional().default([]),
  ageGroups: z.array(z.string()).optional().default([]),
  seasonality: z
    .object({
      primary: z.string().optional().nullable(),
      secondary: z.string().optional().nullable(),
    })
    .optional()
    .nullable(),
  urgencyLevel: z.string().optional().nullable(),
  featured: z.boolean().optional().default(false),
  regions: z
    .array(
      z.object({
        _ref: z.string(),
        _type: z.literal("reference"),
      })
    )
    .optional()
    .default([]),
  nativeRegions: z
    .array(
      z.object({
        _ref: z.string(),
        _type: z.literal("reference"),
      })
    )
    .optional()
    .default([]),
  rangeNotes: z.string().optional().nullable(),
});

// =============================================================================
// TYPE EXPORTS
// =============================================================================

export type Animal = z.infer<typeof AnimalSchema>;

// =============================================================================
// VALIDATION HELPERS
// =============================================================================

export const validateAnimal = (data: unknown): Animal => {
  return AnimalSchema.parse(data);
};

export const safeValidateAnimal = (data: unknown) => {
  return AnimalSchema.safeParse(data);
};
