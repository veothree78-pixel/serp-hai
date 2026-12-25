(function () {
    const I18N = window.PORTFOLIO_I18N;
    if (!I18N) return;

    const LANG_STORAGE_KEY = 'portfolio_lang';
    const TAB_KEYS = ['all', 'experience', 'projects', 'skills', 'contact'];
    const CV_EXPERIENCE_IDS = ['hapa', 'suamayingiare', 'movesync', 'ducduong'];
    let currentLang = I18N.DEFAULT_LANG;
    let currentTab = 'all';
    let currentProjectId = null;
    let currentLightboxContext = null;
    let introDone = false;

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function getCookie(name) {
        const prefix = name + '=';
        const parts = document.cookie ? document.cookie.split(';') : [];
        for (let i = 0; i < parts.length; i++) {
            const c = parts[i].trim();
            if (c.indexOf(prefix) === 0) {
                return decodeURIComponent(c.substring(prefix.length));
            }
        }
        return null;
    }

    function getSavedLang() {
        try {
            const ls = window.localStorage.getItem(LANG_STORAGE_KEY);
            if (I18N.SUPPORTED_LANGS.indexOf(ls) !== -1) return ls;
        } catch (e) { /* ignore storage errors */ }
        const ck = getCookie(LANG_STORAGE_KEY);
        if (I18N.SUPPORTED_LANGS.indexOf(ck) !== -1) return ck;
        return null;
    }

    function saveLang(lang) {
        if (I18N.SUPPORTED_LANGS.indexOf(lang) === -1) return;
        try {
            window.localStorage.setItem(LANG_STORAGE_KEY, lang);
        } catch (e) { /* ignore storage errors */ }
        document.cookie = LANG_STORAGE_KEY + '=' + encodeURIComponent(lang) + '; path=/; max-age=31536000; SameSite=Lax';
    }

    function detectBrowserLang() {
        const langs = Array.isArray(navigator.languages) && navigator.languages.length
            ? navigator.languages
            : [navigator.language || navigator.userLanguage || ''];
        const primary = String(langs[0] || '').toLowerCase();
        if (primary === 'vi' || primary.indexOf('vi-') === 0) {
            return 'vi';
        }
        return 'en';
    }

    function parseRoute(pathname, search) {
        const cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
        const segments = cleanPath.split('/').filter(Boolean);
        let lang = null;
        let explicitLang = false;
        let projectId = null;

        if (segments.length >= 1 && I18N.SUPPORTED_LANGS.indexOf(segments[0]) !== -1) {
            lang = segments[0];
            explicitLang = true;
            if (segments.length >= 3 && segments[1] === 'projects') {
                const candidate = segments[2];
                if (I18N.PROJECT_ORDER.indexOf(candidate) !== -1) {
                    projectId = candidate;
                }
            }
        }

        if (!projectId && search) {
            try {
                const params = new URLSearchParams(search);
                const qProj = params.get('project');
                if (qProj && I18N.PROJECT_ORDER.indexOf(qProj) !== -1) {
                    projectId = qProj;
                }
            } catch (e) { /* ignore */ }
        }

        return { lang: lang, explicitLang: explicitLang, projectId: projectId };
    }

    function buildPath(lang, projectId) {
        return projectId ? '/' + lang + '/projects/' + projectId : '/' + lang;
    }

    function resolveAssetUrl(url) {
        if (!url) return '';
        if (/^https?:\/\//i.test(url)) return url;
        if (window.location.protocol === 'file:') {
            const path = window.location.pathname;
            const clean = url.replace(/^\/+/, '');
            if (/\/(vi|en)\/projects\/[^/]+\/index\.html$/i.test(path)) {
                return '../../../' + clean;
            }
            if (/\/(vi|en)\/index\.html$/i.test(path)) {
                return '../' + clean;
            }
            return clean;
        }
        return url.charAt(0) === '/' ? url : '/' + url;
    }

    function upsertMeta(selector, attrName, attrValue, content) {
        let el = document.head.querySelector(selector);
        if (!el) {
            el = document.createElement('meta');
            el.setAttribute(attrName, attrValue);
            document.head.appendChild(el);
        }
        el.setAttribute('content', content);
    }

    function upsertLink(selector, attrs) {
        let el = document.head.querySelector(selector);
        if (!el) {
            el = document.createElement('link');
            document.head.appendChild(el);
        }
        Object.keys(attrs).forEach(function (k) {
            el.setAttribute(k, attrs[k]);
        });
    }

    function updateSeoHead(lang, projectId) {
        const t = I18N.translations[lang] || I18N.translations[I18N.DEFAULT_LANG];
        const project = projectId ? I18N.getProject(lang, projectId) : null;
        const pageTitle = project
            ? project.hero.company + ' — ' + project.hero.role + ' | ' + t.meta.caseStudyTitleSuffix
            : t.meta.title;
        const pageDescription = project
            ? project.snippet.replace(/^"|"$/g, '')
            : t.meta.description;

        const viUrl = I18N.SITE_URL + buildPath('vi', projectId);
        const enUrl = I18N.SITE_URL + buildPath('en', projectId);
        const canonicalUrl = lang === 'vi' ? viUrl : enUrl;

        document.documentElement.lang = lang;
        document.title = pageTitle;

        upsertMeta('meta[name="description"]', 'name', 'description', pageDescription);
        upsertMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
        upsertMeta('meta[property="og:description"]', 'property', 'og:description', pageDescription);
        upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
        upsertMeta('meta[property="og:locale"]', 'property', 'og:locale', t.ogLocale);

        upsertLink('link[rel="canonical"]', { rel: 'canonical', href: canonicalUrl });
        upsertLink('link[rel="alternate"][hreflang="vi"]', { rel: 'alternate', hreflang: 'vi', href: viUrl });
        upsertLink('link[rel="alternate"][hreflang="en"]', { rel: 'alternate', hreflang: 'en', href: enUrl });
        upsertLink('link[rel="alternate"][hreflang="x-default"]', { rel: 'alternate', hreflang: 'x-default', href: enUrl });
    }

    function updateLangSwitchers(lang) {
        const t = I18N.translations[lang];
        document.querySelectorAll('.lang-switcher').forEach(function (sw) {
            sw.setAttribute('aria-label', t.header.langAriaLabel);
        });
        document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
            const isActive = btn.getAttribute('data-lang') === lang;
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });
    }

    function parseTabFromHash(hash) {
        const clean = String(hash || '').replace(/^#/, '').toLowerCase();
        return TAB_KEYS.indexOf(clean) !== -1 ? clean : 'all';
    }

    function renderAllResultsHtml(lang) {
        const projects = I18N.getOrderedProjects(lang);
        return projects.map(function (p) {
            const tagsHtml = p.tags.map(function (tag) {
                return '<span class="tag tag-' + escapeHtml(tag.type) + '">' + escapeHtml(tag.label) + '</span>';
            }).join('');

            const faviconContent = p.favicon.image
                ? '<img src="' + escapeHtml(resolveAssetUrl(p.favicon.image)) + '" alt="' + escapeHtml(p.hero.company) + '" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">'
                : escapeHtml(p.favicon.letter);

            return '<div class="result-item" data-project-id="' + escapeHtml(p.id) + '" onclick="openCaseStudy(\'' + escapeHtml(p.id) + '\')">' +
                '<div class="result-header">' +
                    '<div class="result-favicon" style="background-color: ' + escapeHtml(p.favicon.color) + '">' + faviconContent + '</div>' +
                    '<div class="result-domain">' + escapeHtml(p.domain) + '</div>' +
                '</div>' +
                '<h3 class="result-title">' + escapeHtml(p.title) + '</h3>' +
                '<div class="result-snippet">' + escapeHtml(p.snippet) + '</div>' +
                '<div class="result-tags">' + tagsHtml + '</div>' +
            '</div>';
        }).join('');
    }

    function renderExperienceTabHtml(lang) {
        const t = I18N.translations[lang];
        const tv = t.tabViews.experience;
        const expCards = CV_EXPERIENCE_IDS.map(function (id) {
            const p = I18N.getProject(lang, id);
            if (!p) return '';
            const bullets = p.actions.map(function (a) {
                return '<li>' + escapeHtml(a) + '</li>';
            }).join('');
            return '<div class="tab-card clickable" onclick="openCaseStudy(\'' + escapeHtml(p.id) + '\')">' +
                '<div class="exp-card-top">' +
                    '<div>' +
                        '<div class="exp-card-company">' + escapeHtml(p.hero.company) + '</div>' +
                        '<div class="exp-card-role">' + escapeHtml(p.hero.role) + '</div>' +
                    '</div>' +
                    '<span class="exp-card-time">' + escapeHtml(p.hero.time) + '</span>' +
                '</div>' +
                '<ul class="exp-card-list">' + bullets + '</ul>' +
                '<span class="tab-card-link">' + escapeHtml(tv.viewCaseStudy) + '</span>' +
            '</div>';
        }).join('');

        const eduBlock =
            '<div class="result-divider mt-32">' + escapeHtml(tv.eduDivider) + '</div>' +
            '<div class="tab-card">' +
                '<div class="exp-card-top" style="margin-bottom: 0;">' +
                    '<div>' +
                        '<div class="exp-card-company" style="color: #202124;">' + escapeHtml(tv.eduSchool) + '</div>' +
                        '<div class="exp-card-role">' + escapeHtml(tv.eduMajor) + '</div>' +
                    '</div>' +
                    '<span class="exp-card-time">' + escapeHtml(tv.eduTime) + '</span>' +
                '</div>' +
            '</div>';

        return expCards + eduBlock;
    }

    function renderProjectsTabHtml(lang) {
        const t = I18N.translations[lang];
        const tv = t.tabViews.projects;
        const projects = I18N.getOrderedProjects(lang);
        return projects.map(function (p) {
            const thumb = p.gallery && p.gallery.length > 0
                ? '<img class="proj-card-thumb" src="' + escapeHtml(resolveAssetUrl(p.gallery[0].url)) + '" alt="' + escapeHtml(p.hero.company) + '">'
                : '';
            const metricsHtml = p.metrics.map(function (m) {
                return '<span class="proj-metric-pill"><strong>' + escapeHtml(m.val) + '</strong>' + escapeHtml(m.lbl) + '</span>';
            }).join('');
            return '<div class="tab-card clickable" onclick="openCaseStudy(\'' + escapeHtml(p.id) + '\')">' +
                '<div class="proj-card-body">' +
                    '<div class="proj-card-main">' +
                        '<div class="exp-card-top">' +
                            '<div>' +
                                '<div class="exp-card-company">' + escapeHtml(p.hero.company) + '</div>' +
                                '<div class="exp-card-role">' + escapeHtml(p.hero.role) + '</div>' +
                            '</div>' +
                            '<span class="exp-card-time">' + escapeHtml(p.hero.time) + '</span>' +
                        '</div>' +
                        '<div class="result-snippet" style="margin-bottom: 8px;">' + escapeHtml(p.snippet) + '</div>' +
                        '<div class="proj-metrics-inline">' + metricsHtml + '</div>' +
                        '<span class="tab-card-link">' + escapeHtml(tv.viewCaseStudy) + '</span>' +
                    '</div>' +
                    thumb +
                '</div>' +
            '</div>';
        }).join('');
    }

    function renderSkillsTabHtml(lang) {
        const kp = I18N.translations[lang].kp;
        const cards = kp.skillGroups.map(function (group, idx) {
            const isLastOdd = idx === kp.skillGroups.length - 1 && kp.skillGroups.length % 2 === 1;
            const tags = group.items.map(function (item) {
                return '<span class="tag tag-' + escapeHtml(group.type) + '">' + escapeHtml(item) + '</span>';
            }).join('');
            return '<div class="tab-card' + (isLastOdd ? ' full-span' : '') + '">' +
                '<div class="skill-card-title">' + escapeHtml(group.label) + '</div>' +
                '<div class="kp-tag-list">' + tags + '</div>' +
            '</div>';
        }).join('');
        return '<div class="skills-tab-grid">' + cards + '</div>';
    }

    function renderContactTabHtml(lang) {
        const t = I18N.translations[lang];
        const kp = t.kp;
        const cv = t.tabViews.contact;
        return '<div class="tab-card">' +
            '<div class="contact-headline">' + escapeHtml(cv.headline) + '</div>' +
            '<div class="contact-subtext">' + escapeHtml(cv.subtext) + '</div>' +
            '<div class="contact-rows">' +
                '<div class="kp-info-row"><span class="kp-info-label">' + escapeHtml(kp.info.emailLabel) + '</span><a href="mailto:' + escapeHtml(kp.info.emailVal) + '" class="kp-link">' + escapeHtml(kp.info.emailVal) + '</a></div>' +
                '<div class="kp-info-row"><span class="kp-info-label">' + escapeHtml(kp.info.phoneLabel) + '</span><a href="' + escapeHtml(kp.info.phoneHref) + '" class="kp-link">' + escapeHtml(kp.info.phoneVal) + '</a></div>' +
                '<div class="kp-info-row"><span class="kp-info-label">' + escapeHtml(kp.info.locationLabel) + '</span><span class="kp-info-val">' + escapeHtml(kp.info.locationVal) + '</span></div>' +
                '<div class="kp-info-row"><span class="kp-info-label">' + escapeHtml(cv.portfolioLabel) + '</span><a href="' + escapeHtml(I18N.SITE_URL) + '" target="_blank" rel="noopener" class="kp-link">dovanhai.vercel.app</a></div>' +
                '<div class="kp-info-row"><span class="kp-info-label">' + escapeHtml(kp.info.eduLabel) + '</span><span class="kp-info-val">' + escapeHtml(kp.info.eduVal) + '</span></div>' +
            '</div>' +
            '<div class="contact-actions">' +
                '<a href="mailto:' + escapeHtml(kp.info.emailVal) + '" class="btn-blue">' + escapeHtml(cv.emailBtn) + '</a>' +
                '<a href="' + escapeHtml(kp.info.phoneHref) + '" class="btn-outline">' + escapeHtml(cv.callBtn) + '</a>' +
                '<button type="button" class="btn-gray" id="contact-open-kp-btn">' + escapeHtml(cv.profileBtn) + '</button>' +
            '</div>' +
        '</div>';
    }

    function renderSerp(lang) {
        const t = I18N.translations[lang];
        const tabKeys = t.tabKeys || TAB_KEYS;

        const searchInput = document.getElementById('serp-search-input');
        if (searchInput) searchInput.value = t.header.searchQuery;

        const tabsEl = document.getElementById('serp-tabs');
        if (tabsEl) {
            tabsEl.innerHTML = t.tabs.map(function (label, idx) {
                const key = tabKeys[idx] || 'all';
                const isActive = key === currentTab;
                return '<div class="tab' + (isActive ? ' active' : '') + '" role="tab" tabindex="0" data-tab="' + escapeHtml(key) + '" aria-selected="' + (isActive ? 'true' : 'false') + '">' + escapeHtml(label) + '</div>';
            }).join('');

            tabsEl.querySelectorAll('.tab[data-tab]').forEach(function (tabEl) {
                tabEl.addEventListener('click', function () {
                    window.switchTab(tabEl.getAttribute('data-tab'));
                });
                tabEl.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        window.switchTab(tabEl.getAttribute('data-tab'));
                    }
                });
            });
        }

        const metaEl = document.getElementById('serp-meta');
        const statsEl = document.getElementById('stats-bar');
        const dividerEl = document.getElementById('result-divider');
        const resultsContainer = document.getElementById('results-container');

        if (statsEl) {
            statsEl.innerHTML = t.serp.stats.map(function (s) {
                return '<div class="stat-item">' +
                    '<div class="stat-val">' + escapeHtml(s.val) + '</div>' +
                    '<div class="stat-lbl">' + escapeHtml(s.lbl) + '</div>' +
                    '</div>';
            }).join('');
            statsEl.style.display = currentTab === 'all' ? '' : 'none';
        }

        if (currentTab === 'all') {
            if (metaEl) metaEl.textContent = t.serp.metaCount;
            if (dividerEl) dividerEl.textContent = t.serp.resultDivider;
            if (resultsContainer) resultsContainer.innerHTML = renderAllResultsHtml(lang);
        } else if (currentTab === 'experience') {
            if (metaEl) metaEl.textContent = t.tabViews.experience.metaCount;
            if (dividerEl) dividerEl.textContent = t.tabViews.experience.divider;
            if (resultsContainer) resultsContainer.innerHTML = renderExperienceTabHtml(lang);
        } else if (currentTab === 'projects') {
            if (metaEl) metaEl.textContent = t.tabViews.projects.metaCount;
            if (dividerEl) dividerEl.textContent = t.tabViews.projects.divider;
            if (resultsContainer) resultsContainer.innerHTML = renderProjectsTabHtml(lang);
        } else if (currentTab === 'skills') {
            if (metaEl) metaEl.textContent = t.tabViews.skills.metaCount;
            if (dividerEl) dividerEl.textContent = t.tabViews.skills.divider;
            if (resultsContainer) resultsContainer.innerHTML = renderSkillsTabHtml(lang);
        } else if (currentTab === 'contact') {
            if (metaEl) metaEl.textContent = t.tabViews.contact.metaCount;
            if (dividerEl) dividerEl.textContent = t.tabViews.contact.divider;
            if (resultsContainer) {
                resultsContainer.innerHTML = renderContactTabHtml(lang);
                const openBtn = document.getElementById('contact-open-kp-btn');
                if (openBtn) {
                    openBtn.addEventListener('click', function () {
                        const kpExpand = document.getElementById('btn-kp-expand');
                        if (kpExpand) kpExpand.click();
                    });
                }
            }
        }
    }

    function renderKnowledgePanel(lang) {
        const kp = I18N.translations[lang].kp;

        const setText = function (id, val) {
            const el = document.getElementById(id);
            if (el) el.textContent = val;
        };

        setText('kp-name', kp.name);
        setText('kp-subtitle', kp.subtitle);
        setText('kp-bio', kp.bio);
        setText('kp-birth-label', kp.info.birthLabel);
        setText('kp-birth-val', kp.info.birthVal);
        setText('kp-location-label', kp.info.locationLabel);
        setText('kp-location-val', kp.info.locationVal);
        setText('kp-email-label', kp.info.emailLabel);
        setText('kp-phone-label', kp.info.phoneLabel);
        setText('kp-phone-val', kp.info.phoneVal);
        setText('kp-edu-label', kp.info.eduLabel);
        setText('kp-edu-val', kp.info.eduVal);
        setText('btn-kp-expand', kp.btnExpand);
        setText('btn-kp-contact', kp.btnContact);
        setText('kp-hint', kp.hint);

        const contactLink = document.getElementById('btn-kp-contact');
        if (contactLink) contactLink.setAttribute('href', kp.info.phoneHref);

        // Expanded modal
        setText('kp-exp-name', kp.name);
        setText('kp-exp-role', kp.expandedRole);
        setText('kp-exp-quote', kp.expandedQuote);

        const expStatsEl = document.getElementById('kp-exp-stats-grid');
        if (expStatsEl) {
            expStatsEl.innerHTML = kp.expandedStats.map(function (s) {
                return '<div class="kp-stat-box">' +
                    '<div class="kp-stat-val">' + escapeHtml(s.val) + '</div>' +
                    '<div class="kp-stat-lbl">' + escapeHtml(s.lbl) + '</div>' +
                    '</div>';
            }).join('');
        }

        const skillsContainer = document.getElementById('kp-skills-container');
        if (skillsContainer) {
            skillsContainer.innerHTML = kp.skillGroups.map(function (group) {
                const tags = group.items.map(function (item) {
                    return '<span class="tag tag-' + escapeHtml(group.type) + '">' + escapeHtml(item) + '</span>';
                }).join('');
                return '<div class="kp-skills-block">' +
                    '<div class="kp-label-small">' + escapeHtml(group.label) + '</div>' +
                    '<div class="kp-tag-list">' + tags + '</div>' +
                    '</div>';
            }).join('');
        }

        const contactGrid = document.getElementById('kp-contact-grid');
        if (contactGrid) {
            contactGrid.innerHTML =
                '<div class="kp-contact-item"><span class="lbl-grey">' + escapeHtml(kp.contactShort.emailLabel) + '</span> ' + escapeHtml(kp.info.emailVal) + '</div>' +
                '<div class="kp-contact-item"><span class="lbl-grey">' + escapeHtml(kp.contactShort.phoneLabel) + '</span> ' + escapeHtml(kp.contactShort.phoneVal) + '</div>' +
                '<div class="kp-contact-item"><span class="lbl-grey">' + escapeHtml(kp.contactShort.locationLabel) + '</span> ' + escapeHtml(kp.contactShort.locationVal) + '</div>' +
                '<div class="kp-contact-item"><span class="lbl-grey">' + escapeHtml(kp.contactShort.eduLabel) + '</span> ' + escapeHtml(kp.contactShort.eduVal) + '</div>';
        }

        setText('btn-kp-rec', kp.btnHire);
        setText('btn-kp-close-panel', kp.btnClose);
    }

    function renderCaseStudy(lang, id) {
        const t = I18N.translations[lang];
        const p = I18N.getProject(lang, id);
        if (!p) return;

        document.getElementById('cs-back-btn').textContent = t.caseStudy.backBtn;
        document.getElementById('cs-actions-label').textContent = t.caseStudy.actionsLabel;
        document.getElementById('cs-proof-label').textContent = t.caseStudy.proofLabel;
        document.getElementById('cs-tools-label').textContent = t.caseStudy.toolsLabel;
        document.getElementById('cs-cta-btn').textContent = t.caseStudy.ctaBtn;

        const companyEl = document.getElementById('cs-company');
        companyEl.textContent = p.hero.company;
        companyEl.style.color = '#888';

        document.getElementById('cs-hero').style.borderLeftColor = p.favicon.accent || '#1a73e8';
        document.getElementById('cs-title').textContent = p.hero.role;
        document.getElementById('cs-time').textContent = p.hero.time;
        document.getElementById('cs-story').textContent = p.story;

        document.getElementById('cs-metrics').innerHTML = p.metrics.map(function (m) {
            return '<div class="cs-metric-box">' +
                '<div class="cs-metric-val">' + escapeHtml(m.val) + '</div>' +
                '<div class="cs-metric-lbl">' + escapeHtml(m.lbl) + '</div>' +
                '</div>';
        }).join('');

        document.getElementById('cs-actions').innerHTML = p.actions.map(function (a) {
            return '<li>' + escapeHtml(a) + '</li>';
        }).join('');

        const proofSection = document.getElementById('cs-proof-section');
        const galleryEl = document.getElementById('cs-gallery');
        if (p.gallery && p.gallery.length > 0) {
            proofSection.style.display = '';
            galleryEl.innerHTML = p.gallery.map(function (g, idx) {
                const src = resolveAssetUrl(g.url);
                return '<div class="gallery-item" data-gallery-idx="' + idx + '">' +
                    '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(g.caption) + '" class="placeholder-img">' +
                    '<div class="gallery-caption">' + escapeHtml(g.caption) + '</div>' +
                    '</div>';
            }).join('');

            galleryEl.querySelectorAll('.gallery-item').forEach(function (item) {
                item.addEventListener('click', function () {
                    const idx = Number(item.getAttribute('data-gallery-idx'));
                    const g = p.gallery[idx];
                    if (g) {
                        currentLightboxContext = { projectId: p.id, galleryIndex: idx };
                        window.openLightbox(resolveAssetUrl(g.url), g.caption);
                    }
                });
            });
        } else {
            proofSection.style.display = 'none';
            galleryEl.innerHTML = '';
        }

        document.getElementById('cs-tools').innerHTML = p.tools.map(function (tool) {
            return '<span class="tag tag-blue">' + escapeHtml(tool) + '</span>';
        }).join('');
    }

    function renderAll(lang) {
        renderSerp(lang);
        renderKnowledgePanel(lang);
        updateLangSwitchers(lang);
        if (currentProjectId) {
            renderCaseStudy(lang, currentProjectId);
            if (currentLightboxContext && currentLightboxContext.projectId === currentProjectId) {
                const p = I18N.getProject(lang, currentProjectId);
                const g = p && p.gallery[currentLightboxContext.galleryIndex];
                const lbCaption = document.querySelector('#lightbox-overlay .lb-caption');
                if (g && lbCaption) lbCaption.textContent = g.caption;
            }
        }
        updateSeoHead(lang, currentProjectId);
    }

    function pushOrReplaceUrl(path, replace, customHash) {
        if (window.location.protocol === 'file:') return;
        const suffix = typeof customHash === 'string' ? customHash : (window.location.hash || '');
        const target = path + suffix;
        const current = window.location.pathname.replace(/\/+$/, '') + (window.location.hash || '');
        if (current === target) return;
        const state = { lang: currentLang, projectId: currentProjectId, tab: currentTab };
        if (replace) {
            window.history.replaceState(state, '', target);
        } else {
            window.history.pushState(state, '', target);
        }
    }

    document.addEventListener('DOMContentLoaded', function () {
        const introScreen = document.getElementById('intro-screen');
        const serpScreen = document.getElementById('serp-screen');
        const caseStudyScreen = document.getElementById('case-study-screen');
        const introTyper = document.getElementById('intro-typer');
        const searchBox = document.getElementById('intro-box');
        const suggestionsEl = document.getElementById('intro-suggestions');
        const csBackBtn = document.getElementById('cs-back-btn');

        // 1. Resolve initial route, tab & language
        const route = parseRoute(window.location.pathname, window.location.search);
        if (route.explicitLang) {
            currentLang = route.lang;
        } else {
            currentLang = getSavedLang() || detectBrowserLang();
        }
        currentProjectId = route.projectId;
        currentTab = currentProjectId ? 'all' : parseTabFromHash(window.location.hash);

        // Normalize root URL to /vi or /en (and keep project deep link / tab hash if present)
        if (!route.explicitLang) {
            pushOrReplaceUrl(buildPath(currentLang, currentProjectId), true);
        }

        // Normalize avatar URLs for nested routes / file protocol
        document.querySelectorAll('.kp-avatar, .kp-huge-avatar').forEach(function (img) {
            img.setAttribute('src', resolveAssetUrl('/assets/Ảnh avatar/avatar.png'));
        });

        // Initial render in resolved language
        renderAll(currentLang);

        // Tab switcher handler (keeps language & updates hash cleanly)
        window.switchTab = function (tabKey) {
            if (TAB_KEYS.indexOf(tabKey) === -1) return;
            if (tabKey === currentTab && !currentProjectId) return;
            currentTab = tabKey;
            const hash = tabKey === 'all' ? '' : '#' + tabKey;
            pushOrReplaceUrl(buildPath(currentLang, null), false, hash);
            renderSerp(currentLang);
            resetSerpElementsVisible();
        };

        // 2. Language switcher handler (keeps current page and project!)
        window.switchLanguage = function (newLang) {
            if (I18N.SUPPORTED_LANGS.indexOf(newLang) === -1) return;
            saveLang(newLang);
            if (newLang === currentLang) {
                updateLangSwitchers(currentLang);
                return;
            }
            currentLang = newLang;
            pushOrReplaceUrl(buildPath(currentLang, currentProjectId), false);
            renderAll(currentLang);
        };

        document.querySelectorAll('.lang-btn[data-lang]').forEach(function (btn) {
            btn.addEventListener('click', function () {
                window.switchLanguage(btn.getAttribute('data-lang'));
            });
        });

        // Header logo click returns to current language home cleanly
        const serpLogo = document.getElementById('serp-logo');
        if (serpLogo) {
            serpLogo.addEventListener('click', function () {
                if (window.location.protocol === 'file:') {
                    window.location.reload();
                } else {
                    window.location.href = buildPath(currentLang, null);
                }
            });
        }

        // 3. Intro Animation Logic
        function triggerSerpStaggeredFade() {
            const els = [
                document.querySelector('.serp-header'),
                document.querySelector('.serp-navbar-wrap'),
                document.querySelector('.stats-bar'),
                ...document.querySelectorAll('.result-item'),
                document.querySelector('.serp-right')
            ];

            els.forEach(function (el, index) {
                if (el) {
                    el.style.opacity = 0;
                    el.style.transform = 'translateY(20px)';
                    el.style.animation = 'fadeUp 0.4s ease forwards ' + (index * 0.08) + 's';
                }
            });
        }

        function resetSerpElementsVisible() {
            const els = document.querySelectorAll('.serp-header, .serp-navbar-wrap, .stats-bar, .result-item, .serp-right');
            els.forEach(function (el) {
                el.style.opacity = 1;
                el.style.transform = 'translateY(0)';
                el.style.animation = 'none';
            });
        }

        function showSerpView(skipIntroAnim) {
            introDone = true;
            introScreen.style.display = 'none';
            caseStudyScreen.style.display = 'none';
            serpScreen.style.display = 'block';
            if (skipIntroAnim) {
                resetSerpElementsVisible();
            } else {
                triggerSerpStaggeredFade();
            }
        }

        function showCaseStudyView(id) {
            introDone = true;
            currentProjectId = id;
            renderCaseStudy(currentLang, id);
            updateSeoHead(currentLang, id);
            introScreen.style.display = 'none';
            serpScreen.style.display = 'none';
            caseStudyScreen.style.display = 'block';
            window.scrollTo(0, 0);
            caseStudyScreen.style.animation = 'fadeIn 0.25s ease forwards';
        }

        if (currentProjectId) {
            // Direct visit to /vi/projects/<id> or /en/projects/<id>: open case study immediately
            showCaseStudyView(currentProjectId);
        } else {
            const introData = I18N.translations[currentLang].intro;
            const textToType = introData.textToType;
            const suggestionsData = introData.suggestions;
            let typeIndex = 0;

            function renderSuggestions(currentText) {
                suggestionsEl.innerHTML = suggestionsData.map(function (s) {
                    const display = escapeHtml(s).replace(escapeHtml(currentText), '<b>' + escapeHtml(currentText) + '</b>');
                    return '<div class="suggestion-item">' +
                        '<svg class="suggestion-icon" viewBox="0 0 24 24" width="16" height="16">' +
                            '<path fill="#9aa0a6" d="M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z" />' +
                        '</svg>' +
                        '<div class="suggestion-text">' + display + '</div>' +
                    '</div>';
                }).join('');
            }

            function typeWriter() {
                if (introDone) return;
                if (typeIndex < textToType.length) {
                    introTyper.textContent += textToType.charAt(typeIndex);
                    typeIndex++;
                    if (typeIndex >= 3) {
                        renderSuggestions(introTyper.textContent);
                        searchBox.classList.add('expanded');
                        suggestionsEl.style.display = 'block';
                    }
                    setTimeout(typeWriter, 80);
                } else {
                    setTimeout(function () {
                        if (introDone) return;
                        searchBox.classList.add('pulse-anim');
                        document.getElementById('intro-cursor').style.display = 'none';

                        setTimeout(function () {
                            if (introDone) return;
                            suggestionsEl.style.display = 'none';
                            searchBox.classList.remove('expanded');
                            introScreen.classList.add('slide-up-fade');

                            setTimeout(function () {
                                if (introDone) return;
                                showSerpView(false);
                            }, 400);
                        }, 400);
                    }, 400);
                }
            }

            setTimeout(typeWriter, 300);
        }

        // 4. Knowledge Panel Expansion
        const kpWrapper = document.getElementById('kp-modal-wrapper');
        const kpContainer = document.getElementById('kp-display');
        const kpOverlay = document.getElementById('kp-expanded-panel');
        const kpBackdrop = document.getElementById('kp-overlay-backdrop');

        function openKP(force) {
            if (!force && window.innerWidth < 768) return;
            kpWrapper.style.display = 'flex';
            kpOverlay.offsetWidth; // Force reflow
            kpOverlay.classList.add('active');
            kpBackdrop.classList.add('active');
            document.body.style.overflow = 'hidden';
        }

        function closeKP() {
            kpOverlay.classList.remove('active');
            kpBackdrop.classList.remove('active');
            document.body.style.overflow = '';
            setTimeout(function () {
                kpWrapper.style.display = 'none';
            }, 320);
        }

        document.getElementById('btn-kp-expand').addEventListener('click', function () { openKP(true); });
        kpContainer.addEventListener('click', function (e) {
            if (!e.target.closest('.btn-blue') && !e.target.closest('.btn-outline') && !e.target.closest('.kp-link')) {
                openKP(false);
            }
        });

        document.getElementById('kp-close-btn').addEventListener('click', closeKP);
        document.getElementById('btn-kp-close-panel').addEventListener('click', closeKP);
        kpBackdrop.addEventListener('click', closeKP);

        const btnKpRec = document.getElementById('btn-kp-rec');
        if (btnKpRec) {
            btnKpRec.addEventListener('click', function () {
                window.location.href = 'mailto:dohai12711@gmail.com';
            });
        }

        // 5. Case Study Navigation
        window.openCaseStudy = function (id, skipPush) {
            if (I18N.PROJECT_ORDER.indexOf(id) === -1) return;
            currentProjectId = id;
            if (!skipPush) {
                pushOrReplaceUrl(buildPath(currentLang, id), false, '');
            }
            showCaseStudyView(id);
        };

        function closeCaseStudy(skipPush) {
            currentProjectId = null;
            const hash = currentTab === 'all' ? '' : '#' + currentTab;
            if (!skipPush) {
                pushOrReplaceUrl(buildPath(currentLang, null), false, hash);
            }
            showSerpView(true);
            updateSeoHead(currentLang, null);
            window.scrollTo(0, 0);
        }

        csBackBtn.addEventListener('click', function () {
            closeCaseStudy(false);
        });

        const csCtaBtn = document.getElementById('cs-cta-btn');
        if (csCtaBtn) {
            csCtaBtn.addEventListener('click', function () {
                closeCaseStudy(false);
                openKP(true);
            });
        }

        // Support browser Back / Forward across /vi, /en, tabs, and /<lang>/projects/<id>
        window.addEventListener('popstate', function () {
            const next = parseRoute(window.location.pathname, window.location.search);
            const nextLang = next.explicitLang ? next.lang : (getSavedLang() || detectBrowserLang());
            currentLang = nextLang;
            currentProjectId = next.projectId;
            if (!currentProjectId) {
                currentTab = parseTabFromHash(window.location.hash);
            }
            renderAll(currentLang);
            if (currentProjectId) {
                showCaseStudyView(currentProjectId);
            } else {
                showSerpView(true);
            }
        });

        // 6. Lightbox Logic
        const lbOverlay = document.getElementById('lightbox-overlay');
        const lbImg = document.getElementById('lightbox-img');

        window.openLightbox = function (src, caption) {
            lbImg.src = src;
            lbOverlay.querySelector('.lb-caption').textContent = caption || '';
            lbOverlay.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        };

        window.closeLightbox = function () {
            lbOverlay.style.display = 'none';
            document.body.style.overflow = '';
            currentLightboxContext = null;
        };

        lbOverlay.addEventListener('click', function (e) {
            if (e.target === lbOverlay) window.closeLightbox();
        });

        window.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                if (kpWrapper.style.display === 'flex') closeKP();
                if (lbOverlay.style.display === 'flex') window.closeLightbox();
            }
        });
    });
})();
