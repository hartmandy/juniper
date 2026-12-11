import z from "zod";

export const ImageReferenceSchema = z.object({
  _type: z.literal("image").optional(),
  asset: z.object({
    _ref: z.string(),
    _type: z.literal("reference"),
  }),
  alt: z.string().optional(),
  caption: z.string().optional(),
  hotspot: z
    .object({
      x: z.number(),
      y: z.number(),
      height: z.number(),
      width: z.number(),
    })
    .optional(),
});

export const BlockContentSchema = z.array(
  z.union([
    z.object({
      _type: z.literal("block"),
      style: z.string().optional(),
      children: z.array(z.any()),
    }),
    z.any(),
  ])
);

export const KingdomSchema = z.object({
  _id: z.string(),
  scientificName: z.string(),
  commonName: z.string(),
  slug: z.object({
    current: z.string(),
  }),
});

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

export type Kingdom = z.infer<typeof KingdomSchema>;
export type Phylum = z.infer<typeof PhylumSchema>;
export type Class = z.infer<typeof ClassSchema>;
export type Order = z.infer<typeof OrderSchema>;
export type Family = z.infer<typeof FamilySchema>;
export type Genus = z.infer<typeof GenusSchema>;
