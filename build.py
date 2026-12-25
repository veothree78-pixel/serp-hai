#!/usr/bin/env python3
"""Static site & i18n bundle generator for Đỗ Văn Hải's bilingual portfolio.

Reads the centralized data/i18n.json and generates:
- i18n.js (browser runtime bundle)
- index.html (root entry with auto language detection & SEO fallback)
- vi/index.html & en/index.html
- vi/projects/<id>/index.html & en/projects/<id>/index.html
- sitemap.xml & robots.txt

Also validates that all referenced assets exist on disk.
"""

from datetime import date
import html
import json
from pathlib import Path
import sys

ROOT_DIR = Path(__file__).resolve().parent
DATA_FILE = ROOT_DIR / "data" / "i18n.json"
TODAY = date.today().isoformat()


def esc(value: str) -> str:
    return html.escape(str(value), quote=True)


def get_project(data: dict, lang: str, project_id: str) -> dict:
    locale = data["translations"][lang]
    proj = dict(locale["projects"][project_id])
    assets = data["projectAssets"][project_id]
    captions = proj.get("galleryCaptions", [])
    proj["favicon"] = assets["favicon"]
    proj["domain"] = assets["domain"]
    proj["gallery"] = [
        {"url": url, "caption": captions[idx] if idx < len(captions) else ""}
        for idx, url in enumerate(assets["gallery"])
    ]
    return proj


def build_i18n_js(data: dict) -> str:
    payload = json.dumps(data, ensure_ascii=False, indent=2)
    return f"""// Auto-generated from data/i18n.json by build.py - edit data/i18n.json and re-run build.py
(function (root, factory) {{
    if (typeof module === 'object' && module.exports) {{
        module.exports = factory();
    }} else {{
        root.PORTFOLIO_I18N = factory();
    }}
}})(typeof self !== 'undefined' ? self : this, function () {{
    const DATA = {payload};

    function getProject(lang, id) {{
        const locale = DATA.translations[lang] || DATA.translations[DATA.defaultLang];
        const proj = locale.projects[id];
        const assets = DATA.projectAssets[id];
        if (!proj || !assets) return null;
        return Object.assign({{}}, proj, {{
            favicon: assets.favicon,
            domain: assets.domain,
            gallery: assets.gallery.map(function (url, idx) {{
                return {{
                    url: url,
                    caption: (proj.galleryCaptions && proj.galleryCaptions[idx]) || ''
                }};
            }})
        }});
    }}

    function getOrderedProjects(lang) {{
        return DATA.projectOrder.map(function (id) {{
            return getProject(lang, id);
        }}).filter(Boolean);
    }}

    return {{
        SITE_URL: DATA.siteUrl,
        DEFAULT_LANG: DATA.defaultLang,
        SUPPORTED_LANGS: DATA.supportedLangs,
        PROJECT_ORDER: DATA.projectOrder,
        PROJECT_ASSETS: DATA.projectAssets,
        translations: DATA.translations,
        getProject: getProject,
        getOrderedProjects: getOrderedProjects
    }};
}});
"""


VI_FLAG_SVG = (
    '<svg class="lang-flag" viewBox="0 0 24 16" width="18" height="12" aria-hidden="true">'
    '<rect width="24" height="16" fill="#da251d"/>'
    '<polygon points="12,3.2 13.4,7.4 17.8,7.4 14.2,10 15.6,14.2 12,11.6 8.4,14.2 9.8,10 6.2,7.4 10.6,7.4" fill="#ffcd00"/>'
    '</svg>'
)

EN_FLAG_SVG = (
    '<svg class="lang-flag" viewBox="0 0 24 16" width="18" height="12" aria-hidden="true">'
    '<rect width="24" height="16" fill="#012169"/>'
    '<path d="M0,0 L24,16 M24,0 L0,16" stroke="#ffffff" stroke-width="3.2"/>'
    '<path d="M0,0 L24,16 M24,0 L0,16" stroke="#c8102e" stroke-width="1.5"/>'
    '<path d="M12,0 V16 M0,8 H24" stroke="#ffffff" stroke-width="5.2"/>'
    '<path d="M12,0 V16 M0,8 H24" stroke="#c8102e" stroke-width="3"/>'
    '</svg>'
)


