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
  const designerSteps = designer ? [...designer.querySelectorAll('.designer__step')].sort((a, b) => Number(a.dataset.step) - Number(b.dataset.step)) : [];
  const designerBack = designer?.querySelector('[data-designer-back]');
  const designerNext = designer?.querySelector('[data-designer-next]');
  const designerSubmit = document.getElementById('designerSubmit');
  const progressBar = document.getElementById('designerProgressBar');
  const progressLabel = document.getElementById('designerProgressLabel');
  const previewCategory = document.getElementById('previewCategory');
  const previewGreeting = document.getElementById('previewGreeting');
  const previewAppName = document.getElementById('previewAppName');
  const previewTagline = document.getElementById('previewTagline');
  const previewScreenTitle = document.getElementById('previewScreenTitle');
  const previewScreenMeta = document.getElementById('previewScreenMeta');
  const previewCards = [...(designer?.querySelectorAll('.concept-phone__cards span') || [])];
  const previewNote = document.getElementById('previewNote');
  const conceptPhone = document.getElementById('conceptPhone');
  const designerSummary = document.getElementById('designerSummary');
  let designerStep = 0;
  let lastDesignerTrigger;
  const designerAnswers = () => Object.fromEntries(
    ['appName', 'appSlogan', 'category', 'audience', 'direction', 'style', 'theme', 'customColorA', 'customColorB', 'outcome'].map(name => [name, designer?.querySelector(`[name="${name}"]${['appName', 'appSlogan', 'customColorA', 'customColorB'].includes(name) ? '' : ':checked'}`)?.value.trim() || 'Not decided yet'])
  );

  const titleCase = value => value === 'Not decided yet' ? value : value.replace(/^A /, '').replace(/^a /, '');
  const styleMap = {
    'Bold and energetic': ['#e1232b', '#ffb612', 'concept-phone--bold'],
    'Warm and human': ['#ffb612', '#e1232b', 'concept-phone--warm'],
    'Calm and premium': ['#001489', '#00853f', 'concept-phone--calm'],
    'Playful and expressive': ['#00853f', '#ffb612', 'concept-phone--playful'],
    'Clean and confident': ['#5b8cff', '#7ce2c3', 'concept-phone--clean']
  };
  const contentMap = {
    'A marketplace': ['Browse nearby', 'Fresh finds for you', ['Discover', 'Nearby', 'Saved']],
    'A community platform': ['Your people, closer', 'See what is happening', ['Feed', 'Groups', 'Events']],
    'A business tool': ['Make work flow', 'Your day, at a glance', ['Tasks', 'Team', 'Reports']],
    'A booking or service app': ['Find your next service', 'Simple from start to finish', ['Search', 'Bookings', 'Help']],
    'Something new': ['A better way forward', 'Built around your idea', ['Start', 'Explore', 'More']]
  };
  const directionMap = {
    'Grid/catalogue': ['grid', 'Browse your world', 'A collection made clear'],
    Chat: ['chat', 'Your people, closer', 'Conversations that matter'],
    'Ecommerce/store': ['store', 'Find your next favourite', 'Simple shopping, local energy'],
    'News/editorial': ['news', 'What matters now', 'Stories for your next move'],
    'Community/feed': ['community', 'Your people, closer', 'See what is happening'],
    'Brochure/brand': ['brochure', 'Make it matter', 'A clear story, beautifully told'],
    Dashboard: ['dashboard', 'Your day, at a glance', 'The signal in the noise']
  };

  const updateDesigner = () => {
    designerSteps.forEach((step, index) => step.classList.toggle('is-active', index === designerStep));
    const answers = designerAnswers();
    const isFinal = designerStep === designerSteps.length - 1;
    if (progressBar) progressBar.style.width = `${((designerStep + 1) / designerSteps.length) * 100}%`;
    if (progressLabel) progressLabel.textContent = `Step ${designerStep + 1} of ${designerSteps.length}`;
    if (designerBack) designerBack.disabled = designerStep === 0;
    if (designerNext) designerNext.style.display = isFinal ? 'none' : 'inline-flex';
    if (designerSubmit) designerSubmit.style.display = isFinal ? 'inline-flex' : 'none';
    if (previewCategory) previewCategory.textContent = answers.category === 'Not decided yet' ? 'your idea' : titleCase(answers.category).toLowerCase();
    if (previewAppName) previewAppName.textContent = answers.appName === 'Not decided yet' ? 'Your app' : answers.appName;
    if (previewTagline) previewTagline.textContent = answers.appSlogan === 'Not decided yet' ? 'A starting point taking shape' : answers.appSlogan;
    if (previewGreeting) previewGreeting.textContent = answers.audience === 'Not decided yet' ? 'Good things, coming up' : `Made for ${titleCase(answers.audience).toLowerCase()}`;
    if (previewNote) previewNote.textContent = answers.style === 'Not decided yet' ? 'A starting point is already taking shape.' : `${answers.style} energy, with ${answers.outcome === 'Not decided yet' ? 'your big win' : answers.outcome.toLowerCase()} in mind.`;
    if (conceptPhone) {
      const themeInput = designer.querySelector('[name="theme"]:checked');
      const colors = themeInput?.dataset.colors?.split(',') || [answers.customColorA, answers.customColorB];
      const safeColors = colors[0] === 'Not decided yet' ? (styleMap[answers.style] || styleMap['Bold and energetic']).slice(0, 2) : colors;
      conceptPhone.style.setProperty('--concept-a', safeColors[0]);
      conceptPhone.style.setProperty('--concept-b', safeColors[1]);
      conceptPhone.className = `concept-phone ${styleMap[answers.style]?.[2] || 'concept-phone--bold'} concept-phone--${directionMap[answers.direction]?.[0] || 'grid'}`;
      const content = contentMap[answers.category] || contentMap['Something new'];
      const direction = directionMap[answers.direction] || ['grid', content[0], content[1]];
      if (previewScreenTitle) previewScreenTitle.textContent = direction[1];
      if (previewScreenMeta) previewScreenMeta.textContent = answers.audience === 'Not decided yet' ? direction[2] : `For ${titleCase(answers.audience).toLowerCase()}`;
      previewCards.forEach((card, index) => { card.textContent = content[2][index]; });
    }
    if (designerSummary) {
      const chosen = [answers.appName !== 'Not decided yet' ? answers.appName : 'Unnamed app', answers.category, answers.audience, answers.direction, answers.style, answers.theme, answers.outcome]
        .map(titleCase);
      designerSummary.textContent = `Your concept: ${chosen[0]} · ${chosen.slice(1).join(' · ')}`;
    }
    if (designerSubmit) {
      const subject = encodeURIComponent(`App idea: ${answers.appName === 'Not decided yet' ? answers.category : answers.appName}`);
      const body = encodeURIComponent(`Hi SAF AI,\n\nI'd like to talk about an app.\n\nName: ${answers.appName}\nSlogan: ${answers.appSlogan}\nAbout: ${answers.category}\nFor: ${answers.audience}\nDirection: ${answers.direction}\nFeel: ${answers.style}\nTheme: ${answers.theme} (${answers.customColorA} + ${answers.customColorB})\nPrimary outcome: ${answers.outcome}\n\nCustom design: I can share Figma, sketches or reference apps if useful.\n\nLet's build the real thing.`);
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
    if (!isCurrentStepComplete()) {
      designerSteps[designerStep].querySelector('[name="appName"], input:not([type="radio"])')?.focus();
      designerSteps[designerStep].querySelector('input:checked')?.focus();
      return;
    }
    designerStep += 1;
    updateDesigner();
    designerSteps[designerStep].querySelector('input')?.focus();
  });
  designer?.querySelectorAll('input').forEach(input => input.addEventListener(input.type === 'text' || input.type === 'color' ? 'input' : 'change', () => {
    if (input.type === 'color') designer.querySelectorAll('[name="theme"]').forEach(theme => { theme.checked = false; });
    updateDesigner();
    if (input.type !== 'text' && designerStep < designerSteps.length - 1) designerNext?.focus();
  }));
  const isCurrentStepComplete = () => {
    const step = designerSteps[designerStep];
    if (designerStep === 0) return Boolean(step.querySelector('[name="appName"]')?.value.trim());
     if (step.querySelector('[name="theme"]:checked') || (step.querySelector('[name="customColorA"]') && step.querySelector('[name="customColorB"]'))) return true;
     return Boolean(step.querySelector('input:checked'));
  };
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
