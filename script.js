/* All content and links work without JavaScript. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const arabic = document.documentElement.lang === 'ar';
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#nav-links');
  const closeMenu = (restoreFocus = false) => {
    menu?.setAttribute('aria-expanded', 'false');
    nav?.classList.remove('is-open');
    if (restoreFocus) menu?.focus();
  };
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  });
  nav?.addEventListener('click', event => {
    if (event.target.closest('a')) closeMenu();
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('is-open')) closeMenu(true);
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.site-header')) closeMenu();
  });
  matchMedia('(min-width: 801px)').addEventListener('change', () => closeMenu());
  const filters = document.querySelector('.project-filters');
  if (filters) {
    filters.hidden = false;
    filters.addEventListener('click', event => {
      const button = event.target.closest('button[data-filter]');
      if (!button) return;
      filters.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      let count = 0;
      document.querySelectorAll('.project-card').forEach(card => {
        card.hidden = button.dataset.filter !== 'all' && card.dataset.category !== button.dataset.filter;
        if (!card.hidden) count++;
      });
      document.querySelector('#filter-status').textContent = arabic ? `عدد المشاريع المعروضة: ${count}` : `${count} projects shown`;
    });
  }
  let toastTimer;
  const notify = message => {
    const toast = document.querySelector('.toast');
    if (!toast) return;
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add('is-visible');
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 4000);
  };
  document.querySelector('.copy-email')?.addEventListener('click', async event => {
    try {
      await navigator.clipboard.writeText(event.currentTarget.dataset.email);
      notify(arabic ? 'تم نسخ البريد الإلكتروني' : 'Email address copied.');
    } catch {
      notify(arabic ? 'تعذر النسخ. يمكنك تحديد البريد ونسخه يدويًا.' : 'Copy unavailable. Select the email address to copy it manually.');
    }
  });
})();
