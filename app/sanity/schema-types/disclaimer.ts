import { defineField, defineType } from "sanity";

export const disclaimer = defineType({
  name: "disclaimer",
  title: "Disclaimer",
  type: "document",
  preview: {
    prepare: () => ({
      title: "Disclaimer",
      subtitle: "Legal & Educational Notice",
    }),
  },
  fields: [
    defineField({
      name: "title",
      title: "Title",
      type: "string",
      description: "Main title of the disclaimer",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "summary",
      title: "Summary",
      type: "text",
      description:
        "Short version for display on wiki pages and home page (1-3 sentences)",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "content",
      title: "Full Content",
      type: "array",
      description: "Complete disclaimer text with formatting",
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
      ],
      validation: (Rule) => Rule.required(),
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
  ],
});