def build_lang_switcher(lang: str, aria_label: str) -> str:
    vi_active = " active" if lang == "vi" else ""
    en_active = " active" if lang == "en" else ""
    vi_pressed = "true" if lang == "vi" else "false"
    en_pressed = "true" if lang == "en" else "false"
    return (
        f'<div class="lang-switcher" role="group" aria-label="{esc(aria_label)}">\n'
        f'                <button type="button" class="lang-btn{vi_active}" data-lang="vi" aria-pressed="{vi_pressed}">{VI_FLAG_SVG}<span>VI</span></button>\n'
        f'                <span class="lang-sep" aria-hidden="true">|</span>\n'
        f'                <button type="button" class="lang-btn{en_active}" data-lang="en" aria-pressed="{en_pressed}">{EN_FLAG_SVG}<span>EN</span></button>\n'
        f'            </div>'
    )


def render_results_html(data: dict, lang: str) -> str:
    blocks = []
    for pid in data["projectOrder"]:
        p = get_project(data, lang, pid)
        tags_html = "".join(
            f'<span class="tag tag-{esc(t["type"])}">{esc(t["label"])}</span>'
            for t in p["tags"]
        )
        fav = p["favicon"]
        if fav.get("image"):
            fav_content = (
                f'<img src="{esc(fav["image"])}" alt="{esc(p["hero"]["company"])}" '
                f'style="width:100%; height:100%; border-radius:50%; object-fit:cover;">'
            )
        else:
            fav_content = esc(fav["letter"])
        blocks.append(
            f'<div class="result-item" data-project-id="{esc(p["id"])}" onclick="openCaseStudy(\'{esc(p["id"])}\')">\n'
            f'                        <div class="result-header">\n'
            f'                            <div class="result-favicon" style="background-color: {esc(fav["color"])}">{fav_content}</div>\n'
            f'                            <div class="result-domain">{esc(p["domain"])}</div>\n'
            f'                        </div>\n'
            f'                        <h3 class="result-title">{esc(p["title"])}</h3>\n'
            f'                        <div class="result-snippet">{esc(p["snippet"])}</div>\n'
            f'                        <div class="result-tags">{tags_html}</div>\n'
            f'                    </div>'
        )
    return "\n                    ".join(blocks)


