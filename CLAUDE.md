# anandhakris.com

Personal portfolio and blog. Jekyll with the Chirpy theme, installed as a gem (`jekyll-theme-chirpy`). Pushing to `main` deploys to GitHub Pages; there is no CI on pull requests, so run the checks below first.

## Commands

```bash
bash tools/run.sh    # local server with live reload, http://127.0.0.1:4000
bash tools/test.sh   # production build + internal link check (same checks as the deploy)
```

Restart the server after editing `_config.yml`.

## Where things are

- `index.html`: landing page (intro, styles, featured projects, latest posts)
- `assets/js/landing.js`: typed phrases (`PHRASES`) and dot-field icons (`ICONS`, keyed by project name)
- `_data/projects.yml`: projects, used by Home (first three, `summary`) and the Projects tab (all, `description`)
- `_tabs/`: sidebar pages, sorted by `order`. `writing.html` lists the posts
- `_layouts/home.html`: replaces the theme's home layout, which is tied to the post list
- `_posts/YYYY-MM-DD-slug.md`: posts. Images in the body go in `assets/img/posts/`, social cards in `assets/img/headers/`
- `tools/social-card.py`: makes the social preview cards (fonts in `tools/fonts/`)

## Writing a post

This section is the setup. For the writing itself (Anandha's voice, what to cut) and the full workflow ending in a PR, follow `.claude/skills/writing-a-post/SKILL.md`.

1. Create `_posts/YYYY-MM-DD-slug.md` with this front matter. Keep `description` to one or two plain sentences; it is the meta description and the text on link cards.
   ```yaml
   ---
   title: "Post title"
   description: "One or two sentences on what the post covers."
   date: YYYY-MM-DD HH:MM:SS +0530
   categories: [Category]
   tags: [tag, tag]
   render_with_liquid: false
   image:
     path: /assets/img/headers/YYYY-MM-DD-slug.jpg
     alt: "Post title"
   ---
   ```
2. Make its social card. Every post needs one, and they all come from this script so they look the same: dark card, category, title, one short code snippet or phrase, date. Don't use AI-generated or stock images for it.
   ```bash
   python3 -m pip install pillow   # once
   python3 tools/social-card.py _posts/YYYY-MM-DD-slug.md --code "a short snippet from the post"
   ```
   It writes `assets/img/headers/<post file name>.jpg` (an `&` in the name is dropped), 1200x630. Pick a `--code` of about 30 characters at most that sums up the post. Open the image and check the title wraps cleanly. Chirpy also shows this image as the post's banner and as its thumbnail on the Writing page.
3. Screenshots, GIFs and diagrams in the body go in `assets/img/posts/`, named `YYYY-MM-DD-slug-what.ext`, with a caption line under each (`_Caption_`).
4. Run `bash tools/test.sh`, look at the post with `bash tools/run.sh`, then push to `main`.
5. After it deploys, check the card on X with a fresh URL (`https://www.anandhakris.com/posts/slug/?v=1`), since X caches cards for about a week.

The site-wide card (used by every page without its own `image`) is `assets/img/site-preview.jpg`, set as `social_preview_image` in `_config.yml`. Remake it with `python3 tools/social-card.py --site` if the tagline changes.

## Gotchas

- Any theme file can be overridden by adding the same path here. Avoid it where possible: overrides go stale when the theme updates. Find the originals with `bundle info --path jekyll-theme-chirpy`.
- A new tab also needs an entry under `tabs:` in `_data/locales/en.yml`, or its browser title is blank.
- The production CSS contains only the Bootstrap classes the theme uses (`p-4` and `gap-4` are missing, for example), while development loads all of Bootstrap. Check styling in a production build: `JEKYLL_ENV=production bundle exec jekyll s`.
- A leftover, untracked `_sass/dist/bootstrap.css` overrides the theme's copy in local builds. Do not commit `_sass/`.
- Use theme colour variables (`--link-color`, `--card-bg`, ...) so light and dark mode both work, and keep the reduced-motion version of the landing page working.
- The site is a PWA with an offline cache. If a page looks stale, click "Update" or clear the site data.
- Files in the repo root are published unless listed under `exclude` in `_config.yml`.

## Git

- `upstream` is `cotes2020/chirpy-starter` and shares no history with this repo, so never merge it. To update, bump the gem version in `Gemfile`, then compare: `git fetch upstream && git diff HEAD upstream/main -- _config.yml .github tools _plugins`.
- `gh` may pick `upstream` as the target. Pass `--repo anandhakrishnanaji/anandhakrishnanaji.github.io`.
