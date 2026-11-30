/* Shared content utilities and safe DOM renderers */
(function (global) {
  'use strict';

  const UTR = (global.UTR = global.UTR || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  function el(tag, attrs, children) {
    const node = document.createElement(tag);
    Object.entries(attrs || {}).forEach(function (entry) {
      const key = entry[0];
      const value = entry[1];
      if (value === null || value === undefined || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.indexOf('on') === 0 && typeof value === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), value);
      } else node.setAttribute(key, value === true ? '' : String(value));
    });
    append(node, children);
    return node;
  }

  function append(node, children) {
    if (children === null || children === undefined) return;
    const list = Array.isArray(children) ? children : [children];
    list.forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(child instanceof Node ? child : document.createTextNode(String(child)));
    });
  }

  function icon(name, className) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('class', className || 'icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const use = document.createElementNS(SVG_NS, 'use');
    use.setAttribute('href', 'assets/icons/sprite.svg#' + name);
    svg.appendChild(use);
    return svg;
  }

  function clear(node) {
    while (node && node.firstChild) node.removeChild(node.firstChild);
  }

  async function fetchJson(path) {
    try {
      const response = await fetch(path, { headers: { Accept: 'application/json' } });
      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      return null;
    }
  }

  function itemsOf(data) {
    if (Array.isArray(data)) return data;
    if (data && Array.isArray(data.items)) return data.items;
    return [];
  }

  function published(data) {
    return itemsOf(data).filter(function (item) {
      return item && typeof item === 'object' && (item.status === undefined || item.status === 'published');
    });
  }

  function pathValue(obj, path) {
    return String(path).split('.').reduce(function (value, key) {
      return value && typeof value === 'object' ? value[key] : undefined;
    }, obj);
  }

  function applySiteText(root, config) {
    if (!root || !config) return;
    root.querySelectorAll('[data-text]').forEach(function (node) {
      const value = pathValue(config, node.getAttribute('data-text'));
      if (typeof value === 'string') node.textContent = value;
    });
    root.querySelectorAll('[data-link]').forEach(function (node) {
      const value = pathValue(config, node.getAttribute('data-link'));
      if (typeof value === 'string' && value.trim()) node.setAttribute('href', value);
    });
    root.querySelectorAll('[data-image-src]').forEach(function (node) {
      const value = pathValue(config, node.getAttribute('data-image-src'));
      if (typeof value === 'string' && value.trim()) node.setAttribute('src', value);
    });
    root.querySelectorAll('[data-image-alt]').forEach(function (node) {
      const value = pathValue(config, node.getAttribute('data-image-alt'));
      if (typeof value === 'string') node.setAttribute('alt', value);
    });
    root.querySelectorAll('[data-placeholder]').forEach(function (node) {
      const value = pathValue(config, node.getAttribute('data-placeholder'));
      if (typeof value === 'string') node.setAttribute('placeholder', value);
    });
  }

  function formatDate(value) {
    if (!value || typeof value !== 'string') return '';
    const date = new Date(value.length === 10 ? value + 'T00:00:00' : value);
    if (Number.isNaN(date.getTime())) return String(value);
    try {
      return new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric' }).format(date);
    } catch (error) {
      return String(value);
    }
  }

  function isPast(value) {
    if (!value || typeof value !== 'string') return false;
    const date = new Date(value.length === 10 ? value + 'T23:59:59' : value);
    return !Number.isNaN(date.getTime()) && date.getTime() < Date.now();
  }

  function slugOf(item) {
    return encodeURIComponent(String(item.slug || item.id || ''));
  }

  function emptyState(options) {
    const opts = options || {};
    const wrapper = el('div', { class: 'empty-state' + (opts.compact ? ' empty-state--compact' : '') });
    wrapper.appendChild(el('span', { class: 'empty-state__icon' }, [icon(opts.icon || 'sparkles')]));
    wrapper.appendChild(el('h3', { text: opts.title || 'Nothing to show yet' }));
    if (opts.text) wrapper.appendChild(el('p', { text: opts.text }));
    if (opts.href && opts.actionLabel) {
      wrapper.appendChild(el('a', {
        class: 'btn btn--outline btn--small',
        href: opts.href
      }, [opts.actionLabel, icon('arrow-right')]));
    }
    return wrapper;
  }

  function renderEmpty(container, options) {
    if (!container) return;
    clear(container);
    container.appendChild(emptyState(options));
  }

  function categoryCards(container, categories) {
    if (!container || !Array.isArray(categories)) return;
    clear(container);
    categories.forEach(function (category) {
      const href = 'opportunities.html?category=' + encodeURIComponent(category.id);
      const card = el('a', { class: 'category-card', href: href }, [
        el('span', { class: 'category-card__icon' }, [icon(category.icon || 'compass')]),
        el('h3', { class: 'category-card__title', text: category.label }),
        el('span', { class: 'category-card__meta' }, [
          document.createTextNode('Explore'),
          icon('arrow-right')
        ])
      ]);
      container.appendChild(card);
    });
  }

  function stepCards(container, steps) {
    if (!container || !Array.isArray(steps)) return;
    clear(container);
    steps.forEach(function (step) {
      container.appendChild(el('article', { class: 'step reveal' }, [
        el('span', { class: 'step__number', text: step.number || '' }),
        el('span', { class: 'step__icon' }, [icon(step.icon || 'sparkles')]),
        el('h3', { text: step.title || '' }),
        el('p', { text: step.text || '' })
      ]));
    });
  }

  function editorialList(container, entries) {
    if (!container || !Array.isArray(entries)) return;
    clear(container);
    entries.forEach(function (entry) {
      container.appendChild(el('li', {}, [
        icon('check'),
        el('div', {}, [
          el('strong', { text: entry.title || '' }),
          document.createTextNode(entry.text || '')
        ])
      ]));
    });
  }

  function metaLine(pairs) {
    const line = el('p', { class: 'card__meta' });
    pairs.forEach(function (pair) {
      if (!pair.value) return;
      line.appendChild(el('span', {}, [icon(pair.icon || 'map-pin'), document.createTextNode(String(pair.value))]));
    });
    return line;
  }

  function opportunityCard(item, labels) {
    const category = (labels && labels[item.category]) || item.categoryLabel || item.category || 'Opportunity';
    const deadline = item.applicationDeadline || item.deadline || '';
    const past = isPast(deadline);
    const card = el('article', { class: 'card reveal' });

    const media = el('div', { class: 'opp-card__media' }, [
      item.coverImage
        ? el('img', {
            class: 'card__image',
            src: item.coverImage,
            alt: item.coverImageAlt || item.title || '',
            loading: 'lazy',
            decoding: 'async'
          })
        : el('div', { class: 'opp-card__icon-banner', 'aria-hidden': 'true' }, [
            icon(item.category === 'volunteering' ? 'heart' : item.category === 'internships' ? 'briefcase' : 'graduation-cap')
          ]),
      el('span', { class: 'badge opp-card__badge' + (past ? ' badge--muted' : ''), text: category })
    ]);
    card.appendChild(media);

    const specs = [
      { label: 'Organizer', value: item.organization },
      { label: 'Eligible age', value: item.ageRange },
      { label: 'Eligibility', value: item.country },
      { label: 'Format', value: item.format },
      { label: 'Funding', value: item.funding },
      { label: 'Deadline', value: deadline ? (past ? 'Passed: ' : '') + formatDate(deadline) : '' }
    ].filter(function (row) { return Boolean(row.value); });

    const specList = specs.length ? el('ul', { class: 'opp-spec-list' }, specs.map(function (row) {
      return el('li', {}, [
        el('strong', { text: row.label + ':' }),
        el('span', { text: row.value })
      ]);
    })) : null;

    const actions = el('div', { class: 'opp-card__actions' }, [
      item.officialUrl ? el('a', {
        class: 'text-link',
        href: item.officialUrl,
        target: '_blank',
        rel: 'noopener noreferrer'
      }, ['Official Website', icon('external-link')]) : el('span'),
      el('a', {
        class: 'btn btn--outline btn--small',
        href: 'opportunity-details.html?id=' + slugOf(item)
      }, ['View Details', icon('arrow-right')])
    ]);

    const body = el('div', { class: 'card__body' }, [
      el('h3', { class: 'card__title', text: item.title || 'Untitled opportunity' }),
      item.organization || item.funding ? el('p', {
        class: 'opp-card__sub',
        text: [item.organization, item.funding].filter(Boolean).join(' · ')
      }) : null,
      item.shortDescription || item.description ? el('p', { class: 'card__text', text: item.shortDescription || item.description }) : null,
      specList,
      item.lastUpdated ? el('p', { class: 'opp-card__verified', text: 'Last verified: ' + formatDate(item.lastUpdated) }) : null,
      actions
    ]);
    card.appendChild(body);
    return card;
  }

  function storyCard(item) {
    const card = el('article', { class: 'card reveal' });
    if (item.coverImage) {
      card.appendChild(el('img', {
        class: 'card__image',
        src: item.coverImage,
        alt: item.coverImageAlt || '',
        loading: 'lazy',
        decoding: 'async'
      }));
    }
    card.appendChild(el('div', { class: 'card__body' }, [
      el('span', { class: 'badge', text: item.country || 'Voices Without Borders' }),
      el('h3', { class: 'card__title', text: item.storyTitle || item.title || 'Untitled story' }),
      item.shortIntroduction ? el('p', { class: 'card__text', text: item.shortIntroduction }) : null,
      metaLine([
        { icon: 'calendar', value: item.publicationDate ? formatDate(item.publicationDate) : '' },
        { icon: 'users', value: item.participantName || '' }
      ]),
      el('div', { class: 'card__footer' }, [
        el('a', { class: 'btn btn--outline btn--small', href: 'story-details.html?id=' + slugOf(item) }, ['Read Story', icon('arrow-right')])
      ])
    ]));
    return card;
  }

  function articleCard(item, labels) {
    const card = el('article', { class: 'card reveal' });
    if (item.coverImage) {
      card.appendChild(el('img', {
        class: 'card__image',
        src: item.coverImage,
        alt: item.coverImageAlt || '',
        loading: 'lazy',
        decoding: 'async'
      }));
    }
    card.appendChild(el('div', { class: 'card__body' }, [
      el('span', { class: 'badge', text: (labels && labels[item.category]) || item.category || 'Resource' }),
      el('h3', { class: 'card__title', text: item.title || 'Untitled resource' }),
      item.shortDescription || item.introduction ? el('p', { class: 'card__text', text: item.shortDescription || item.introduction }) : null,
      metaLine([
        { icon: 'clock', value: item.readingTime ? item.readingTime + ' min read' : '' },
        { icon: 'calendar', value: item.publicationDate ? formatDate(item.publicationDate) : '' }
      ]),
      el('div', { class: 'card__footer' }, [
        el('a', { class: 'btn btn--outline btn--small', href: 'article-details.html?id=' + slugOf(item) }, ['Read Article', icon('arrow-right')])
      ])
    ]));
    return card;
  }

  function initiativeCard(item) {
    const card = el('article', { class: 'card reveal' });
    if (item.coverImage) {
      card.appendChild(el('img', {
        class: 'card__image card__image--contain',
        src: item.coverImage,
        alt: item.coverImageAlt || '',
        loading: 'lazy',
        decoding: 'async'
      }));
    }
    card.appendChild(el('div', { class: 'card__body' }, [
      el('span', { class: 'badge', text: item.date ? formatDate(item.date) : 'Initiative' }),
      el('h3', { class: 'card__title', text: item.title || 'Untitled initiative' }),
      el('p', { class: 'card__text', text: item.shortDescription || '' }),
      el('div', { class: 'card__footer' }, [
        el('a', { class: 'btn btn--outline btn--small', href: 'initiative-details.html?id=' + slugOf(item) }, ['View Initiative', icon('arrow-right')])
      ])
    ]));
    return card;
  }

  function eventCard(item) {
    return el('article', { class: 'card reveal' }, [
      el('div', { class: 'card__body' }, [
        el('span', { class: 'badge', text: item.format || 'Event' }),
        el('h3', { class: 'card__title', text: item.title || 'Untitled event' }),
        item.description ? el('p', { class: 'card__text', text: item.description }) : null,
        metaLine([
          { icon: 'calendar', value: item.date ? formatDate(item.date) : '' },
          { icon: 'map-pin', value: item.location || '' }
        ]),
        item.registrationUrl ? el('div', { class: 'card__footer' }, [
          el('a', { class: 'btn btn--outline btn--small', href: item.registrationUrl, target: '_blank', rel: 'noopener noreferrer' }, ['Register', icon('external-link')])
        ]) : null
      ])
    ]);
  }

  function faqList(container, faqs) {
    if (!container) return;
    clear(container);
    const list = itemsOf(faqs);
    if (!list.length) {
      container.appendChild(emptyState({ icon: 'file-text', title: 'No questions yet', text: 'Frequently asked questions will be added here when available.' }));
      return;
    }
    list.forEach(function (entry) {
      const details = el('details', { class: 'faq-item' }, [
        el('summary', {}, [
          document.createTextNode(entry.question || ''),
          icon('chevron-down')
        ]),
        el('div', { class: 'faq-item__answer' }, [el('p', { text: entry.answer || '' })])
      ]);
      container.appendChild(details);
    });
  }

  function renderCollection(container, data, renderer, emptyOptions) {
    if (!container) return;
    const list = published(data);
    clear(container);
    if (!list.length) {
      renderEmpty(container, emptyOptions);
      return;
    }
    const grid = el('div', { class: 'card-grid' });
    list.forEach(function (item) { grid.appendChild(renderer(item)); });
    container.appendChild(grid);
  }

  UTR.el = el;
  UTR.append = append;
  UTR.icon = icon;
  UTR.clear = clear;
  UTR.fetchJson = fetchJson;
  UTR.itemsOf = itemsOf;
  UTR.published = published;
  UTR.pathValue = pathValue;
  UTR.applySiteText = applySiteText;
  UTR.formatDate = formatDate;
  UTR.isPast = isPast;
  UTR.slugOf = slugOf;
  UTR.emptyState = emptyState;
  UTR.renderEmpty = renderEmpty;
  UTR.categoryCards = categoryCards;
  UTR.stepCards = stepCards;
  UTR.editorialList = editorialList;
  UTR.opportunityCard = opportunityCard;
  UTR.storyCard = storyCard;
  UTR.articleCard = articleCard;
  UTR.initiativeCard = initiativeCard;
  UTR.eventCard = eventCard;
  UTR.faqList = faqList;
  UTR.renderCollection = renderCollection;
})(window);