def render_html_page(data: dict, lang: str, project_id: str | None = None, is_root: bool = False) -> str:
    t = data["translations"][lang]
    kp = t["kp"]
    site_url = data["siteUrl"]
    project = get_project(data, lang, project_id) if project_id else None

    vi_path = f"/vi/projects/{project_id}" if project_id else "/vi"
    en_path = f"/en/projects/{project_id}" if project_id else "/en"
    vi_url = f"{site_url}{vi_path}"
    en_url = f"{site_url}{en_path}"
    canonical_url = f"{site_url}/" if is_root else (vi_url if lang == "vi" else en_url)

    if project:
        page_title = f'{project["hero"]["company"]} — {project["hero"]["role"]} | {t["meta"]["caseStudyTitleSuffix"]}'
        page_description = project["snippet"].strip('"')
    else:
        page_title = t["meta"]["title"]
        page_description = t["meta"]["description"]

    tab_keys = t.get("tabKeys", ["all", "experience", "projects", "skills", "contact"])
    tabs_html = "\n                ".join(
        f'<div class="tab{" active" if idx == 0 else ""}" role="tab" tabindex="0" data-tab="{esc(tab_keys[idx])}" aria-selected="{"true" if idx == 0 else "false"}">{esc(label)}</div>'
        for idx, label in enumerate(t["tabs"])
    )
    stats_html = "\n                    ".join(
        f'<div class="stat-item">\n'
        f'                        <div class="stat-val">{esc(s["val"])}</div>\n'
        f'                        <div class="stat-lbl">{esc(s["lbl"])}</div>\n'
        f'                    </div>'
        for s in t["serp"]["stats"]
    )
    exp_stats_html = "\n                    ".join(
        f'<div class="kp-stat-box">\n'
        f'                        <div class="kp-stat-val">{esc(s["val"])}</div>\n'
        f'                        <div class="kp-stat-lbl">{esc(s["lbl"])}</div>\n'
        f'                    </div>'
        for s in kp["expandedStats"]
    )
    skill_groups_html = "\n                ".join(
        f'<div class="kp-skills-block">\n'
        f'                    <div class="kp-label-small">{esc(group["label"])}</div>\n'
        f'                    <div class="kp-tag-list">\n'
        + "\n".join(
            f'                        <span class="tag tag-{esc(group["type"])}">{esc(item)}</span>'
            for item in group["items"]
        )
        + "\n                    </div>\n                </div>"
        for group in kp["skillGroups"]
    )

    intro_style = ' style="display: none;"' if project else ""
    serp_style = ' style="display: none;"'
    cs_style = "" if project else ' style="display: none;"'

    cs_hero_style = f' style="border-left-color: {esc(project["favicon"].get("accent", "#1a73e8"))}"' if project else ""
    cs_company = esc(project["hero"]["company"]) if project else ""
    cs_title = esc(project["hero"]["role"]) if project else ""
    cs_time = esc(project["hero"]["time"]) if project else ""
    cs_story = esc(project["story"]) if project else ""
    cs_metrics_html = (
        "".join(
            f'<div class="cs-metric-box"><div class="cs-metric-val">{esc(m["val"])}</div>'
            f'<div class="cs-metric-lbl">{esc(m["lbl"])}</div></div>'
            for m in project["metrics"]
        )
        if project
        else ""
    )
    cs_actions_html = (
        "".join(f"<li>{esc(a)}</li>" for a in project["actions"]) if project else ""
    )
    cs_gallery_html = (
        "".join(
            f'<div class="gallery-item" data-gallery-idx="{idx}">'
            f'<img src="{esc(g["url"])}" alt="{esc(g["caption"])}" class="placeholder-img">'
            f'<div class="gallery-caption">{esc(g["caption"])}</div></div>'
            for idx, g in enumerate(project["gallery"])
        )
        if project and project["gallery"]
        else ""
    )
    cs_proof_style = ' style="display: none;"' if (project and not project["gallery"]) else ""
    cs_tools_html = (
        "".join(f'<span class="tag tag-blue">{esc(tool)}</span>' for tool in project["tools"])
        if project
        else ""
    )

    switcher_html = build_lang_switcher(lang, t["header"]["langAriaLabel"])

    return f"""<!DOCTYPE html>
<html lang="{esc(lang)}">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{esc(page_title)}</title>
    <meta name="description" content="{esc(page_description)}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="{esc(canonical_url)}">
    <link rel="alternate" hreflang="vi" href="{esc(vi_url)}">
    <link rel="alternate" hreflang="en" href="{esc(en_url)}">
    <link rel="alternate" hreflang="x-default" href="{esc(en_url)}">
    <meta property="og:type" content="website">
    <meta property="og:title" content="{esc(page_title)}">
    <meta property="og:description" content="{esc(page_description)}">
    <meta property="og:url" content="{esc(canonical_url)}">
    <meta property="og:locale" content="{esc(t["ogLocale"])}">
    <meta property="og:image" content="{esc(site_url)}/assets/%E1%BA%A2nh%20avatar/avatar.png">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="{esc(page_title)}">
    <meta name="twitter:description" content="{esc(page_description)}">
    <link rel="icon" href="https://www.google.com/favicon.ico" type="image/x-icon">
    <link rel="stylesheet" href="/style.css">
</head>

<body>
    <!-- PHẦN 1: INTRO ANIMATION -->
    <div id="intro-screen"{intro_style}>
        <div class="intro-google-logo" id="intro-logo">
            <span class="c-blue">G</span><span class="c-red">o</span><span class="c-yellow">o</span><span
                class="c-blue">g</span><span class="c-green">l</span><span class="c-red">e</span>
        </div>
        <div class="intro-search-box-wrap">
            <div class="intro-search-box" id="intro-box">
                <svg class="search-icon" viewBox="0 0 24 24" width="20" height="20">
                    <path fill="#9aa0a6"
                        d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                </svg>
                <div id="intro-typer" class="intro-typer"></div><span class="cursor" id="intro-cursor">|</span>

                <!-- AUTOCOMPLETE SUGGESTIONS -->
                <div id="intro-suggestions" class="intro-suggestions"></div>
            </div>
        </div>
    </div>

    <!-- PHẦN 2 & 3 & 4: SERP SCREEN -->
    <div id="serp-screen"{serp_style}>
        <header class="serp-header">
            <div class="serp-logo" id="serp-logo">
                <span class="c-blue">G</span><span class="c-red">o</span><span class="c-yellow">o</span><span
                    class="c-blue">g</span><span class="c-green">l</span><span class="c-red">e</span>
            </div>
            <div class="serp-search-box">
                <input id="serp-search-input" type="text" value="{esc(t["header"]["searchQuery"])}" readonly>
                <svg class="search-icon clear-icon" viewBox="0 0 24 24" width="20" height="20">
                    <path fill="#70757a"
                        d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
                </svg>
                <div class="divider"></div>
                <svg class="search-action" viewBox="0 0 24 24" width="20" height="20">
                    <path fill="#4285f4"
                        d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />
                </svg>
            </div>
            {switcher_html}
        </header>

        <div class="serp-navbar-wrap">
            <div class="serp-tabs" id="serp-tabs">
                {tabs_html}
            </div>
        </div>

        <main class="serp-main">
            <!-- Cột trái -->
            <div class="serp-left">
                <div class="serp-meta" id="serp-meta">{esc(t["serp"]["metaCount"])}</div>
                <!-- Stats bar -->
                <div class="stats-bar" id="stats-bar">
                    {stats_html}
                </div>

                <div class="result-divider" id="result-divider">{esc(t["serp"]["resultDivider"])}</div>
                <div id="results-container">
                    {render_results_html(data, lang)}
                </div>
            </div>

            <!-- Cột phải (Knowledge Panel) -->
            <div class="serp-right">
                <div class="kp-container sticky" id="kp-display">
                    <div class="kp-compact-body">
                        <div class="kp-avatar-box">
                            <img src="/assets/Ảnh avatar/avatar.png" alt="Đỗ Văn Hải" class="kp-avatar">
                            <div>
                                <h2 class="kp-name" id="kp-name">{esc(kp["name"])}</h2>
                                <div class="kp-subtitle" id="kp-subtitle">{esc(kp["subtitle"])}</div>
                            </div>
                        </div>
                        <div class="kp-bio" id="kp-bio">{esc(kp["bio"])}</div>
                        <div class="kp-line-divider"></div>
                        <div class="kp-info-row"><span class="kp-info-label" id="kp-birth-label">{esc(kp["info"]["birthLabel"])}</span><span
                                class="kp-info-val" id="kp-birth-val">{esc(kp["info"]["birthVal"])}</span></div>
                        <div class="kp-info-row"><span class="kp-info-label" id="kp-location-label">{esc(kp["info"]["locationLabel"])}</span><span
                                class="kp-info-val" id="kp-location-val">{esc(kp["info"]["locationVal"])}</span></div>
                        <div class="kp-info-row"><span class="kp-info-label" id="kp-email-label">{esc(kp["info"]["emailLabel"])}</span><a
                                href="mailto:{esc(kp["info"]["emailVal"])}" class="kp-link">{esc(kp["info"]["emailVal"])}</a></div>
                        <div class="kp-info-row"><span class="kp-info-label" id="kp-phone-label">{esc(kp["info"]["phoneLabel"])}</span><span
                                class="kp-info-val" id="kp-phone-val">{esc(kp["info"]["phoneVal"])}</span></div>
                        <div class="kp-info-row"><span class="kp-info-label" id="kp-edu-label">{esc(kp["info"]["eduLabel"])}</span><span
                                class="kp-info-val" id="kp-edu-val">{esc(kp["info"]["eduVal"])}</span></div>
                        <div class="kp-btn-group">
                            <button class="btn-blue w-100" id="btn-kp-expand">{esc(kp["btnExpand"])}</button>
                            <a href="{esc(kp["info"]["phoneHref"])}" id="btn-kp-contact" class="btn-outline w-100 text-center block">{esc(kp["btnContact"])}</a>
                        </div>
                        <div class="kp-hint" id="kp-hint">{esc(kp["hint"])}</div>
                    </div>
                </div>
            </div>
        </main>
    </div>

    <!-- KNOWLEDGE PANEL OVERLAY EXPAND -->
    <div id="kp-modal-wrapper" style="display: none;">
        <div id="kp-overlay-backdrop" class="kp-overlay-backdrop"></div>
        <div id="kp-expanded-panel" class="kp-expanded-panel">
            <button id="kp-close-btn" class="close-btn-abs light" aria-label="Close">✕</button>
            <div class="kp-hero-banner">
                <img src="/assets/Ảnh avatar/avatar.png" alt="Đỗ Văn Hải" class="kp-huge-avatar">
                <h2 class="kp-exp-name" id="kp-exp-name">{esc(kp["name"])}</h2>
                <p class="kp-exp-role" id="kp-exp-role">{esc(kp["expandedRole"])}</p>
            </div>

            <div class="kp-exp-body">
                <div class="kp-exp-quote" id="kp-exp-quote">{esc(kp["expandedQuote"])}</div>

                <div class="kp-exp-stats-grid" id="kp-exp-stats-grid">
                    {exp_stats_html}
                </div>

                <div class="kp-divider"></div>

                <div id="kp-skills-container">
                {skill_groups_html}
                </div>

                <div class="kp-divider"></div>

                <div class="kp-contact-grid" id="kp-contact-grid">
                    <div class="kp-contact-item"><span class="lbl-grey">{esc(kp["contactShort"]["emailLabel"])}</span> {esc(kp["info"]["emailVal"])}</div>
                    <div class="kp-contact-item"><span class="lbl-grey">{esc(kp["contactShort"]["phoneLabel"])}</span> {esc(kp["contactShort"]["phoneVal"])}</div>
                    <div class="kp-contact-item"><span class="lbl-grey">{esc(kp["contactShort"]["locationLabel"])}</span> {esc(kp["contactShort"]["locationVal"])}</div>
                    <div class="kp-contact-item"><span class="lbl-grey">{esc(kp["contactShort"]["eduLabel"])}</span> {esc(kp["contactShort"]["eduVal"])}</div>
                </div>

                <div class="kp-exp-actions">
                    <button class="btn-blue w-100" id="btn-kp-rec">{esc(kp["btnHire"])}</button>
                    <button class="btn-gray w-100" id="btn-kp-close-panel">{esc(kp["btnClose"])}</button>
                </div>
            </div>
        </div>
    </div>

    <!-- PHẦN 5: CASE STUDY FULLSCREEN -->
    <div id="case-study-screen"{cs_style}>
        <div class="cs-wrapper">
            <div class="cs-topbar">
                <div class="cs-back" id="cs-back-btn">{esc(t["caseStudy"]["backBtn"])}</div>
                {switcher_html}
            </div>

            <div class="cs-hero" id="cs-hero"{cs_hero_style}>
                <div class="cs-company" id="cs-company">{cs_company}</div>
                <h1 class="cs-title" id="cs-title">{cs_title}</h1>
                <div class="cs-time" id="cs-time">{cs_time}</div>
            </div>

            <div class="cs-story" id="cs-story">{cs_story}</div>

            <div class="cs-metrics-grid" id="cs-metrics">{cs_metrics_html}</div>

            <div class="cs-section mt-32">
                <div class="cs-section-label" id="cs-actions-label">{esc(t["caseStudy"]["actionsLabel"])}</div>
                <ul class="cs-todo-list" id="cs-actions">{cs_actions_html}</ul>
            </div>

            <div class="cs-section mt-32" id="cs-proof-section"{cs_proof_style}>
                <div class="cs-section-label" id="cs-proof-label">{esc(t["caseStudy"]["proofLabel"])}</div>
                <div class="cs-gallery-grid" id="cs-gallery">{cs_gallery_html}</div>
            </div>

            <div class="cs-section mt-32">
                <div class="cs-section-label" id="cs-tools-label">{esc(t["caseStudy"]["toolsLabel"])}</div>
                <div class="tag-list mt-8" id="cs-tools">{cs_tools_html}</div>
            </div>

            <div class="cs-cta-container">
                <button class="btn-blue cs-cta-btn" id="cs-cta-btn">{esc(t["caseStudy"]["ctaBtn"])}</button>
            </div>
        </div>
    </div>

    <!-- LIGHTBOX OVERLAY -->
    <div id="lightbox-overlay" style="display:none; position:fixed; top:0; left:0;
      width:100vw; height:100vh; z-index:9999; background:rgba(0,0,0,0.88);
      align-items:center; justify-content:center; flex-direction:column;">
        <span onclick="closeLightbox()" style="position:absolute; top:16px; right:20px;
        color:white; font-size:28px; cursor:pointer; line-height:1;">✕</span>
        <img id="lightbox-img" src="" style="max-width:90vw; max-height:80vh; object-fit:contain; border-radius:6px;" />
        <div class="lb-caption" style="color:rgba(255,255,255,0.7); font-size:12px; margin-top:10px;"></div>
    </div>

    <script src="/i18n.js"></script>
    <script src="/script.js"></script>
</body>

</html>
"""


