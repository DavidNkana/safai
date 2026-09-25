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

  // Scroll narrative: only the active story's screens are visible on the stage.
  // IntersectionObserver keeps this cheap even on long portfolio pages.
  const story = document.querySelector('[data-portfolio-story]');
  if (story) {
    const steps = [...story.querySelectorAll('[data-story-step]')];
    const panels = [...story.querySelectorAll('[data-story-panel]')];
    const indicators = [...story.querySelectorAll('[data-story-target]')];
    const setStory = (index) => {
      steps.forEach((step, i) => step.classList.toggle('is-active', i === index));
      panels.forEach((panel, i) => {
        const active = i === index;
        panel.classList.toggle('is-active', active);
        panel.toggleAttribute('hidden', !active);
      });
      indicators.forEach((indicator, i) => {
        const active = i === index;
        indicator.classList.toggle('is-active', active);
        indicator.setAttribute('aria-selected', String(active));
      });
    };

    indicators.forEach(indicator => {
      indicator.addEventListener('click', () => {
        const step = steps[Number(indicator.dataset.storyTarget)];
        step?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    if ('IntersectionObserver' in window) {
      const storyObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) setStory(Number(entry.target.dataset.storyStep));
        });
      }, { threshold: 0.45, rootMargin: '-12% 0px -12% 0px' });
      steps.forEach(step => storyObserver.observe(step));
    }

    let storyTicking = false;
    const updateStoryFromScroll = () => {
      const storyRect = story.getBoundingClientRect();
      if (storyRect.bottom > 0 && storyRect.top < window.innerHeight) {
        const viewportCenter = window.innerHeight * 0.5;
        const nearest = steps.reduce((current, step) => {
          const rect = step.getBoundingClientRect();
          const distance = Math.abs((rect.top + rect.bottom) * 0.5 - viewportCenter);
          return distance < current.distance ? { step, distance } : current;
        }, { step: steps[0], distance: Infinity });
        setStory(Number(nearest.step.dataset.storyStep));
      }
      storyTicking = false;
    };
    const onStoryScroll = () => {
      if (!storyTicking) {
        window.requestAnimationFrame(updateStoryFromScroll);
        storyTicking = true;
      }
    };
    window.addEventListener('scroll', onStoryScroll, { passive: true });
    setStory(0);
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
