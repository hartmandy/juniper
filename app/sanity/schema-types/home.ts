import { defineField, defineType } from "sanity";

export const home = defineType({
  name: "home",
  title: "Home",
  type: "document",
  preview: {
    prepare: () => ({
      title: "Home",
      subtitle: "Juniper - Wildlife Rehabilitation Wiki",
    }),
  },
  fields: [
    defineField({
      name: "headline",
      title: "Headline",
      type: "string",
      description: "Main heading for the wiki homepage",
    }),
    defineField({
      name: "subheadline",
      title: "Sub-Headline",
      type: "text",
      description: "Brief description of the wiki's purpose",
    }),
    defineField({
      name: "featuredClasses",
      title: "Featured Classes",
      type: "array",
      description: "Animal classes to highlight on the homepage",
      of: [
        {
          type: "reference",
          to: [{ type: "taxonomyClass" }],
        },
      ],
    }),
    defineField({
      name: "featuredFamilies",
      title: "Featured Families",
      type: "array",
      description: "Families to highlight on the homepage",
      of: [{ type: "reference", to: [{ type: "family" }] }],
    }),
    defineField({
      name: "featuredArticles",
      title: "Featured Articles",
      type: "array",
      description: "Articles to highlight on the homepage",
      of: [{ type: "reference", to: [{ type: "wikiArticle" }] }],
    }),
  ],
});
