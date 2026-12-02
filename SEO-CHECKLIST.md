# SEO deployment checklist — Xander Heredia

The website code is now hardened for technical and on-page SEO without changing the approved visual layouts.

## Implemented
- Unique keyword-targeted title and meta description on every page
- Canonical URLs using HTTPS and the non-www domain
- Index/follow directives with large image/snippet previews enabled
- Open Graph and X/Twitter social preview metadata
- Dedicated 1200×630 social preview image
- Person, WebSite, WebPage, ProfilePage, ContactPage, CollectionPage, ItemList and ImageObject JSON-LD
- Profile images in 1:1, 4:3 and 16:9 aspect ratios
- robots.txt
- XML sitemap with image sitemap data
- Canonical internal home links
- One H1 per page, including an accessible H1 for the visual portfolio carousel
- Improved image alt text
- Width/height, fetch priority, lazy loading and async decoding where appropriate
- Favicon set, Apple touch icon and web manifest
- Site information file for canonical portfolio context
- noindex 404 page
- Nginx SEO/performance configuration example
- Automated local SEO audit script

## Required after deployment
These cannot be completed inside a static ZIP because they require access to live external accounts or the production server:
1. Force HTTPS and one hostname (https://xanderheredia.com).
2. Redirect https://xanderheredia.com/index.html to https://xanderheredia.com/.
3. Verify the domain in Google Search Console.
4. Submit https://xanderheredia.com/sitemap.xml in Search Console.
5. Verify the site in Bing Webmaster Tools and submit the same sitemap.
6. Connect the real TikTok, Instagram, Facebook, YouTube, X and podcast URLs, then add those exact URLs as `sameAs` values in Person JSON-LD.
7. Earn relevant backlinks/citations from agencies, publications, collaborators, photographers and legitimate profile pages.
8. Replace any temporary biography/stats information with final verified information before broad indexing.

## Local audit
Run:
```bash
python3 seo-check.py
```
