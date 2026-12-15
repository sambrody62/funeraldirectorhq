# Blog releases for funeraldirectorhq.com

The blog is published as plain static files inside the site repo. Nothing
extra needs hosting: Sam's laptop prepares a month of the blog ahead of time,
and a daily GitHub workflow puts the right day live.

## How it works

Sam runs the export from the blog engine:

```
npm run export-site -- --site /path/to/funeraldirectorhq [--days 45] [--env .env.local]
```

It writes one complete copy of the blog per publish date into the site repo:

```
releases/2026-12-14/        the blog as it should look on Dec 14
releases/2026-12-16/        ... on Dec 16, when the next post goes out
releases/manifest.json      the dates present
releases/release.mjs        the script the workflow runs (refreshed on every export)
```

It also puts today's copy into `dist/` straight away. Sam commits and pushes
`releases/` and `dist/` as usual; the existing deploy workflow ships that push.

Every morning at 11:00 UTC the workflow picks the newest `releases/<date>/` on
or before today (Chicago time), copies it into `dist/`, commits that to main
and deploys to Cloudflare Pages.

## What a release may change in dist/

Only these: `blog/`, `topics/`, `_next/`, `screens/`, `themes/`, `logo.png`,
`favicon.ico`, `feed.xml`, `sitemap.xml`, `robots.txt`, `llms.txt`,
`llms-full.txt`. Blog files a newer release no longer has are deleted.
`index.html`, `styles.css`, `funeral-home.jpg`, `demo/` and anything else in
`dist/` are never touched.

## Setup (once)

1. Copy `release.yml` to `.github/workflows/blog-release.yml` in the site repo.
2. The workflow needs the `CLOUDFLARE_API_TOKEN` secret that the deploy
   workflow already uses. Without it, the day's files are still committed and
   the deploy step is skipped with a warning.
3. Under Settings > Actions > General, workflow permissions must allow
   "Read and write" so the workflow can push to main.

`release.mjs` arrives with the first export. Run it by hand with
`node releases/release.mjs` (add `--today 2026-12-20` to preview a day); it
prints "no change" when `dist/` is already right.

## Lead forms

The blog's call-back and offer forms post JSON
`{name, email, phone, message, page, website}` to `/site-lead` on the site
(`website` is a honeypot: always empty for people). The endpoint should answer
`{"ok": true}` on success and `{"error": "..."}` otherwise; the error text is
shown to the reader.
