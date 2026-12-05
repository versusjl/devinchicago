# Devin Chicago

Static website for [devinchicago.com](https://devinchicago.com), built with Astro, Tailwind, React form islands, and Convex.

## Run the site locally

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal, usually `http://localhost:4321`.

## Checks

```bash
npm run check
npm run build
```

If the preview server is running on port `4322`, these browser checks are also available:

```bash
BASE_URL=http://127.0.0.1:4322 npm run verify:browser
npm run verify:interactions
```

## Connect Convex

The forms are stored in Convex. The site still builds before Convex is connected, but the forms display a “not connected yet” message.

1. Copy `.env.example` to `.env.local`.
2. Run `npm run convex:dev` and sign in or create a Convex account in the browser window it opens.
3. Create/select the Convex project when prompted.
4. Put the deployment URL in `.env.local` as `PUBLIC_CONVEX_URL`.
5. When ready for production, run `npm run convex:deploy`.
6. Copy the **production** deployment URL from the Convex dashboard.
7. In GitHub, open **Settings → Secrets and variables → Actions → Variables** and add `PUBLIC_CONVEX_URL` with that production URL.

`PUBLIC_CONVEX_URL` is public browser configuration, not a secret. It is normal for it to be visible in the built website.

## Join-community link

By default, the “Join the community” buttons open the built-in `/join` page and store signups in Convex. If you later want to use Luma instead, set `PUBLIC_JOIN_COMMUNITY_URL` locally and as a GitHub Actions repository variable to the full Luma URL.

## GitHub Pages deployment

The workflow in `.github/workflows/deploy-pages.yml` builds and deploys the site when `main` changes.

After the first successful deployment:

1. In GitHub, open **Settings → Pages** and confirm the source is **GitHub Actions**.
2. Confirm the custom domain is `devinchicago.com` (the `public/CNAME` file normally sets this automatically).
3. In Namecheap DNS for `devinchicago.com`, use:
   - four apex `A` records pointing to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, and `185.199.111.153`
   - optionally a `www` `CNAME` record pointing to `versusjl.github.io`
4. Wait for DNS propagation, then enable **Enforce HTTPS** in GitHub Pages.
