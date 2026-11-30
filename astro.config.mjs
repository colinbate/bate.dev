import { defineConfig } from "astro/config";
import svelte from "@astrojs/svelte";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import remarkWikiLink from "@braindb/remark-wiki-link";
import gardenDB from "./src/utils/garden-db.ts";
import remarkMermaid from "./src/utils/remark-mermaid.mjs";
import { slugify } from "./src/utils/slugify.ts";

// Initialize the database
await gardenDB.init();

export default defineConfig({
  markdown: {
    processor: unified({
      remarkPlugins: [
        [
          remarkWikiLink,
          {
            linkTemplate: ({ slug, alias }) => {
              const [slugWithoutAnchor, anchor] = slug.split("#");

              if (slugWithoutAnchor) {
                const doc = gardenDB.getDocument(slugWithoutAnchor);

                if (doc) {
                  return {
                    hName: "a",
                    hProperties: {
                      href: anchor ? `${doc.url}#${anchor}` : doc.url,
                      class: "wikilink",
                    },
                    hChildren: [
                      {
                        type: "text",
                        value: alias || doc.frontmatter.title || slug,
                      },
                    ],
                  };
                }
              }

              // Non-existent link - create with your API
              return {
                hName: "span",
                hProperties: {
                  class: "wikilink-new",
                  "data-slug": slugify(slugWithoutAnchor || slug),
                  title: `Create ${alias || slug}`,
                },
                hChildren: [{ type: "text", value: `${alias || slug}` }],
              };
            },
          },
        ],
        remarkMermaid,
      ],
    }),
    drafts: true,
    shikiConfig: { theme: "css-variables" },
  },
  shikiConfig: {
    wrap: true,
    skipInline: false,
    drafts: true,
  },
  site: "https://bate.dev",
  integrations: [mdx(), svelte(), sitemap() /*, compress({ SVG: false })*/],
  vite: {
    oxc: {
      jsx: {
        runtime: "automatic",
        importSource: "satori/jsx",
      },
    },
    plugins: [tailwindcss()],
  },
});