def build_sitemap(data: dict) -> str:
    site_url = data["siteUrl"]
    entries = []

    def add_pair(project_id: str | None) -> None:
        vi_loc = f"{site_url}/vi/projects/{project_id}" if project_id else f"{site_url}/vi"
        en_loc = f"{site_url}/en/projects/{project_id}" if project_id else f"{site_url}/en"
        priority = "0.8" if project_id else "1.0"
        for loc in (vi_loc, en_loc):
            entries.append(
                f"  <url>\n"
                f"    <loc>{loc}</loc>\n"
                f"    <lastmod>{TODAY}</lastmod>\n"
                f"    <changefreq>monthly</changefreq>\n"
                f"    <priority>{priority}</priority>\n"
                f'    <xhtml:link rel="alternate" hreflang="vi" href="{vi_loc}" />\n'
                f'    <xhtml:link rel="alternate" hreflang="en" href="{en_loc}" />\n'
                f'    <xhtml:link rel="alternate" hreflang="x-default" href="{en_loc}" />\n'
                f"  </url>"
            )

    add_pair(None)
    for pid in data["projectOrder"]:
        add_pair(pid)

    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n'
        '        xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
        + "\n".join(entries)
        + "\n</urlset>\n"
    )


def build_robots(data: dict) -> str:
    return f"User-agent: *\nAllow: /\n\nSitemap: {data['siteUrl']}/sitemap.xml\n"


