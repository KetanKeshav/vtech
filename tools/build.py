#!/usr/bin/env python3
"""
Tiny static-site builder for vivrantechnologies.in.

    python3 tools/build.py

Reads every page in src/pages/, wraps it in the shared head, header and
footer from src/partials/, expands {{icon:name}} placeholders into inline
SVG, and writes the finished HTML files to the repository root, where they
are served as-is. No dependencies beyond the Python standard library.

Each page starts with a metadata comment:

    <!--meta {"title": "...", "description": "...", "nav": "services"} -->
"""

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src"
SITE_URL = "https://vivrantechnologies.in/"

# 24px line icons, drawn on a 24-unit grid with a 1.75 stroke.
ICONS = {
    "website": '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18M7 6.5h.01M10 6.5h.01"/><path d="M7 13h6M7 16h4"/>',
    "payments": '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h3"/>',
    "papers": '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    "hybrid": '<rect x="2.5" y="5" width="13" height="14" rx="2.5"/><path d="m15.5 10 6-3.5v11l-6-3.5"/>',
    "finance": '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    "outreach": '<path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>',
    "design": '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    "onsite": '<path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/><path d="M8 8h3v3H8zM13 8h3v3h-3zM8 13h3v3H8zM13 13h3v3h-3z"/>',
    "arrow": '<path d="M5 12h14M13 6l6 6-6 6"/>',
    "arrow-up-right": '<path d="M7 17 17 7M8 7h9v9"/>',
    "check": '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    "plus": '<path d="M12 5v14M5 12h14"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "mail": '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m3.5 7 8.5 6 8.5-6"/>',
    "phone": '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
    "pin": '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    "calendar": '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    "users": '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
    "clock": '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    "shield": '<path d="M12 3 4.5 6v6c0 4.5 3.2 7.8 7.5 9 4.3-1.2 7.5-4.5 7.5-9V6z"/><path d="m9 12 2 2 4-4"/>',
    "layers": '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    "spark": '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
    "code": '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    "chat": '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4V6a1 1 0 0 1 1-1z"/><path d="M8 10h8M8 13h5"/>',
    "building": '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18"/><path d="M8 8h3M8 12h3M8 16h3"/>',
    "graduation": '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>',
    "presentation": '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M12 16v4M8 20h8M7 12l3-3 2 2 4-4"/>',
    "broadcast": '<circle cx="12" cy="12" r="2"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>',
    "menu": '<path d="M4 8h16M4 16h16"/>',
    "close": '<path d="M6 6l12 12M18 6 6 18"/>',
}

WHATSAPP = ('<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2.2a9.8 9.8 0 0 0-8.4 14.8L2.2 21.8l4.9-1.3A9.8 9.8 0 1 0 12 2.2zm0 17.9a8.1 8.1 0 0 1-4.1-1.1l-.3-.2-2.9.8.8-2.8-.2-.3A8.1 8.1 0 1 1 12 20.1zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.6 6.6 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.8 11.9 11.9 0 0 0 4.6 4c1.7.7 2.4.8 3.2.7a2.8 2.8 0 0 0 1.8-1.3 2.3 2.3 0 0 0 .2-1.3c-.1-.1-.3-.2-.5-.3z"/></svg>')


def icon(name: str) -> str:
    if name == "whatsapp":
        return WHATSAPP
    path = ICONS[name]
    return (f'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" '
            f'stroke="currentColor" stroke-width="1.75" stroke-linecap="round" '
            f'stroke-linejoin="round">{path}</svg>')


# Photographs in assets/img/photos/<name>-800.webp and <name>-1600.webp.
# Alt text lives here so every use of a photo describes it the same way.
PHOTOS = {
    "audience": ("Delegates seated in a conference hall, facing the stage", 1600, 1067),
    "arena": ("A keynote speaker on stage in front of a full auditorium", 1600, 1067),
    "panel": ("A panel discussion on a round stage with an audience around it", 1600, 1067),
    "seated": ("Conference delegates listening to a session", 1600, 1067),
    "hall-stage": ("A speaker presenting to a packed conference hall", 1600, 1067),
    "hall-setup": ("A conference hall set up with tables and screens before delegates arrive", 1600, 1068),
    "big-screen": ("A presentation on a large screen in a darkened hall", 1600, 1143),
    "speaker": ("A speaker addressing a large audience", 1600, 1067),
    "team": ("A small team celebrating around a laptop", 1600, 1067),
    "students": ("Students working together with laptops", 1600, 1067),
    "workshop": ("Workshop participants collaborating at a table", 1600, 1067),
    "hall-window": ("A full hall during a talk, with tall arched windows", 1600, 1067),
    "mic": ("A microphone in front of a blurred audience", 1600, 1067),
}


