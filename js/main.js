/* Site shell, navigation, shared interactions and homepage rendering */
(function (global) {
  'use strict';

  const UTR = global.UTR || {};
  const doc = document;
  let resolveConfig;
  UTR.configReady = new Promise(function (resolve) { resolveConfig = resolve; });
  UTR.whenConfig = function (callback) { return UTR.configReady.then(callback); };

  const DEFAULT_NAV = [
    { label: 'Home', href: 'index.html', page: 'index' },
    { label: 'Opportunities', href: 'opportunities.html', page: 'opportunities' },
    { label: 'Voices Without Borders', href: 'voices.html', page: 'voices' },
    { label: 'Our Initiatives', href: 'initiatives.html', page: 'initiatives' },
    { label: 'Resources', href: 'resources.html', page: 'resources' },
    { label: 'About Us', href: 'about.html', page: 'about' },
    { label: 'Join Us', href: 'join.html', page: 'join' }
  ];

  const PAGE_ALIASES = {
    'opportunity-details': 'opportunities',
    'story-details': 'voices',
    'initiative-details': 'initiatives',
    'article-details': 'resources'
  };

  function currentPage() {
    const file = location.pathname.split('/').pop() || 'index.html';
    return file.replace(/\.[^.]+$/, '') || 'index';
  }

  function pageKey(link) {
    if (link.page) return link.page;
    const file = String(link.href || '').split('/').pop().split('?')[0] || 'index.html';
    return file.replace(/\.[^.]+$/, '');
  }

  function isActive(link, page) {
    const key = pageKey(link);
    return key === page || PAGE_ALIASES[page] === key;
  }

  function buildHeader(config) {
    const host = doc.getElementById('site-header');
    if (!host) return;
    const site = (config && config.site) || {};
    const nav = (config && config.navigation) || DEFAULT_NAV;
    const page = currentPage();

    const logo = UTR.el('img', {
      class: 'brand-logo',
      src: 'assets/optimized/logo-navy.webp',
      alt: '',
      width: '1200',
      height: '565'
    });
    const brand = UTR.el('a', {
      class: 'brand',
      href: 'index.html',
      'aria-label': (site.name || 'UNlearn To RElearn') + ' — Home'
    }, [logo]);

    const desktop = UTR.el('nav', { class: 'desktop-nav', 'aria-label': 'Main navigation' });
    const mobile = UTR.el('nav', { class: 'mobile-nav', id: 'mobile-nav', 'aria-label': 'Mobile navigation' });

    nav.forEach(function (link) {
      const active = isActive(link, page);
      const attrs = {
        class: 'nav-link',
        href: link.href,
        'data-page': pageKey(link)
      };
      if (active) attrs['aria-current'] = 'page';
      desktop.appendChild(UTR.el('a', attrs, [link.label]));
      mobile.appendChild(UTR.el('a', Object.assign({}, attrs), [link.label]));
    });

    const join = nav.find(function (link) { return pageKey(link) === 'join'; });
    const joinHref = join ? join.href : 'join.html';
    const joinLabel = join ? join.label : 'Join Us';
    desktop.appendChild(UTR.el('a', { class: 'btn btn--nav btn--accent header-cta', href: joinHref }, [joinLabel]));
    mobile.appendChild(UTR.el('a', { class: 'btn btn--accent', href: joinHref }, [joinLabel]));

    const toggle = UTR.el('button', {
      class: 'menu-toggle',
      type: 'button',
      'aria-label': 'Open menu',
      'aria-expanded': 'false',
      'aria-controls': 'mobile-nav'
    }, [
      UTR.icon('menu', 'icon icon--menu'),
      UTR.icon('x', 'icon icon--close')
    ]);

    const inner = UTR.el('div', { class: 'container header-inner' }, [brand, desktop, toggle]);
    UTR.clear(host);
    host.appendChild(inner);
    host.appendChild(UTR.el('div', { class: 'container' }, [mobile]));
    setupMenu(toggle, mobile);
  }

  function setupMenu(toggle, panel) {
    function close() {
      panel.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open menu');
    }
    toggle.addEventListener('click', function () {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      if (open) { close(); return; }
      panel.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close menu');
    });
    panel.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', close);
    });
    doc.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        close();
        toggle.focus();
      }
    });
    doc.addEventListener('click', function (event) {
      if (!panel.classList.contains('is-open')) return;
      if (panel.contains(event.target) || toggle.contains(event.target)) return;
      close();
    });
    global.addEventListener('resize', function () {
      if (global.innerWidth > 1100) close();
    });
  }

  function buildFooter(config) {
    const host = doc.getElementById('site-footer');
    if (!host) return;
    const footer = (config && config.footer) || {};
    const site = (config && config.site) || {};
    const brand = UTR.el('a', { class: 'brand', href: 'index.html', 'aria-label': 'UNlearn To RElearn — Home' }, [
      UTR.el('img', { class: 'brand-logo', src: 'assets/optimized/logo-navy.webp', alt: '', width: '1200', height: '565' })
    ]);
    const socialItems = Array.isArray(footer.social) ? footer.social.filter(function (item) {
      return item && item.href;
    }) : [];
    const socialList = socialItems.length ? UTR.el('div', { class: 'footer-social' }, socialItems.map(function (item) {
      return UTR.el('a', {
        class: 'footer-social-link',
        href: item.href,
        target: '_blank',
        rel: 'noopener noreferrer',
        'aria-label': (item.label || 'Social link') + (item.handle ? ' (' + item.handle + ')' : '')
      }, [
        item.icon ? UTR.icon(item.icon) : null,
        UTR.el('span', { text: item.handle || item.label || 'Follow us' })
      ]);
    })) : null;
    const brandCol = UTR.el('div', { class: 'footer-brand' }, [
      brand,
      UTR.el('p', { text: footer.description || 'A youth-driven educational and knowledge-sharing initiative.' }),
      socialList
    ]);

    const grid = UTR.el('div', { class: 'footer-grid' }, [brandCol]);
    (footer.columns || []).forEach(function (column, index) {
      if (!column || !Array.isArray(column.links) || !column.links.length) return;
      const list = UTR.el('ul');
      column.links.forEach(function (link) {
        list.appendChild(UTR.el('li', {}, [UTR.el('a', { href: link.href }, [link.label])]));
      });
      grid.appendChild(UTR.el('div', { class: 'footer-col' + (index === 0 ? ' footer-col--primary' : '') }, [
        UTR.el('h2', { text: column.title || '' }),
        list
      ]));
    });

    const year = new Date().getFullYear();
    const bottom = UTR.el('div', { class: 'footer-bottom' }, [
      UTR.el('p', { text: (footer.copyrightPrefix || '©') + ' ' + year + ' ' + (site.name || 'UNlearn To RElearn') }),
      footer.founderLabel ? UTR.el('p', { text: footer.founderLabel }) : null
    ]);
    UTR.clear(host);
    host.appendChild(UTR.el('div', { class: 'container' }, [grid, bottom]));
  }

  UTR.setupReveal = setupReveal;

  function setupBackToTop() {
    const button = UTR.el('button', {
      class: 'back-to-top',
      type: 'button',
      'aria-label': 'Back to top'
    }, [UTR.icon('arrow-up')]);
    doc.body.appendChild(button);
    function update() {
      button.classList.toggle('is-visible', global.scrollY > 500);
    }
    global.addEventListener('scroll', update, { passive: true });
    doc.addEventListener('scroll', update, { passive: true });
    update();
    button.addEventListener('click', function () {
      const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
      global.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    });
  }

  function setupReveal() {
    const targets = Array.prototype.slice.call(doc.querySelectorAll('.reveal'));
    const reduced = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || !('IntersectionObserver' in global)) {
      targets.forEach(function (node) { node.classList.add('is-visible'); });
      return;
    }
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    targets.forEach(function (node) { observer.observe(node); });
  }

  async function renderHome(config) {
    const U = UTR;
    const home = config.home || {};

    U.categoryCards(doc.getElementById('category-grid'), home.categories && home.categories.items);
    U.stepCards(doc.getElementById('steps-grid'), home.how && home.how.steps);
    U.editorialList(doc.getElementById('about-points'), home.about && home.about.points);
    U.editorialList(doc.getElementById('initiatives-list'), home.initiatives && home.initiatives.list);

    const topicHost = doc.getElementById('workshop-topics');
    if (topicHost) {
      U.clear(topicHost);
      ((home.workshop && home.workshop.topics) || []).forEach(function (topic) {
        topicHost.appendChild(U.el('li', {}, [U.icon('check'), U.el('span', { text: topic })]));
      });
    }

    const featuredHost = doc.getElementById('featured-opportunities');
    if (featuredHost) {
      const data = await U.fetchJson('data/opportunities.json');
      const list = U.published(data).slice().sort(function (a, b) {
        if (!!b.featured !== !!a.featured) return b.featured ? 1 : -1;
        return String(b.dateAdded || b.publicationDate || '').localeCompare(String(a.dateAdded || a.publicationDate || ''));
      }).slice(0, 3);
      U.clear(featuredHost);
      if (!list.length) {
        featuredHost.appendChild(U.emptyState({
          icon: 'graduation-cap',
          title: (home.featured && home.featured.emptyTitle) || 'Opportunities are being prepared',
          text: (home.featured && home.featured.emptyText) || '',
          compact: true
        }));
      } else {
        const grid = U.el('div', { class: 'card-grid' });
        const labels = {};
        ((home.categories && home.categories.items) || []).forEach(function (c) { labels[c.id] = c.label; });
        list.forEach(function (item) { grid.appendChild(U.opportunityCard(item, labels)); });
        featuredHost.appendChild(grid);
        featuredHost.appendChild(U.el('div', { class: 'section-head', style: 'margin-top:2rem;margin-bottom:0' }, [
          U.el('a', { class: 'text-link', href: 'opportunities.html' }, [
            ((home.featured && home.featured.viewAllLabel) || 'View all opportunities'), U.icon('arrow-right')
          ])
        ]));
      }
    }

    const voicesHost = doc.getElementById('voices-status');
    if (voicesHost) {
      voicesHost.appendChild(UTR.emptyState({
        icon: 'quote',
        title: (home.voices && home.voices.noteTitle) || 'Stories are being prepared',
        text: (home.voices && home.voices.noteText) || ''
      }));
    }
    setupReveal();
  }

  async function renderJoin(config) {
    const host = doc.getElementById('contribution-grid');
    if (host) {
      UTR.clear(host);
      ((config.contribution && config.contribution.types) || []).forEach(function (type) {
        host.appendChild(UTR.el('article', { class: 'contribution-card reveal' }, [
          UTR.el('span', { class: 'contribution-card__icon' }, [UTR.icon(type.icon || 'sparkles')]),
          UTR.el('h2', { text: type.title || '' }),
          UTR.el('p', { text: type.text || '' })
        ]));
      });
    }
    const faqHost = doc.getElementById('faq-list');
    if (faqHost) {
      const data = await UTR.fetchJson('data/faq.json');
      UTR.faqList(faqHost, data);
    }
    setupReveal();
  }

  async function renderVoices(config) {
    const host = doc.getElementById('story-results');
    if (!host) return;
    const copy = (config.pages && config.pages.voices) || {};
    const data = await UTR.fetchJson('data/stories.json');
    UTR.renderCollection(host, data, UTR.storyCard, {
      icon: 'quote',
      title: copy.emptyTitle || 'Stories are on their way',
      text: copy.emptyText || ''
    });
  }

  async function renderInitiatives(config) {
    const copy = (config.pages && config.pages.initiatives) || {};
    const planned = doc.getElementById('planned-grid');
    if (planned) {
      UTR.clear(planned);
      (copy.planned || []).forEach(function (entry) {
        planned.appendChild(UTR.el('article', { class: 'contribution-card reveal' }, [
          UTR.el('span', { class: 'contribution-card__icon' }, [UTR.icon(entry.icon || 'sparkles')]),
          UTR.el('h2', { text: entry.title || '' }),
          UTR.el('p', { text: entry.text || '' })
        ]));
      });
    }
    const host = doc.getElementById('initiative-results');
    if (host) {
      const data = await UTR.fetchJson('data/initiatives.json');
      UTR.renderCollection(host, data, UTR.initiativeCard, {
        icon: 'sparkles',
        title: 'Initiatives are being prepared',
        text: 'Published initiatives will appear here.'
      });
    }
    const eventsHost = doc.getElementById('event-results');
    const eventsSection = doc.getElementById('events-section');
    if (eventsHost) {
      const data = await UTR.fetchJson('data/events.json');
      const list = UTR.published(data);
      UTR.clear(eventsHost);
      if (!list.length) {
        if (eventsSection) eventsSection.hidden = true;
      } else {
        if (eventsSection) eventsSection.hidden = false;
        const grid = UTR.el('div', { class: 'card-grid' });
        list.forEach(function (item) { grid.appendChild(UTR.eventCard(item)); });
        eventsHost.appendChild(grid);
      }
    }
  }

  async function init() {
    let config = await UTR.fetchJson('data/site-config.json');
    if (!config) config = {};
    UTR.config = config;
    buildHeader(config);
    buildFooter(config);
    UTR.applySiteText(doc, config);
    resolveConfig(config);
    doc.querySelectorAll('[data-year]').forEach(function (node) {
      node.textContent = String(new Date().getFullYear());
    });

    const page = currentPage();
    if (page === 'index') renderHome(config);
    if (page === 'join') renderJoin(config);
    if (page === 'voices') renderVoices(config);
    if (page === 'initiatives') renderInitiatives(config);
    setupBackToTop();
    setupReveal();
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})(window);