def validate_assets(data: dict) -> list[str]:
    missing = []
    avatar = ROOT_DIR / "assets" / "Ảnh avatar" / "avatar.png"
    if not avatar.is_file():
        missing.append(str(avatar))
    for pid, assets in data["projectAssets"].items():
        fav_img = assets["favicon"].get("image")
        if fav_img:
            p = ROOT_DIR / fav_img.lstrip("/")
            if not p.is_file():
                missing.append(f"{pid} favicon: {fav_img}")
        for g_url in assets["gallery"]:
            p = ROOT_DIR / g_url.lstrip("/")
            if not p.is_file():
                missing.append(f"{pid} gallery: {g_url}")
    return missing


def write_file(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def main() -> int:
    data = json.loads(DATA_FILE.read_text(encoding="utf-8"))

    missing = validate_assets(data)
    if missing:
        print("ERROR: Missing referenced assets:", file=sys.stderr)
        for item in missing:
            print(f"  - {item}", file=sys.stderr)
        return 1

    generated = []

    write_file(ROOT_DIR / "i18n.js", build_i18n_js(data))
    generated.append("i18n.js")

    write_file(ROOT_DIR / "index.html", render_html_page(data, "vi", is_root=True))
    generated.append("index.html")

    for lang in data["supportedLangs"]:
        write_file(ROOT_DIR / lang / "index.html", render_html_page(data, lang))
        generated.append(f"{lang}/index.html")
        for pid in data["projectOrder"]:
            write_file(
                ROOT_DIR / lang / "projects" / pid / "index.html",
                render_html_page(data, lang, project_id=pid),
            )
            generated.append(f"{lang}/projects/{pid}/index.html")

    write_file(ROOT_DIR / "sitemap.xml", build_sitemap(data))
    generated.append("sitemap.xml")

    write_file(ROOT_DIR / "robots.txt", build_robots(data))
    generated.append("robots.txt")

    print(f"Build OK! Generated {len(generated)} files and verified all assets:")
    for item in generated:
        print(f"  - {item}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
