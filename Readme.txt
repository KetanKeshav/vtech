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

Pages: index, services, solutions (Who we serve), packages, process
(How we work), work, about, contact, terms, privacy and 404.

Fonts: Bricolage Grotesque, Geist and Geist Mono (Google Fonts).
To preview locally, open index.html in a browser.
