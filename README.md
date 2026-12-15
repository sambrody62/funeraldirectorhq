# funeraldirectorhq.com

Landing page for Funeral Director HQ.

- The site files are in `dist/`.
- Cloudflare Pages serves the site. A push to `main` deploys `dist/` through `.github/workflows/deploy.yml`, once the `CLOUDFLARE_API_TOKEN` repository secret is set.
- The demo is in `dist/demo/` and the buttons link to `/demo/`.
- The blog is exported from the blog engine into `releases/` and put live by `.github/workflows/blog-release.yml` each morning. See `BLOG.md`.
