import { defineField, defineType } from "sanity";

export const wikiArticle = defineType({
  name: "wikiArticle",
  title: "Wiki Article",
  type: "document",
  fields: [
    defineField({
      name: "title",
      title: "Article Title",
      type: "string",
      description: "e.g., 'Eastern Gray Squirrel Care Guide'",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      options: {
        source: "title",
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "families",
      title: "Families",
      type: "array",
      of: [{ type: "reference", to: [{ type: "family" }] }],
      description: "Animal families this article applies to",
    }),
    defineField({
      name: "ageGroup",
      title: "Age Group",
      type: "string",
      description: "Specific age group this article covers (optional)",
      options: {
        list: [
          { title: "All Ages", value: "all" },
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
      name: "summary",
      title: "Summary",
      type: "text",
      description: "Brief overview (1-2 sentences)",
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
      name: "content",
      title: "Article Content",
      type: "array",
      of: [
        {
          type: "block",
          styles: [
            { title: "Normal", value: "normal" },
            { title: "H2", value: "h2" },
            { title: "H3", value: "h3" },
            { title: "H4", value: "h4" },
            { title: "Quote", value: "blockquote" },
          ],
          lists: [
            { title: "Bullet", value: "bullet" },
            { title: "Numbered", value: "number" },
          ],
          marks: {
            decorators: [
              { title: "Strong", value: "strong" },
              { title: "Emphasis", value: "em" },
              { title: "Code", value: "code" },
            ],
          },
        },
        {
          type: "image",
          options: { hotspot: true },
          fields: [
            {
              name: "alt",
              type: "string",
              title: "Alt Text",
            },
            {
              name: "caption",
              type: "string",
              title: "Caption",
            },
          ],
        },
      ],
    }),
    defineField({
      name: "careLevel",
      title: "Care Level",
      type: "string",
      options: {
        list: [
          { title: "Beginner", value: "beginner" },
          { title: "Intermediate", value: "intermediate" },
          { title: "Advanced", value: "advanced" },
          { title: "Expert", value: "expert" },
        ],
      },
    }),
    defineField({
      name: "tags",
      title: "Tags",
      type: "array",
      of: [{ type: "string" }],
      description: "Keywords for search and filtering",
    }),
    defineField({
      name: "featured",
      title: "Featured",
      type: "boolean",
      description: "Show this article prominently on the home page",
      initialValue: false,
    }),
    defineField({
      name: "publishedAt",
      title: "Published At",
      type: "datetime",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "lastUpdated",
      title: "Last Updated",
      type: "datetime",
    }),
    defineField({
      name: "authorName",
      title: "Author Name",
      type: "string",
      description: "Name of the professional who wrote this article",
    }),
  ],
  preview: {
    select: {
      title: "title",
      subtitle: "summary",
      media: "coverImage",
      category: "category.name",
    },
    prepare({ title, subtitle, media, category }) {
      return {
        title,
        subtitle: category ? `${category} • ${subtitle}` : subtitle,
        media,
      };
    },
  },
  orderings: [
    {
      title: "Published Date, New",
      name: "publishedAtDesc",
      by: [{ field: "publishedAt", direction: "desc" }],
    },
    {
      title: "Title A-Z",
      name: "titleAsc",
      by: [{ field: "title", direction: "asc" }],
    },
  ],
});
