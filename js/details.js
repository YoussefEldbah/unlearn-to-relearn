/* Reusable detail pages, graceful data handling and accessible gallery lightbox */
(function (global) {
  'use strict';

  const UTR = global.UTR || {};
  const doc = document;

  function requestedId() {
    const raw = new URLSearchParams(global.location.search).get('id');
    if (!raw) return '';
    try { return decodeURIComponent(raw); } catch (error) { return raw; }
  }

  function findItem(data, id) {
    if (!id) return null;
    return UTR.published(data).find(function (item) {
      return String(item.id) === id || String(item.slug) === id;
    }) || null;
  }

  function breadcrumb(label, href) {
    return UTR.el('nav', { class: 'breadcrumb', 'aria-label': 'Breadcrumb' }, [
      UTR.el('a', { href: 'index.html' }, ['Home']),
      doc.createTextNode('/'),
      UTR.el('a', { href: href }, [label])
    ]);
  }

  function unavailable(title, text, href, backLabel) {
    const host = doc.getElementById('detail-root');
    if (!host) return;
    UTR.clear(host);
    host.appendChild(UTR.el('div', { class: 'notice notice--mint' }, [
      UTR.el('h1', { text: title }),
      UTR.el('p', { text: text }),
      UTR.el('a', { class: 'btn btn--primary', href: href }, [backLabel || 'Back to overview', UTR.icon('arrow-right')])
    ]));
  }

  function paragraphs(value) {
    if (Array.isArray(value)) return value.filter(Boolean).map(function (text) { return UTR.el('p', { text: String(text) }); });
    if (typeof value === 'string' && value.trim()) return [UTR.el('p', { text: value })];
    return [];
  }

  function factList(pairs) {
    const wrap = UTR.el('dl', { class: 'detail-list' });
    pairs.forEach(function (pair) {
      if (!pair.value) return;
      wrap.appendChild(UTR.el('div', {}, [
        UTR.el('dt', { text: pair.label }),
        UTR.el('dd', { text: String(pair.value) })
      ]));
    });
    return wrap;
  }

  function section(title, content) {
    if (!content || (Array.isArray(content) && !content.length)) return null;
    const wrapper = UTR.el('section', { class: 'detail-section' }, [UTR.el('h2', { text: title })]);
    UTR.append(wrapper, Array.isArray(content) ? content : [content]);
    return wrapper;
  }

  function externalLink(href, label) {
    return UTR.el('a', {
      class: 'btn btn--accent btn--block',
      href: href,
      target: '_blank',
      rel: 'noopener noreferrer'
    }, [label, UTR.icon('external-link')]);
  }

  function setupLightbox() {
    const image = UTR.el('img', { src: '', alt: '' });
    const caption = UTR.el('figcaption');
    const close = UTR.el('button', {
      class: 'lightbox__close',
      type: 'button',
      'aria-label': 'Close image viewer'
    }, [UTR.icon('x')]);
    const figure = UTR.el('figure', { class: 'lightbox__inner' }, [image, caption, close]);
    const dialog = UTR.el('dialog', { class: 'lightbox', 'aria-label': 'Image viewer' }, [figure]);
    doc.body.appendChild(dialog);
    close.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('click', function (event) { if (event.target === dialog) dialog.close(); });
    UTR.openLightbox = function (src, alt, text) {
      image.setAttribute('src', src || '');
      image.setAttribute('alt', alt || '');
      caption.textContent = text || alt || '';
      if (typeof dialog.showModal === 'function') dialog.showModal();
      else dialog.setAttribute('open', '');
    };
  }

  function gallery(images) {
    const wrapper = UTR.el('div', { class: 'gallery-grid' });
    (images || []).forEach(function (entry) {
      if (!entry || !entry.src) return;
      wrapper.appendChild(UTR.el('button', {
        class: 'gallery-item',
        type: 'button',
        'aria-label': 'Open image: ' + (entry.alt || 'gallery image'),
        onclick: function () { UTR.openLightbox(entry.src, entry.alt || '', entry.caption || ''); }
      }, [
        UTR.el('img', { src: entry.src, alt: entry.alt || '', loading: 'lazy', decoding: 'async' })
      ]));
    });
    return wrapper;
  }

  function renderOpportunity(config, id) {
    return UTR.fetchJson('data/opportunities.json').then(function (data) {
      const item = findItem(data, id);
      const copy = (config.pages && config.pages.opportunities) || {};
      if (!item) {
        unavailable(copy.missingTitle || 'Opportunity not available',
          'This opportunity is not published. It may have been removed or the link may be incorrect.',
          'opportunities.html', 'Browse opportunities');
        return;
      }
      const labels = {};
      ((config.home && config.home.categories && config.home.categories.items) || []).forEach(function (c) { labels[c.id] = c.label; });
      const category = labels[item.category] || item.category || 'Opportunity';
      const deadline = item.applicationDeadline || item.deadline || '';
      const expired = UTR.isPast(deadline);
      const host = doc.getElementById('detail-root');
      UTR.clear(host);

      const main = UTR.el('div', { class: 'detail-main' }, [
        breadcrumb('Opportunities', 'opportunities.html'),
        UTR.el('span', { class: 'badge' + (expired ? ' badge--muted' : ''), text: category }),
        UTR.el('h1', { text: item.title || 'Untitled opportunity' }),
        item.organization ? UTR.el('p', { class: 'meta-line', text: 'Offered by ' + item.organization }) : null
      ]);
      if (expired) {
        main.appendChild(UTR.el('div', { class: 'notice notice--mint' }, [
          UTR.el('h2', { text: 'Application deadline passed' }),
          UTR.el('p', { text: 'The application deadline shown on this page has passed. Details remain available for reference.' })
        ]));
      }
      UTR.append(main, paragraphs(item.description || item.shortDescription));
      const eligibility = section('Eligibility requirements', paragraphs(item.eligibilityRequirements || item.eligibility));
      const benefits = section('Benefits', paragraphs(item.benefits));
      const instructions = section('Application instructions', paragraphs(item.applicationInstructions));
      const sourceNote = section('Source', item.sourceUrl ? UTR.el('p', {}, [
        'Information is published from the source linked in the sidebar. '
      ]) : null);
      [eligibility, benefits, instructions, sourceNote].forEach(function (block) { if (block) main.appendChild(block); });

      const aside = UTR.el('aside', { class: 'detail-aside', 'aria-label': 'Opportunity details' }, [
        UTR.el('div', { class: 'detail-card' }, [
          UTR.el('h2', { text: 'At a glance' }),
          factList([
            { label: 'Organization', value: item.organization },
            { label: 'Location', value: [item.country, item.location].filter(Boolean).join(', ') },
            { label: 'Deadline', value: deadline ? UTR.formatDate(deadline) + (expired ? ' (passed)' : '') : '' },
            { label: 'Last updated', value: item.lastUpdated ? UTR.formatDate(item.lastUpdated) : '' }
          ])
        ])
      ]);
      const links = UTR.el('div', { class: 'detail-card' }, [UTR.el('h2', { text: 'Links' })]);
      if (item.officialApplicationUrl) links.appendChild(externalLink(item.officialApplicationUrl, 'Apply on official site'));
      if (item.sourceUrl) links.appendChild(UTR.el('a', {
        class: 'text-link', href: item.sourceUrl, target: '_blank', rel: 'noopener noreferrer',
        style: 'margin-top:1rem'
      }, ['View source', UTR.icon('external-link')]));
      aside.appendChild(links);

      host.appendChild(UTR.el('div', { class: 'detail-layout' }, [main, aside]));
    });
  }

  function renderStory(config, id) {
    return UTR.fetchJson('data/stories.json').then(function (data) {
      const item = findItem(data, id);
      const copy = (config.pages && config.pages.voices) || {};
      if (!item) {
        unavailable(copy.missingTitle || 'Story not available', copy.missingText || 'This story is not published.',
          'voices.html', 'Back to Voices Without Borders');
        return;
      }
      const host = doc.getElementById('detail-root');
      UTR.clear(host);
      const main = UTR.el('div', { class: 'detail-main' }, [
        breadcrumb('Voices Without Borders', 'voices.html'),
        UTR.el('span', { class: 'badge', text: item.country || 'Voices Without Borders' }),
        UTR.el('h1', { text: item.storyTitle || item.title || 'Untitled story' }),
        UTR.el('p', { class: 'meta-line', text: [item.participantName, item.publicationDate ? UTR.formatDate(item.publicationDate) : ''].filter(Boolean).join(' · ') }),
        item.shortIntroduction ? UTR.el('p', { class: 'lead', text: item.shortIntroduction }) : null
      ]);
      UTR.append(main, paragraphs(item.fullStory || item.story));
      if (item.relatedImages && item.relatedImages.length) {
        main.appendChild(section('Images', gallery(item.relatedImages)));
      }
      const aside = UTR.el('aside', { class: 'detail-aside' }, [
        UTR.el('div', { class: 'detail-card' }, [
          UTR.el('h2', { text: 'Story details' }),
          factList([
            { label: 'Participant', value: item.participantName },
            { label: 'Country', value: item.country },
            { label: 'Published', value: item.publicationDate ? UTR.formatDate(item.publicationDate) : '' }
          ])
        ])
      ]);
      host.appendChild(UTR.el('div', { class: 'detail-layout' }, [main, aside]));
    });
  }

  function renderInitiative(config, id) {
    return Promise.all([
      UTR.fetchJson('data/initiatives.json'),
      UTR.fetchJson('data/workshops.json')
    ]).then(function (results) {
      const item = findItem(results[0], id);
      const copy = (config.pages && config.pages.initiatives) || {};
      if (!item) {
        unavailable(copy.missingTitle || 'Initiative not available', copy.missingText || 'This initiative is not published.',
          'initiatives.html', 'Back to initiatives');
        return;
      }
      const host = doc.getElementById('detail-root');
      UTR.clear(host);
      const main = UTR.el('div', { class: 'detail-main' }, [
        breadcrumb('Our Initiatives', 'initiatives.html'),
        UTR.el('span', { class: 'badge', text: item.date ? UTR.formatDate(item.date) : 'Initiative' }),
        UTR.el('h1', { text: item.title || 'Untitled initiative' }),
        item.shortDescription ? UTR.el('p', { class: 'lead', text: item.shortDescription }) : null
      ]);
      UTR.append(main, paragraphs(item.fullDescription));

      const workshop = UTR.published(results[1])[0];
      if (item.id === 'global-workshops' && workshop && workshop.topics) {
        const topics = UTR.el('ul');
        workshop.topics.forEach(function (topic) { topics.appendChild(UTR.el('li', { text: topic })); });
        main.appendChild(section('Workshop topics', topics));
        if (workshop.featuredPerson) {
          main.appendChild(section('Featured', UTR.el('p', {}, [
            workshop.featuredPerson + (workshop.featuredPersonRole ? ' — ' + workshop.featuredPersonRole : '') + '.'
          ])));
        }
      }
      if (item.objectives && item.objectives.length) {
        const list = UTR.el('ul');
        item.objectives.forEach(function (objective) { list.appendChild(UTR.el('li', { text: objective })); });
        main.appendChild(section('Objectives', list));
      }
      if (item.gallery && item.gallery.length) main.appendChild(section('Gallery', gallery(item.gallery)));
      if (item.sourceNote) main.appendChild(section('Source note', UTR.el('p', { text: item.sourceNote })));

      const aside = UTR.el('aside', { class: 'detail-aside' });
      if (item.coverImage) {
        aside.appendChild(UTR.el('div', { class: 'poster-frame' }, [
          UTR.el('img', { src: item.coverImage, alt: item.coverImageAlt || '', loading: 'lazy', decoding: 'async' })
        ]));
      }
      aside.appendChild(UTR.el('div', { class: 'detail-card' }, [
        UTR.el('h2', { text: 'Overview' }),
        factList([
          { label: 'Status', value: item.status ? 'Published' : '' },
          { label: 'Date', value: item.date ? UTR.formatDate(item.date) : '' },
          { label: 'Last updated', value: item.lastUpdated ? UTR.formatDate(item.lastUpdated) : '' }
        ])
      ]));
      host.appendChild(UTR.el('div', { class: 'detail-layout' }, [main, aside]));
    });
  }

  function renderArticle(config, id) {
    return UTR.fetchJson('data/articles.json').then(function (data) {
      const item = findItem(data, id);
      const copy = (config.pages && config.pages.resources) || {};
      if (!item) {
        unavailable(copy.missingTitle || 'Article not available', copy.missingText || 'This article is not published.',
          'resources.html', 'Back to resources');
        return;
      }
      const host = doc.getElementById('detail-root');
      UTR.clear(host);
      const main = UTR.el('div', { class: 'detail-main' }, [
        breadcrumb('Resources', 'resources.html'),
        UTR.el('span', { class: 'badge', text: item.category || 'Resource' }),
        UTR.el('h1', { text: item.title || 'Untitled article' }),
        UTR.el('p', { class: 'meta-line', text: [item.author, item.publicationDate ? UTR.formatDate(item.publicationDate) : '', item.readingTime ? item.readingTime + ' min read' : ''].filter(Boolean).join(' · ') }),
        item.introduction ? UTR.el('p', { class: 'lead', text: item.introduction }) : null
      ]);
      if (item.coverImage) {
        main.appendChild(UTR.el('figure', {}, [
          UTR.el('img', { src: item.coverImage, alt: item.coverImageAlt || '', loading: 'lazy', decoding: 'async' })
        ]));
      }
      const content = UTR.el('div', { class: 'prose' });
      (item.content || []).forEach(function (block) {
        if (typeof block === 'string') { content.appendChild(UTR.el('p', { text: block })); return; }
        if (!block || !block.text) return;
        if (block.type === 'heading') content.appendChild(UTR.el('h2', { text: block.text }));
        else if (block.type === 'list' && Array.isArray(block.items)) {
          const list = UTR.el('ul');
          block.items.forEach(function (entry) { list.appendChild(UTR.el('li', { text: entry })); });
          content.appendChild(list);
        } else content.appendChild(UTR.el('p', { text: block.text }));
      });
      main.appendChild(content);
      if (item.relatedResources && item.relatedResources.length) {
        const list = UTR.el('ul');
        item.relatedResources.forEach(function (entry) {
          list.appendChild(UTR.el('li', {}, [UTR.el('a', { href: 'article-details.html?id=' + encodeURIComponent(entry.slug || entry.id) }, [entry.title || 'Related resource'])]));
        });
        main.appendChild(section('Related resources', list));
      }
      const aside = UTR.el('aside', { class: 'detail-aside' }, [
        UTR.el('div', { class: 'detail-card' }, [
          UTR.el('h2', { text: 'Article details' }),
          factList([
            { label: 'Author', value: item.author },
            { label: 'Category', value: item.category },
            { label: 'Published', value: item.publicationDate ? UTR.formatDate(item.publicationDate) : '' },
            { label: 'Reading time', value: item.readingTime ? item.readingTime + ' min' : '' }
          ])
        ])
      ]);
      host.appendChild(UTR.el('div', { class: 'detail-layout' }, [main, aside]));
    });
  }

  UTR.whenConfig(function (config) {
    setupLightbox();
    const id = requestedId();
    const page = (global.location.pathname.split('/').pop() || '').replace(/\.[^.]+$/, '');
    if (page === 'opportunity-details') renderOpportunity(config, id);
    else if (page === 'story-details') renderStory(config, id);
    else if (page === 'initiative-details') renderInitiative(config, id);
    else if (page === 'article-details') renderArticle(config, id);
  });
})(window);
