/**
 * Install selector - edition/framework/language dropdowns on the installation page.
 * Framework and language share the codetabs preferences, so the choice follows the reader across the docs.
 */
(function () {
  'use strict';

  const STORAGE_KEY_PREFIX = 'jobrunr-codetabs-';
  // select name -> codetabs storage key and accepted URL params
  const PICKERS = {
    edition: { key: 'edition', params: ['edition'] },
    framework: { key: 'framework', params: ['framework', 'stack'] },
    language: { key: 'language', params: ['language'] }
  };

  function save(key, value) {
    try { localStorage.setItem(STORAGE_KEY_PREFIX + key, value); } catch (e) { /* storage unavailable */ }
  }

  function load(key) {
    try { return localStorage.getItem(STORAGE_KEY_PREFIX + key); } catch (e) { return null; }
  }

  function init() {
    const root = document.querySelector('.install-selector');
    if (!root) return;

    const select = (name, value) => {
      const el = root.querySelector(`select[name="${name}"]`);
      if (el && value && [...el.options].some(o => o.value === value)) el.value = value;
    };

    const params = new URLSearchParams(window.location.search);
    Object.entries(PICKERS).forEach(([name, { key, params: names }]) => {
      const fromUrl = names.map(n => params.get(n)).find(Boolean);
      select(name, fromUrl || load(key));
    });

    root.addEventListener('change', ({ target }) => {
      const key = PICKERS[target.name]?.key;
      if (!key) return;
      const tab = document.querySelector(`.codetabs[data-category="${key}"] > [role="tablist"] > [role="tab"][data-type="${target.value}"]`);
      if (tab) tab.click();
      else save(key, target.value);
    });

    document.addEventListener('click', ({ target }) => {
      const tab = target.closest('.codetabs[data-category="framework"] > [role="tablist"] > [role="tab"]');
      if (tab) select('framework', tab.dataset.type);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
