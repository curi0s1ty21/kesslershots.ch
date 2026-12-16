# kesslershots.ch

The Kesslershots photography website, self-hosted on a [Neo](https://github.com/madebydamo/neo) server.

The website's text and photos belong to their owner. They are not licensed for reuse.

## Run it locally

You need Python 3. `nix develop` provides everything `./dev` uses.

```bash
./dev serve
```

Then open <http://localhost:7979>.

| Command | What it does |
|---------|--------------|
| `./dev serve [--port N]` | Serves `site/` and the contact form, like production |
| `./dev images` | Creates image sizes for new images in `site/` and uses them in the pages (needs Pillow) |
| `./dev links` | Lists links and images in `site/` that lead nowhere |
| `./dev css` | Rebuilds `site/assets/tailwind.css` with only the Tailwind classes the pages use |
| `./dev compare` | Lists files in `site/` that differ from the old live site |
| `./dev mirror` | Replaces `site/` with the old live site, discarding every change |
| `./dev plugin-check` | Formats the Nix files and runs the Neo plugin checks (needs Nix) |

## Images

The pages use AVIF and WebP versions in `site/assets/img/`, in several widths, so each screen downloads only what it needs. Browsers without those formats get the original.

To add an image, put it in `site/`, reference it with a normal `<img>`, and run `./dev images`. It picks the display width from the image's classes (`sizes_for` in `scripts/optimize_images.py`), so add a rule there for a new layout.

Images are never enlarged. For large high-resolution screens, use originals of at least 2560 pixels wide.

## Offer configurator

`site/offerte.html` lets couples put together their own offer. All prices and rules are in `OFFER` at the top of `site/assets/offerte.js`. Requests go to the contact form's address, so they are saved and sent to Telegram like any other message.

Driving costs are estimated in the browser: the straight line from Altenrhein to the place in `site/assets/plz.json`, times `roadFactor`. No map service is involved.

## Contact form

The form posts to `/api/contact`, handled by `server/contact_server.py`. It saves each message, then sends it to Telegram if a bot is configured.

| Where | Messages are saved in |
|-------|----------------------|
| `./dev serve` | `.data/contact/submissions.jsonl` (ignored by git) |
| Neo | `submissions.jsonl` in the service's appdata folder |

To test Telegram locally, set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_CHAT_ID` before `./dev serve`.

## Blog

Posts are in `site/blog/<slug>/index.html`, the overview in `site/blog/index.html`. The home page shows the three newest posts in its `#blog` section.

For a new post:

1. Copy a post folder, rename it (lowercase, hyphens, no spaces) and change the text, the date (`<time>`, `article:published_time` and the JSON-LD), the title, the description and the canonical URL.
2. Use only your own photos, and only of couples who agreed. Run `./dev images`.
3. Add a card to `site/blog/index.html` and, if it is among the three newest, to the home page.
4. Add the URL to `site/sitemap.xml`, then run `./dev css` and `./dev links`.

## Old addresses

`server/redirects.json` maps addresses of the previous site (`/blog.html`, `/Blog/5 Fehler/`, …) to the new pages. nginx on the server and `./dev serve` both read it and answer with a permanent redirect (301), so Google moves its index over. Unknown addresses get `site/404.html`.

## SEO

Every page has a canonical URL, Open Graph tags for link previews (`site/assets/img/og-*.jpg`, 1200×630) and a meta description. The home page carries JSON-LD for the business (`ProfessionalService`) and the FAQ, posts carry `BlogPosting` and breadcrumbs. `site/robots.txt` points to `site/sitemap.xml`; update the sitemap when you add or remove a page.

## Legal pages

`site/impressum.html` and `site/Datenschutzerklärung.html` are linked only from the footer. The privacy policy describes what the site really does (server logs, contact form with Telegram, no cookies, no tracking). If that changes, for example with analytics, a newsletter or embedded maps, update it first.

## Add it to Neo

1. In the Neo web UI, go to **Settings → System → Plugins** and add:

   ```text
   github:curi0s1ty21/kesslershots.ch
   ```

2. Enable **kesslershots** on the Services page and activate. The site opens at `https://kesslershots.<your domain>`, without a login.
3. For Telegram notifications:
   1. Create a bot with [@BotFather](https://t.me/BotFather) and copy its token.
   2. Send your bot a message, then open `https://api.telegram.org/bot<TOKEN>/getUpdates` and copy `chat.id`.
   3. Enter both under the service's settings, or in `settings.toml`:

      ```toml
      [services.kesslershots]
      enabled = true
      telegramBotToken = "123456:ABC..."
      telegramChatId = "123456789"
      ```

4. To go live at the real address, point the DNS of `kesslershots.ch` at the server, then add it under the service's **Custom domains**.

Changes reach the server once they are pushed and the plugin is updated in Neo.

Plugin code is in `modules/`. See [AGENTS.md](AGENTS.md).

## Third-party files

| Files | Source | License |
|-------|--------|---------|
| `vendor/tailwind-2.2.19.min.css`, reduced to `site/assets/tailwind.css` | [Tailwind CSS](https://tailwindcss.com) | MIT |
| `site/assets/fonts/` | [Dosis](https://github.com/googlefonts/dosis-vf) | SIL OFL 1.1 (`OFL.txt`) |
| `site/assets/icons/` | [Font Awesome Free](https://fontawesome.com) | CC BY 4.0 |
| `site/assets/plz.json` | [GeoNames](https://www.geonames.org) postal codes (CH, LI), reduced | CC BY 4.0 |
