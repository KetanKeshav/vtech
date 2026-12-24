Vivran Technologies – website
=============================

Static multi-page site. No framework; a small Python build script
(standard library only) assembles the pages from shared partials.

Edit the sources, then rebuild:

  python3 tools/build.py

The build writes the finished .html files to the repository root, which is
what gets uploaded to the web host. Never edit the root .html files directly;
they are overwritten on every build.

  src/pages/*.html      Page content. Each starts with a <!--meta {...} -->
                        line (title, description, active nav item, options).
  src/partials/         head, header, footer and call-to-action band,
                        shared by every page.
  tools/build.py        The build script, including the inline SVG icon set
                        used as {{icon:name}} in pages.
  assets/css/main.css   All styles (design tokens at the top).
  assets/js/main.js     Header, mobile menu, scroll reveal, counters,
                        product showcase, scroll-spy and the enquiry form.
  assets/img/           Brand mark (SVG) and favicons.
  forms/contact.php     Enquiry handler (returns JSON). If the host cannot
                        run PHP, the form falls back to opening a pre-filled
                        email to vivrantechnologies@gmail.com.

Pages: index, services, solutions (Who we serve), templates, packages,
process (How we work), work, about, contact, terms, privacy and 404.

Conference website templates
----------------------------

  templates/template-01 … template-20   Twenty self-contained conference site
                        designs (index.html, style.css, script.js). All
                        content in them is sample data.
  templates/_shared/guard.js            Loaded first by every template. Sends
                        direct visits to the preview page, and blocks
                        right-click, copying, saving and view-source
                        shortcuts, links and form submits inside the preview.
                        A deterrent only: anything a browser shows can still
                        be inspected by a determined visitor.
  preview.html          The live-preview viewer (template switcher, desktop /
                        tablet / mobile sizes, "Use this template"). It is a
                        hand-written root file, not built from src/.
  src/data/templates.json  Names, tags and thumbnails of every template.
                        Edit it, then run python3 tools/gen_templates.py
                        (rewrites the gallery cards, the home-page rail and
                        assets/js/template-catalog.js) and tools/build.py.
  assets/img/templates/ Gallery thumbnails (full-page captures, 720px wide).
  robots.txt            Keeps search engines out of /templates/ and the viewer.

To check a template on its own, open it with ?capture on the URL, e.g.
templates/template-05/index.html?capture

Fonts: Bricolage Grotesque, Geist and Geist Mono (Google Fonts).
To preview locally, open index.html in a browser.
