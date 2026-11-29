/* Search, category filtering and sorting for the Opportunities and Resources hubs */
(function (global) {
  'use strict';

  const UTR = global.UTR || {};
  const doc = document;

  function params() {
    return new URLSearchParams(global.location.search);
  }

  function writeParams(values) {
    const next = new URLSearchParams();
    Object.keys(values).forEach(function (key) {
      const value = values[key];
      if (value && value !== 'all') next.set(key, value);
    });
    const query = next.toString();
    const url = global.location.pathname + (query ? '?' + query : '') + global.location.hash;
    if (global.history && global.history.replaceState) global.history.replaceState(null, '', url);
  }

  function buildChips(host, categories, activeId, allLabel, onSelect) {
    if (!host) return;
    UTR.clear(host);
    const all = UTR.el('button', {
      class: 'chip',
      type: 'button',
      'aria-pressed': activeId ? 'false' : 'true',
      onclick: function () { onSelect(''); }
    }, [allLabel]);
    host.appendChild(all);
    categories.forEach(function (category) {
      host.appendChild(UTR.el('button', {
        class: 'chip',
        type: 'button',
        'aria-pressed': activeId === category.id ? 'true' : 'false',
        onclick: function () { onSelect(category.id); }
      }, [category.label]));
    });
  }

  function setPressed(host, activeId) {
    if (!host) return;
    const chips = host.querySelectorAll('.chip');
    chips[0].setAttribute('aria-pressed', activeId ? 'false' : 'true');
    for (let i = 1; i < chips.length; i += 1) {
      chips[i].setAttribute('aria-pressed', chips[i].dataset.category === activeId ? 'true' : 'false');
    }
  }

  function matchesSearch(item, query) {
    if (!query) return true;
    const fields = [item.title, item.organization, item.shortDescription, item.description,
      item.introduction, item.category, item.country, item.location, item.keywords];
    return fields.some(function (field) {
      if (Array.isArray(field)) return field.join(' ').toLowerCase().includes(query);
      return String(field || '').toLowerCase().includes(query);
    });
  }

  function renderCards(host, list, renderer, emptyOptions) {
    UTR.clear(host);
    if (!list.length) {
      UTR.renderEmpty(host, emptyOptions);
      return;
    }
    const grid = UTR.el('div', { class: 'card-grid' });
    list.forEach(function (item) { grid.appendChild(renderer(item)); });
    host.appendChild(grid);
    UTR.setupReveal && UTR.setupReveal();
  }

  function initOpportunities(config) {
    const host = doc.getElementById('opportunity-results');
    const chipHost = doc.getElementById('opportunity-chips');
    const search = doc.getElementById('opportunity-search');
    const sort = doc.getElementById('opportunity-sort');
    const reset = doc.getElementById('opportunity-reset');
    const count = doc.getElementById('opportunity-count');
    if (!host || !search || !sort) return;

    const copy = (config.pages && config.pages.opportunities) || {};
    const categories = ((config.home && config.home.categories && config.home.categories.items) || []).map(function (item) {
      return { id: item.id, label: item.label };
    });
    const labels = {};
    categories.forEach(function (category) { labels[category.id] = category.label; });
    const queryParams = params();
    let activeCategory = queryParams.get('category') || '';
    let query = queryParams.get('q') || '';
    let order = queryParams.get('sort') || 'recent';
    if (order !== 'recent' && order !== 'deadline') order = 'recent';
    let all = [];

    search.value = query;
    sort.value = order;

    function selectCategory(id) {
      activeCategory = id;
      setPressed(chipHost, activeCategory);
      update();
    }

    buildChips(chipHost, categories, activeCategory, copy.allLabel || 'All categories', selectCategory);
    chipHost.querySelectorAll('.chip').forEach(function (chip, index) {
      chip.dataset.category = index === 0 ? '' : categories[index - 1].id;
    });
    setPressed(chipHost, activeCategory);

    function update() {
      query = search.value.trim().toLowerCase();
      order = sort.value;
      writeParams({ category: activeCategory, q: search.value.trim(), sort: order === 'recent' ? '' : order });
      const filtered = all.filter(function (item) {
        const category = item.category || '';
        return (!activeCategory || category === activeCategory) && matchesSearch(item, query);
      });
      filtered.sort(function (a, b) {
        if (order === 'deadline') {
          const da = a.applicationDeadline || a.deadline || '9999-12-31';
          const db = b.applicationDeadline || b.deadline || '9999-12-31';
          return String(da).localeCompare(String(db));
        }
        const aa = a.dateAdded || a.publicationDate || a.lastUpdated || '';
        const bb = b.dateAdded || b.publicationDate || b.lastUpdated || '';
        return String(bb).localeCompare(String(aa));
      });
      if (count) {
        count.textContent = filtered.length + ' ' + (copy.countLabel || 'opportunities found');
        count.setAttribute('aria-live', 'polite');
      }
      renderCards(host, filtered, function (item) { return UTR.opportunityCard(item, labels); }, {
        icon: 'graduation-cap',
        title: all.length ? (copy.filteredEmptyTitle || 'No matching opportunities') : (copy.emptyTitle || 'No opportunities published yet'),
        text: all.length ? (copy.filteredEmptyText || 'Try a different filter.') : (copy.emptyText || '')
      });
    }

    search.addEventListener('input', update);
    sort.addEventListener('change', update);
    if (reset) reset.addEventListener('click', function () {
      activeCategory = '';
      search.value = '';
      sort.value = 'recent';
      setPressed(chipHost, '');
      update();
    });

    UTR.fetchJson('data/opportunities.json').then(function (data) {
      all = UTR.published(data);
      update();
    });
  }

  function initResources(config) {
    const host = doc.getElementById('resource-results');
    const chipHost = doc.getElementById('resource-chips');
    const search = doc.getElementById('resource-search');
    const count = doc.getElementById('resource-count');
    if (!host || !search) return;

    const copy = (config.pages && config.pages.resources) || {};
    const categories = copy.categories || [];
    const labels = {};
    categories.forEach(function (category) { labels[category.id] = category.label; });
    const queryParams = params();
    let activeCategory = queryParams.get('category') || '';
    let all = [];
    search.value = queryParams.get('q') || '';

    function selectCategory(id) {
      activeCategory = id;
      setPressed(chipHost, activeCategory);
      update();
    }

    buildChips(chipHost, categories, activeCategory, copy.allLabel || 'All resources', selectCategory);
    chipHost.querySelectorAll('.chip').forEach(function (chip, index) {
      chip.dataset.category = index === 0 ? '' : categories[index - 1].id;
    });
    setPressed(chipHost, activeCategory);

    function update() {
      const query = search.value.trim().toLowerCase();
      writeParams({ category: activeCategory, q: search.value.trim() });
      const filtered = all.filter(function (item) {
        return (!activeCategory || item.category === activeCategory) && matchesSearch(item, query);
      });
      if (count) {
        count.textContent = filtered.length + ' ' + (copy.countLabel || 'resources found');
        count.setAttribute('aria-live', 'polite');
      }
      renderCards(host, filtered, function (item) { return UTR.articleCard(item, labels); }, {
        icon: 'book',
        title: all.length ? (copy.filteredEmptyTitle || 'No matching resources') : (copy.emptyTitle || 'Resources are being prepared'),
        text: all.length ? (copy.filteredEmptyText || 'Try a different filter.') : (copy.emptyText || '')
      });
    }

    search.addEventListener('input', update);
    const reset = doc.getElementById('resource-reset');
    if (reset) reset.addEventListener('click', function () {
      activeCategory = '';
      search.value = '';
      setPressed(chipHost, '');
      update();
    });

    UTR.fetchJson('data/articles.json').then(function (data) {
      all = UTR.published(data);
      update();
    });
  }

  UTR.whenConfig(function (config) {
    if (doc.getElementById('opportunity-results')) initOpportunities(config);
    if (doc.getElementById('resource-results')) initResources(config);
  });
})(window);
