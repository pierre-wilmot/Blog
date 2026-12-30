# Blog

A small static blog. Markdown in, plain HTML out, one dependency (`marked`). Styling matches WEBSITE_PERSO.

```bash
npm install
npm run serve     # build with drafts, serve dist/ on http://localhost:8090
npm run build     # published posts only, into dist/
```

## Writing a post

A post is a folder `posts/<slug>/` holding `index.md` and any files it uses (images, a viewer, data). Those
files are copied next to the generated page, so refer to them with relative paths (`![](photo.jpg)`, `<iframe src="viewer/">`).

```markdown
---
title: The title
date: 2026-12-07
summary: One or two sentences, used on the index and as the meta description.
tags: free text
image: photo.jpg
thumb: photo-square.jpg
draft: true
---

Body in Markdown. Raw HTML is allowed.

> TODO(Pierre): notes to self.
```

- `image` (optional) is the preview shown when the post is shared. `thumb` (optional) is the square illustration on the
  index; without it, `image` is cropped to a square.
- `draft: true` posts only appear with `--drafts` (`npm run serve`), marked DRAFT.
- `> TODO` lines are highlighted in drafts, and `npm run build` **fails** if a published post still has one.

## Branches and publishing

- `main` is what gets published: every push to it builds and deploys to GitHub Pages
  (`.github/workflows/deploy.yml`). It holds the site code and the published posts only.
- Each draft lives on its own branch, `post/<slug>`, branched from `main`.

To publish a post:

```bash
git switch post/<slug>
# finish it: remove the TODOs, set draft: false and the real date, commit
git switch main && git merge post/<slug>
npm run build      # fails if a TODO is left
git push
```

A new draft: `git switch -c post/<slug> main`, then add `posts/<slug>/index.md`.

Changes to the site itself (styles, build script) go on `main`. Merge `main` into a post branch to pick them up.

Some posts link to each other (`../acransac-skip-the-sort/`). The link only works once both are published.

To preview every draft at once without merging, build from a throwaway branch:

```bash
git switch -c preview main
git merge --no-edit $(git branch --format='%(refname:short)' --list 'post/*')
npm run serve
# when done (Ctrl+C): git switch main && git branch -D preview
```

## Before going live

- Create the GitHub repo, push `main` and the post branches, and set Settings > Pages > Source to "GitHub Actions".
