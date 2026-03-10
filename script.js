// ─────────────────────────────────────────
//  NAVBAR SCROLL EFFECT
// ─────────────────────────────────────────
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 40);
});

// ─────────────────────────────────────────
//  MOBILE MENU
// ─────────────────────────────────────────
const hamburger = document.getElementById('hamburger');
const navLinks  = document.querySelector('.nav-links');

hamburger.addEventListener('click', () => {
  navLinks.classList.toggle('open');
  const isOpen = navLinks.classList.contains('open');
  hamburger.setAttribute('aria-expanded', isOpen);
  // Animate bars
  const bars = hamburger.querySelectorAll('span');
  if (isOpen) {
    bars[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
    bars[1].style.opacity   = '0';
    bars[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    bars[0].style.transform = '';
    bars[1].style.opacity   = '';
    bars[2].style.transform = '';
  }
});

// Close menu on link click
navLinks.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger.querySelectorAll('span').forEach(s => {
      s.style.transform = '';
      s.style.opacity   = '';
    });
  });
});

// ─────────────────────────────────────────
//  ACTIVE NAV LINK ON SCROLL
// ─────────────────────────────────────────
const sections = document.querySelectorAll('section[id]');
const navAnchors = document.querySelectorAll('.nav-links a');

const observer = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navAnchors.forEach(a => a.classList.remove('active'));
        const active = document.querySelector(`.nav-links a[href="#${entry.target.id}"]`);
        if (active) active.classList.add('active');
      }
    });
  },
  { rootMargin: '-40% 0px -55% 0px' }
);
sections.forEach(s => observer.observe(s));

// ─────────────────────────────────────────
//  SCROLL REVEAL
// ─────────────────────────────────────────
const revealEls = document.querySelectorAll(
  '.timeline-item, .project-card, .skill-group, .contact-card, .about-stats .stat, .info-card'
);
revealEls.forEach(el => el.classList.add('reveal'));

const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // stagger siblings inside same parent
        const siblings = Array.from(entry.target.parentElement.children);
        const idx = siblings.indexOf(entry.target);
        setTimeout(() => {
          entry.target.classList.add('visible');
        }, idx * 80);
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
revealEls.forEach(el => revealObserver.observe(el));

// ─────────────────────────────────────────
//  SMOOTH ANCHOR SCROLL (polyfill for older Safari)
// ─────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', e => {
    const id = anchor.getAttribute('href').slice(1);
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 68;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

// ─────────────────────────────────────────
//  ACTIVE NAV STYLE (CSS supplement)
// ─────────────────────────────────────────
const style = document.createElement('style');
style.textContent = `.nav-links a.active { color: var(--accent-2) !important; }
.nav-links a.active::after { width: 100% !important; }`;
document.head.appendChild(style);

// ─────────────────────────────────────────
//  BACK TO TOP
// ─────────────────────────────────────────
const backToTopBtn = document.getElementById('backToTop');
window.addEventListener('scroll', () => {
  backToTopBtn.classList.toggle('visible', window.scrollY > 400);
});
backToTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// ─────────────────────────────────────────
//  COPY EMAIL TO CLIPBOARD
// ─────────────────────────────────────────
const copyEmailBtn = document.getElementById('copyEmailBtn');
if (copyEmailBtn) {
  copyEmailBtn.addEventListener('click', () => {
    const email = copyEmailBtn.dataset.email;
    navigator.clipboard.writeText(email).then(() => {
      const label  = document.getElementById('copyEmailValue');
      const icon   = document.getElementById('copyEmailIcon');
      const ccLabel = copyEmailBtn.querySelector('.cc-label');

      // Swap to success state
      copyEmailBtn.classList.add('copied');
      const prevLabel = ccLabel.textContent;
      ccLabel.textContent = 'Copied to clipboard!';
      icon.innerHTML = `<polyline points="20 6 9 17 4 12" stroke-linecap="round" stroke-linejoin="round"/>`;

      setTimeout(() => {
        copyEmailBtn.classList.remove('copied');
        ccLabel.textContent = prevLabel;
        icon.innerHTML = `<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>`;
      }, 2200);
    });
  });
}
