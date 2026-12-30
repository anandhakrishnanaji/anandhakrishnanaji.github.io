# anandhakris.com

My personal site and blog: projects and writing on Ruby, Python, Go and self-hosting. It's a Jekyll site using the [Chirpy](https://github.com/cotes2020/jekyll-theme-chirpy) theme as a gem, and every push to `main` deploys it to GitHub Pages.

## Run it locally

```bash
bundle install
bash tools/run.sh    # http://127.0.0.1:4000, with live reload
bash tools/test.sh   # production build + internal link check, same as the deploy
```

## Writing a post

1. Add `_posts/YYYY-MM-DD-slug.md`, with an `image:` in its front matter pointing at `assets/img/headers/`.
2. Make its social card with `python3 tools/social-card.py _posts/YYYY-MM-DD-slug.md --code "short snippet"`.
3. Run `bash tools/test.sh`, then push to `main`.

[CLAUDE.md](CLAUDE.md) has the full steps, the front matter template, and the repo's gotchas.

## License

The site's code started from [Chirpy Starter](https://github.com/cotes2020/chirpy-starter) and is under the MIT License (see [LICENSE](LICENSE)). The posts are licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
