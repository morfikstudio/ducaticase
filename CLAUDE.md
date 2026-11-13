## Project Conventions (Sanity + Next.js)

- Content that clients may want to edit (page copy, links, labels, metadata) belongs in Sanity, not hardcoded in components.
- Always route Sanity images through `getSanityImageUrl` — never use `asset.url` directly (breaks DPR/quality handling).
- Module root elements carry a `data-component="<Name>"` attribute.
