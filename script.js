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

  // App designer questionnaire. It stays deliberately local: the first useful
  // brief is assembled in the browser and handed to the team by email.
  const designer = document.getElementById('appDesigner');
  const designerDialog = designer?.querySelector('.designer__dialog');
  const designerSteps = designer ? [...designer.querySelectorAll('.designer__step')] : [];
  const designerBack = designer?.querySelector('[data-designer-back]');
  const designerNext = designer?.querySelector('[data-designer-next]');
  const designerSubmit = document.getElementById('designerSubmit');
  const progressBar = document.getElementById('designerProgressBar');
  const progressLabel = document.getElementById('designerProgressLabel');
  const previewCategory = document.getElementById('previewCategory');
  const previewGreeting = document.getElementById('previewGreeting');
  const previewNote = document.getElementById('previewNote');
  const conceptPhone = document.getElementById('conceptPhone');
  let designerStep = 0;
  let lastDesignerTrigger;
  const designerAnswers = () => Object.fromEntries(
    ['category', 'audience', 'style', 'outcome'].map(name => [name, designer?.querySelector(`input[name="${name}"]:checked`)?.value || 'Not decided yet'])
  );

  const updateDesigner = () => {
    designerSteps.forEach((step, index) => step.classList.toggle('is-active', index === designerStep));
    const answers = designerAnswers();
    const isFinal = designerStep === designerSteps.length - 1;
    if (progressBar) progressBar.style.width = `${((designerStep + 1) / designerSteps.length) * 100}%`;
    if (progressLabel) progressLabel.textContent = `Question ${designerStep + 1} of ${designerSteps.length}`;
    if (designerBack) designerBack.disabled = designerStep === 0;
    if (designerNext) designerNext.style.display = isFinal ? 'none' : 'inline-flex';
    if (designerSubmit) designerSubmit.style.display = isFinal ? 'inline-flex' : 'none';
    if (previewCategory) previewCategory.textContent = answers.category === 'Not decided yet' ? 'your idea' : answers.category.toLowerCase();
    if (previewGreeting) previewGreeting.textContent = answers.audience === 'Not decided yet' ? 'Good things, coming up' : `Made for ${answers.audience.toLowerCase()}`;
    if (previewNote) previewNote.textContent = answers.style === 'Not decided yet' ? 'A starting point is already taking shape.' : `${answers.style} energy, with ${answers.outcome.toLowerCase()} in mind.`;
    if (conceptPhone && answers.style !== 'Not decided yet') {
      const styleMap = { 'Bold and energetic': ['#e1232b', '#ffb612'], 'Warm and human': ['#ffb612', '#e1232b'], 'Calm and premium': ['#001489', '#00853f'], 'Playful and expressive': ['#00853f', '#ffb612'] };
      const colors = styleMap[answers.style] || styleMap['Bold and energetic'];
      conceptPhone.style.setProperty('--concept-a', colors[0]);
      conceptPhone.style.setProperty('--concept-b', colors[1]);
    }
    if (designerSubmit) {
      const subject = encodeURIComponent(`App idea: ${answers.category}`);
      const body = encodeURIComponent(`Hi SAF AI,\n\nI'd like to talk about an app.\n\nAbout: ${answers.category}\nFor: ${answers.audience}\nFeel: ${answers.style}\nPrimary outcome: ${answers.outcome}\n\nLet's build the real thing.`);
      designerSubmit.href = `mailto:info@saf-ai.co.za?subject=${subject}&body=${body}`;
    }
  };

  const closeDesigner = () => {
    if (!designer) return;
    designer.classList.remove('is-open');
    designer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('designer-open');
    lastDesignerTrigger?.focus();
  };
  const openDesigner = (event) => {
    if (!designer) return;
    event?.preventDefault();
    lastDesignerTrigger = event?.currentTarget || document.activeElement;
    designer.classList.add('is-open');
    designer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('designer-open');
    designerStep = 0;
    updateDesigner();
    designerDialog?.focus();
    document.dispatchEvent(new CustomEvent('safai:designer-started'));
  };
  document.querySelectorAll('[data-open-designer]').forEach(trigger => trigger.addEventListener('click', openDesigner));
  designer?.querySelectorAll('[data-close-designer]').forEach(control => control.addEventListener('click', closeDesigner));
  designerBack?.addEventListener('click', () => { if (designerStep > 0) { designerStep -= 1; updateDesigner(); designerSteps[designerStep].querySelector('input')?.focus(); } });
  designerNext?.addEventListener('click', () => {
    if (!designerSteps[designerStep].querySelector('input:checked')) {
      designerSteps[designerStep].querySelector('input')?.focus();
      return;
    }
    designerStep += 1;
    updateDesigner();
    designerSteps[designerStep].querySelector('input')?.focus();
  });
  designer?.querySelectorAll('input').forEach(input => input.addEventListener('change', () => {
    updateDesigner();
    if (designerStep < designerSteps.length - 1) designerNext?.focus();
  }));
  designerSubmit?.addEventListener('click', () => document.dispatchEvent(new CustomEvent('safai:designer-completed', { detail: designerAnswers() })));
  document.addEventListener('keydown', event => {
    if (!designer?.classList.contains('is-open')) return;
    if (event.key === 'Escape') closeDesigner();
    if (event.key !== 'Tab') return;
    const focusable = [...designer.querySelectorAll('button, input, a[href]')].filter(el => !el.disabled && el.offsetParent !== null);
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });
})();
