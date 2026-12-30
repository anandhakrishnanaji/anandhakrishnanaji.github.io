---
name: writing-a-post
description: Write, draft, edit or review a blog post for anandhakris.com in Anandha Krishnan's own voice, then set it up (front matter, social card, checks) and open a PR. Use whenever someone asks for a new post, a draft, an outline, edits to an existing post, or help turning notes or code into a post for this site.
---

# Writing a post for anandhakris.com

Two parts: the writing, which has to sound like Anandha wrote it, and the setup, which has to match every other post. Do both.

## 1. Before drafting

- Get the topic, the one thing the reader should walk away knowing, and the code, commands or notes it rests on. Ask if any of these is missing. Don't invent them.
- The reader is a working developer who knows the language or tool but hasn't looked under this particular hood.
- Any first-person claim ("I found", "I tried") has to be something Anandha actually did and told you. If a fact needs an experiment (like measuring a limit), ask them to run it or leave a marked `TODO` in the draft.

## 2. The voice

Model it on the two posts Anandha wrote: `_posts/2024-11-05-blocks-procs-and-&-operator-in-ruby.md` and `_posts/2024-11-29-why-does-the-kernel-hate-long-shebangs.md`. Reread them before drafting. The 2026 posts are not the model.

**Open with the thing, not the background.** Either show something that works and then break it, or name a construct the reader uses every day and promise to look under it. Then go.
- "Here is a simple Hello world program written in Python. All good, given the sufficient permission, it should work fine as expected." (then the long shebang that fails)
- "While used along with enumerators, we see cool statements like `["ant", "bat"].map(&:upcase)`. Let's peek behind the abstractions and try to understand what happens behind."

**Talk to the reader, out loud.** "We" for the two of you working through it, "you" for the reader's guesses. Short spoken asides are the signature:
- "Hmmm.., the shebang's a bit longer."
- "It looks like the Kernel's got some problem if the shebang is too long."
- "You might have guessed that `block_given?` method checks if a block was passed during method call."
- "Now you might think, if **&** calls the `to_proc` method, then it must be defined in the Proc object too. Yes, ..."
- "Let's see." / "Let's see how." / "The same **&** operator comes to the rescue here."

Keep the asides in the middle of the post too, not only the first paragraph.

**Build up from the basics, one step per section.** Refresh the term first ("Before going forward, let's just refresh what a shebang is."), then each section adds one idea and the next leans on it: Block, then Proc, then converting between them, then `to_proc`. Raise the question the reader now has and answer it in the next section ("But that doesn't explain how this statement works.").

**Code carries the explanation.** Small snippets that run, each followed by a short paragraph saying what just happened in plain words. Show results inline the way the Ruby post does (`# >> hello` for output, `# => ["ANT", "BAT"]` for return values), or as a console session with a prompt (`foo@bar:~$ ./hello_world.py`). When the real thing lives in C or the kernel, write a small sample re-implementation and say so in a note.

**Plain sentences, mostly short.** Medium-length sentences, a few short ones for the turn. Simple words, no flourish. Indian English spellings and phrasing are fine. Use correct punctuation (no space before `?`, even though the 2024 posts have one).

**Headings name the concept or the question**: "Proc", "Block to Proc", "to_proc", "Why can't we have long shebangs". Never "Background" or "Deep dive".

**Keep it short.** The shebang post is about 600 words and says everything. Stop once the question is answered.

**End small.** A "Conclusion" of two or three sentences that states the answer (the shebang post's is the right size; the Ruby post's runs long), then a "Sources" list linking what the post drew on.

## 3. What to cut

From [stop-slop](https://github.com/hardikpandya/stop-slop) and [Sentry's blog-writing guide](https://github.com/getsentry/skills/blob/6bc9c0e69772c3511c424a063e78f396566927dd/skills/blog-writing-guide/SKILL.md), adapted:

- No em dashes. Use commas, full stops or a new paragraph.
- No throat-clearing: "In this post we will explore", "It's worth noting that", "Without further ado", "At the end of the day", "That being said".
- No hype words: seamless, robust, leverage, unlock, empower, game-changing, cutting-edge, delve.
- No pull-quote lines or slogans ("You can't fix what you can't see."), no "Not X. Not Y. It was Z." reveals, no "That's it. That's all you need." after a code block.
- No staccato fragments for drama ("No errors. No warnings."). Write the sentence.
- No vague claims. Name the number, the file, the constant (`BINPRM_BUF_SIZE`, 256 bytes, 512 on macOS).
- Don't pad the ending with a recap of every section or "the possibilities are endless".
- Start a new paragraph where the argument turns ("But...", "Remember how...").

## 4. Setup

1. Create `_posts/YYYY-MM-DD-slug.md` with this front matter. Keep `description` to one or two plain sentences; it is the meta description and the text on link cards. `render_with_liquid: false` keeps `{{ }}` in code samples intact.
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
2. Make its social card. Every post needs one, and they all come from this script so they look the same: dark card, category, title, one short code snippet or phrase, date. Don't use AI-generated or stock images for it, or anywhere else in the post.
   ```bash
   python3 -m pip install pillow   # once
   python3 tools/social-card.py _posts/YYYY-MM-DD-slug.md --code "a short snippet from the post"
   ```
   It writes `assets/img/headers/<post file name>.jpg` (an `&` in the name is dropped), 1200x630. Pick a `--code` of about 30 characters at most that sums up the post, like `map(&:upcase)`. Chirpy also shows this image as the post's banner and as its thumbnail on the Writing page.
3. Screenshots, GIFs and diagrams in the body go in `assets/img/posts/`, named `YYYY-MM-DD-slug-what.ext`, with a caption line under each (`_Caption_`).
4. Note boxes, as the earlier posts use them: a `> Note: ...` blockquote with `{: .prompt-info }` on the next line.

## 5. Before handing it over

1. Run every code sample and command in the post, or say which ones you couldn't run.
2. Read the draft against sections 2 and 3: does it open with the example, does the "Let's see" voice carry through the middle, any em dashes or filler left?
3. Open the card and check the title wraps cleanly.
4. Run `bash tools/test.sh` (production build and internal link check, the same as the deploy) and look at the post with `bash tools/run.sh`.
5. Commit on a branch and open a PR into `main`. Pushing to `main` deploys the site, so don't push there directly, and don't merge unless Anandha says to.
6. In the PR or reply, list anything you guessed or left as `TODO`.
7. Once it's merged and deployed, check the card on X with a fresh URL (`https://www.anandhakris.com/posts/slug/?v=1`), since X caches cards for about a week.

## Credits

The cut list and parts of the checks are adapted from Hardik Pandya's [stop-slop](https://github.com/hardikpandya/stop-slop) (MIT) and Sentry's [blog-writing-guide](https://github.com/getsentry/skills/blob/6bc9c0e69772c3511c424a063e78f396566927dd/skills/blog-writing-guide/SKILL.md). The voice comes from Anandha's own 2024 posts.
