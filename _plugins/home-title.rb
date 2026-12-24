# The theme uses only the site title as the home page's <title>. Add the tagline.

Jekyll::Hooks.register :pages, :post_render do |page|
  next unless page.url == "/"

  title = page.site.config["title"]
  tagline = page.site.config["tagline"]
  page.output.sub!(%r{<title>\s*#{Regexp.escape(title)}\s*</title>}) { "<title>#{title} | #{tagline}</title>" } ||
    Jekyll.logger.warn("home-title:", "home page <title> not found, tagline not added")
end
