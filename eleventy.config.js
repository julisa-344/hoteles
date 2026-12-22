export default function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy("src/assets");

  eleventyConfig.addFilter("navActive", (items, url) => items.some((item) => item.href === url && !item.noCurrent));

  eleventyConfig.addFilter("sitemapEntries", (pages) =>
    pages.filter((item) => !item.data.noindex).sort((first, second) => first.url.localeCompare(second.url)),
  );

  eleventyConfig.addTransform("stripHtmlComments", function (content) {
    const isHtml = this.page.outputPath && this.page.outputPath.endsWith(".html");
    if (!isHtml || process.env.ELEVENTY_RUN_MODE !== "build") return content;
    return content.replace(/<!--[\s\S]*?-->/g, "");
  });

  return {
    dir: { input: "src", output: "dist", includes: "_includes", data: "_data" },
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