def photo(name: str, eager: bool = False) -> str:
    alt, w, h = PHOTOS[name]
    base = f"assets/img/photos/{name}"
    loading = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<img src="{base}-800.webp" srcset="{base}-800.webp 800w, {base}-1600.webp 1600w" '
            f'sizes="(max-width: 900px) 100vw, 50vw" width="{w}" height="{h}" alt="{alt}" '
            f'{loading} decoding="async">')


def asset_version(path: Path) -> str:
    """Short content hash, so browsers re-download an asset whenever it changes."""
    return hashlib.sha1(path.read_bytes()).hexdigest()[:10]


def bust(html: str, base: Path, names) -> str:
    """Append ?v=<hash> to each named local asset reference (idempotent)."""
    for name in names:
        v = asset_version(base / name)
        html = re.sub(rf'(["\'])({re.escape(name)})(\?v=[0-9a-f]+)?(["\'])', rf'\1\2?v={v}\4', html)
    return html


def bust_static_pages() -> None:
    """Version assets in the hand-written viewer and in every template."""
    page = ROOT / "preview.html"
    text = page.read_text()
    page.write_text(bust(text, ROOT, ["assets/js/template-catalog.js"]))
    for tpl in sorted((ROOT / "templates").glob("template-*/index.html")):
        text = tpl.read_text()
        names = [n for n in ("style.css", "script.js") if (tpl.parent / n).exists()]
        text = bust(text, tpl.parent, names)
        v = asset_version(ROOT / "templates/_shared/guard.js")
        text = re.sub(r'(["\'])(\.\./_shared/guard\.js)(\?v=[0-9a-f]+)?(["\'])', rf'\1\2?v={v}\4', text)
        tpl.write_text(text)


def render(template: str, values: dict) -> str:
    def sub(match):
        key = match.group(1)
        if key.startswith("icon:"):
            return icon(key[5:])
        if key.startswith("photo:"):
            return photo(key[6:])
        if key.startswith("photo-eager:"):
            return photo(key[12:], eager=True)
        if key not in values:
            raise KeyError(f"Unknown placeholder {{{{{key}}}}}")
        return str(values[key])
    return re.sub(r"\{\{([a-z0-9_:\-]+)\}\}", sub, template)


def main() -> None:
    partial = {p.stem: p.read_text() for p in (SRC / "partials").glob("*.html")}
    pages = sorted((SRC / "pages").glob("*.html"))
    for page in pages:
        text = page.read_text()
        m = re.match(r"\s*<!--meta\s+(\{.*?\})\s*-->\s*", text, re.S)
        if not m:
            raise SystemExit(f"{page.name}: missing <!--meta {{...}} --> header")
        meta = json.loads(m.group(1))
        body = text[m.end():]

        file = page.name
        nav = meta.get("nav", "")
        values = {
            "title": meta["title"],
            "description": meta["description"],
            "canonical": SITE_URL + ("" if file == "index.html" else file),
            "file": file,
            "body_class": meta.get("body_class", ""),
            # aria-current / is-active markers for the navigation
            **{f"nav_{k}": (' aria-current="page" class="is-active"' if k == nav else "")
               for k in ("services", "solutions", "templates", "packages", "process", "work", "about", "contact")},
            "cta_band": "" if meta.get("hide_cta") else partial["cta"],
        }
        html = "\n".join([
            render(partial["head"], values),
            render(partial["header"], values),
            '<main id="main">',
            render(body, values).rstrip(),
            "</main>",
            render(partial["footer"], values),
        ])
        # cta partial may itself contain placeholders
        html = render(html, values) if "{{" in html else html
        html = bust(html, ROOT, ["assets/css/main.css", "assets/js/main.js"])
        (ROOT / file).write_text(html)
        print(f"built {file}")
    bust_static_pages()


if __name__ == "__main__":
    main()
