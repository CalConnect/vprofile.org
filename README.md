# vprofile.org

The website of vProfile, the reference model for directories of persons and
organizations (CalConnect CC/WD 36031), and the home of its JSON-LD contexts.

An Astro 7 static site (Vite 8, Vue islands, Tailwind CSS 4). The landing
page ships no client JavaScript beyond the theme-toggle island.

## Development

```sh
npm install
npm run build     # fetches the contexts, then builds to dist/
npm run preview
```

The JSON-LD contexts under `/jsonld/profile/` are not held here:
`scripts/fetch-contexts.mjs` (run automatically as the `prebuild` step) copies
`jsonld/profile/` from CalConnect/cc-vprofile into `public/jsonld/profile/`,
gitignored. In CI the copy comes from a pinned sparse checkout of
`cc-vprofile`; locally it comes from a sibling checkout (`../cc-vprofile`) if
one exists, otherwise from `main` on GitHub. Every context is validated on
fetch: it must parse as JSON, state its IRIs under `https://vprofile.org/`,
and never mention the retired `commonprofile.org`.

## Brand asset provenance

| Asset | Source |
|---|---|
| `public/assets/logo-full-purple.svg`, `logo-full-white.svg`, `logo-purple.svg`, `logo-white.svg` | CalConnect/calconnect.org, `public/assets/images/` — used as-is, not redrawn (Apache-2.0) |
| `public/favicon.svg`, `favicon-32.png`, `apple-touch-icon.png`, `icon-512.png` | derived: the vProfile monogram on the primary-600 (indigo `#4f46e5`) token |
| `public/og-card.png` (1200×630) | derived from `public/og-card.svg`: the CalConnect wordmark, the vProfile lockup ("a CalConnect standard"), and the line "The directory profile of persons and organizations" |

## Domain wiring

GitHub Pages serves this repository at `vprofile.org` (the `CNAME` file is
part of the build output). `application/ld+json` content type: GitHub Pages
serves the extensionless contexts as `application/octet-stream`, which
JSON-LD processors accept; when the domain is proxied through Cloudflare, a
transform rule can rewrite the response header for
`/jsonld/profile/*` to `application/ld+json`.

DNS at the registrar:

- apex `A` records: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
- apex `AAAA` records: `2606:50c0:8000::153`, `2606:50c0:8001::153`, `2606:50c0:8002::153`, `2606:50c0:8003::153`
- `www` CNAME to `calconnect.github.io`
- then enforce HTTPS in the Pages settings (GitHub issues a certificate for
  `vprofile.org` and redirects `http://` to `https://`)

`vprofile.com` must answer with a permanent (301) redirect to `vprofile.org`
— every document IRI is on `.org`, so `.org` is canonical. The redirect is
configured at that domain's DNS/redirect provider, not here.
