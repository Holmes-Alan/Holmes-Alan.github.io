/* ============================================================
   Zhi-Song Liu — Interactive UI Helpers
   Zero-dependency vanilla JS
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNav();
  initCopyEmail();
  initPublications();
  initLightbox();
});

/* ── Mobile Navigation ── */
function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;

  toggle.addEventListener('click', () => {
    const isOpen = links.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
  });
}

/* ── Copy Email Button ── */
function initCopyEmail() {
  const btn = document.querySelector('.email-copy-btn');
  if (!btn) return;

  btn.addEventListener('click', async () => {
    const email = btn.getAttribute('data-email');
    if (!email) return;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    const orig = btn.textContent;
    btn.textContent = 'Copied ✓';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = orig;
      btn.classList.remove('copied');
    }, 1800);
  });
}

/* ── Publications Search & Filtering ── */
function initPublications() {
  const toolbar = document.querySelector('.pub-toolbar');
  if (!toolbar) return;

  const searchInput = document.getElementById('pub-search');
  const topicButtons = Array.from(document.querySelectorAll('[data-filter-topic]'));
  const typeButtons = Array.from(document.querySelectorAll('[data-filter-type]'));
  const entries = Array.from(document.querySelectorAll('.pub-entry'));
  const yearGroups = Array.from(document.querySelectorAll('.pub-year-group'));
  const countEl = document.getElementById('pub-count');
  const resetBtn = document.getElementById('pub-reset');
  const emptyEl = document.getElementById('pub-empty');

  let activeTopic = 'all';
  let activeType = 'all';
  let query = '';

  // Support deep links like publications.html?topic=atmospheric
  const params = new URLSearchParams(window.location.search);
  const urlTopic = params.get('topic');
  if (urlTopic && topicButtons.some((b) => b.dataset.filterTopic === urlTopic)) {
    activeTopic = urlTopic;
    topicButtons.forEach((b) => b.classList.toggle('active', b.dataset.filterTopic === activeTopic));
  }

  const applyFilters = () => {
    const q = query.trim().toLowerCase();
    let visibleTotal = 0;

    entries.forEach((entry) => {
      const topics = (entry.dataset.topics || '').split(/\s+/).filter(Boolean);
      const type = entry.dataset.type || '';
      const text = entry.textContent.toLowerCase();

      const matchTopic = activeTopic === 'all' || topics.includes(activeTopic);
      const matchType = activeType === 'all' || type === activeType;
      const matchQuery = !q || text.includes(q);

      const visible = matchTopic && matchType && matchQuery;
      entry.classList.toggle('hidden', !visible);
      if (visible) visibleTotal++;
    });

    yearGroups.forEach((group) => {
      const visibleInGroup = group.querySelectorAll('.pub-entry:not(.hidden)').length;
      group.classList.toggle('hidden', visibleInGroup === 0);
      const countBadge = group.querySelector('.pub-year-count');
      if (countBadge) {
        countBadge.textContent = `${visibleInGroup} ${visibleInGroup === 1 ? 'paper' : 'papers'}`;
      }
    });

    if (countEl) {
      countEl.textContent = `Showing ${visibleTotal} of ${entries.length} publications`;
    }

    const isFiltered = activeTopic !== 'all' || activeType !== 'all' || q.length > 0;
    if (resetBtn) resetBtn.classList.toggle('visible', isFiltered);
    if (emptyEl) emptyEl.classList.toggle('visible', visibleTotal === 0);
  };

  topicButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTopic = btn.dataset.filterTopic;
      topicButtons.forEach((b) => b.classList.toggle('active', b === btn));
      applyFilters();
    });
  });

  typeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeType = btn.dataset.filterType;
      typeButtons.forEach((b) => b.classList.toggle('active', b === btn));
      applyFilters();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      query = e.target.value;
      applyFilters();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      activeTopic = 'all';
      activeType = 'all';
      query = '';
      if (searchInput) searchInput.value = '';
      topicButtons.forEach((b) => b.classList.toggle('active', b.dataset.filterTopic === 'all'));
      typeButtons.forEach((b) => b.classList.toggle('active', b.dataset.filterType === 'all'));
      applyFilters();
    });
  }

  applyFilters();
}

/* ── Figure Lightbox ── */
function initLightbox() {
  const buttons = document.querySelectorAll('.pub-thumb-btn');
  if (!buttons.length) return;

  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Publication figure preview');
  lightbox.innerHTML = `
    <div class="lightbox-dialog">
      <img class="lightbox-img" src="" alt="">
      <div class="lightbox-footer">
        <div class="lightbox-caption"></div>
        <button type="button" class="lightbox-close" aria-label="Close preview">×</button>
      </div>
    </div>
  `;
  document.body.appendChild(lightbox);

  const imgEl = lightbox.querySelector('.lightbox-img');
  const captionEl = lightbox.querySelector('.lightbox-caption');
  const closeBtn = lightbox.querySelector('.lightbox-close');
  let lastTrigger = null;

  const close = () => {
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
    if (lastTrigger) lastTrigger.focus();
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const img = btn.querySelector('img');
      if (!img) return;
      lastTrigger = btn;
      imgEl.src = img.currentSrc || img.src;
      imgEl.alt = img.alt;
      captionEl.textContent = btn.dataset.caption || img.alt || '';
      lightbox.classList.add('open');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    });
  });

  closeBtn.addEventListener('click', close);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('open')) close();
  });
}
