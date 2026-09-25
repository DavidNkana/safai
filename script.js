(() => {
  const nav = document.getElementById('nav');
  const navMenu = document.getElementById('navMenu');
  const navMobile = document.getElementById('navMobile');

  // Sticky nav background on scroll
  const onScroll = () => {
    if (window.scrollY > 24) nav.classList.add('is-scrolled');
    else nav.classList.remove('is-scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu toggle
  if (navMenu) {
    navMenu.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      navMenu.setAttribute('aria-expanded', String(open));
    });
  }

  // Close mobile menu when a link is tapped
  navMobile?.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      nav.classList.remove('is-open');
      navMenu?.setAttribute('aria-expanded', 'false');
    });
  });

  // Reveal on scroll — only animate elements that start below the fold
  const targets = document.querySelectorAll(
    '.section__head, .stat, .ecosystem__copy, .ecosystem__diagram, .project, .testimonial, .pillar, .plan, .cta__copy, .footer__col, .footer__brand'
  );
  const fold = window.innerHeight * 0.9;
  const animate = [];
  targets.forEach(el => {
    const top = el.getBoundingClientRect().top;
    if (top > fold) {
      el.classList.add('reveal');
      animate.push(el);
    }
  });

  if ('IntersectionObserver' in window && animate.length) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    animate.forEach(el => io.observe(el));
  } else {
    animate.forEach(el => el.classList.add('is-in'));
  }

  // Lightweight scroll-driven depth for the portfolio phones. It is deliberately
  // CSS-variable based so it stays smooth without creating a layout on every tick.
  const portfolio = document.querySelectorAll('.project__screens');
  let ticking = false;
  const updatePortfolioDepth = () => {
    portfolio.forEach(stage => {
      const rect = stage.getBoundingClientRect();
      const distance = (window.innerHeight * 0.5 - (rect.top + rect.height * 0.5)) / window.innerHeight;
      const shift = Math.max(-28, Math.min(28, distance * 34));
      stage.closest('.project')?.style.setProperty('--scroll-shift', `${shift}px`);
    });
    ticking = false;
  };
  const onPortfolioScroll = () => {
    if (!ticking) {
      window.requestAnimationFrame(updatePortfolioDepth);
      ticking = true;
    }
  };
  if (portfolio.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    window.addEventListener('scroll', onPortfolioScroll, { passive: true });
    updatePortfolioDepth();
  }

  // Smooth in-page anchors (CSS handles this but we offset for fixed nav)
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - 72;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
})();
