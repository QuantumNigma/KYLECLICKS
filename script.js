const modal = document.getElementById('portfolio-modal');
const modalCard = modal?.querySelector('.modal-card');
const modalForm = document.getElementById('brand-modal-form');
const closeButton = modal?.querySelector('.modal-close');
const modalSubmitButton = document.getElementById('modal-submit-btn');
const modalStatus = document.getElementById('modal-status-message');
const kyleForm = document.getElementById('kyle-contact-form');
const kyleStatus = kyleForm?.querySelector('.kyle-form-status');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const kyleServiceSelect = kyleForm?.querySelector('#kyle-session');
const kylePackageSelect = kyleForm?.querySelector('#kyle-package');
const kylePackageSummary = kyleForm?.querySelector('[data-package-summary]');
const noPackageValue = 'No package selected - enquiry only';
const packageCatalog = {
  individual: [
    { name: 'The Snap', price: 'Price not listed', details: '7 edited photos including 1 retouched photo; 1 outfit; 1 location; 30-minute session.' },
    { name: 'The Portrait', price: 'Price not listed', details: '10 edited photos including 2 retouched photos; multiple posing concepts; 1 outfit; 1 location; 45-minute session.' },
    { name: 'The Spotlight', price: 'Price not listed', details: '15 edited photos including 3 retouched photos; portrait, full-body and detail shots; 2 outfits; 1 location; multiple posing concepts and creative direction; candid and lifestyle photos; 1-hour session.' }
  ],
  graduation: [
    { name: 'The Milestone', price: 'Price not listed', details: '10 edited photos including 3 retouched photos; individual session; photos at the graduation square on the day; 30-minute session.' },
    { name: 'The Graduate', price: 'Price not listed', details: '20 edited photos including 5 retouched photos; individual, family and friends session; photos at the graduation square on the day; up to 2 outfits; 1-hour session.' },
    { name: 'The Legacy', price: 'Price not listed', details: '30 edited photos including 10 retouched photos; individual, family and friends session; location of choice; certificate presentation or capping photo; 60 x 40 premium canvas of a selected photo; unlimited outfit changes; 3-hour session.' },
    { name: 'The Moment', price: 'Price not listed', details: 'Professional capture while receiving your certificate on stage; capping moment; 1 edited photo.' }
  ],
  couples: [
    { name: 'The Spark', price: 'Price not listed', details: '10 edited photos including 2 retouched photos; 1 outfit; 1 location; 30-minute session.' },
    { name: 'The Chemistry', price: 'Price not listed', details: '15 edited photos including 3 retouched photos; individual portraits for each partner; 2 outfits; 1 location; 45-minute session.' },
    { name: 'The Love Story', price: 'Price not listed', details: '20 edited photos including 5 retouched photos; individual portraits for each partner; 3 outfits; 2 locations; multiple posing and creative setups; 60 x 40 premium canvas of a selected photo; 2-hour session.' }
  ],
  'social-events': [
    { name: 'The Spark', price: 'Price not listed', details: '1-2 hours coverage; candid and natural moments; group photographs; venue and decor details.' },
    { name: 'The Vibe', price: 'Price not listed', details: '3 hours coverage; expanded candid coverage; guest and group portraits; creative detail shots; decor, food and atmosphere coverage.' },
    { name: 'The Celebration', price: 'Price not listed', details: '4 hours coverage; full event storytelling; key activities and entertainment coverage; dedicated portrait session; special moments and interactions; family, friends and group photographs.' },
    { name: 'The Festival', price: 'Price not listed', details: 'Full-day coverage from arrival to closing; comprehensive candid photography; family, friends and group portraits; entertainment and activities; decor, food and venue details; comprehensive online gallery.' }
  ],
  'corporate-events': [
    { name: 'The Essential', price: 'Price not listed', details: '1-2 hours coverage; extensive image capture; speaker and presentation coverage; key moments and highlights.' },
    { name: 'The Professional', price: 'Price not listed', details: '3 hours coverage; expanded event coverage; VIP and special guest photography; speaker and presentation coverage; team and group portraits.' },
    { name: 'The Executive', price: 'Price not listed', details: '4 hours coverage; full event storytelling; detailed venue and branding coverage; dedicated executive and VIP portrait session; networking and guest interactions; formal group photographs.' },
    { name: 'The Prestige', price: 'Price not listed', details: 'Full-day coverage from start to end; executive and VIP portraits; staff and team portraits; speakers, presentations and key moments; venue, decor, branding and detail photography; comprehensive online gallery.' }
  ],
  birthday: [
    { name: 'The Moment', price: 'Price not listed', details: '10 edited photos including 3 retouched photos; 1 outfit; 1 location; 30-minute session.' },
    { name: 'The Signature', price: 'Price not listed', details: '15 edited photos including 3 retouched photos; 2 outfits; 1 location; birthday styling props including balloons and a birthday sash; 45-minute session.' },
    { name: 'The Celebration', price: 'Price not listed', details: '20 edited photos including 4 retouched photos; 3 outfits; 2 locations; birthday styling props including age-number balloons; custom theme and decorations; 1-hour session.' },
    { name: 'The Grand Affair', price: 'Price not listed', details: '30 edited photos including 7 retouched photos; unlimited outfit changes; up to 4 locations; birthday styling props; custom theme and decorations; 2-hour session; surprise gift from KyleClicks Photography.' }
  ],
  friendship: [
    { name: 'The Squad', price: 'Price not listed', details: '15 edited photos; 1 outfit; 1 location; 30-minute session. For groups of 3-10 people.' },
    { name: 'The Crew', price: 'Price not listed', details: '20 edited photos; full-group, smaller-group and pair combinations; 2 outfits; 1 location; 1-hour session. For groups of 3-10 people.' },
    { name: 'The Inner Circle', price: 'Price not listed', details: '30 edited photos; individual and duo portraits; 3 outfits; 2 locations; multiple posing and creative setups; full-group and subgroup photographs; 2-hour session. For groups of 3-10 people.' }
  ],
  'brand-product': [
    { name: 'The Showcase', price: 'Base price not listed; K25 per additional photo', details: '15 edited photos; K25 per additional photo; brand and product detail shots; clean, creative compositions; multiple angles and perspectives; lifestyle and product-in-use shots; images suited to social media, online stores, advertising, catalogues and marketing materials.' }
  ],
  headshots: [
    { name: 'The Headshot', price: 'K30 per photo (5-photo minimum)', details: 'Clean, polished portrait composition; professional posing and direction; minimum of 5 photos.' }
  ]
};
let previouslyFocusedElement = null;

const focusableSelector = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])';

function updatePackageSummary() {
  const selectedOption = kylePackageSelect?.selectedOptions[0];
  if (!kylePackageSummary || !selectedOption) return;

  kylePackageSummary.textContent = selectedOption.value === noPackageValue
    ? 'Send an enquiry without selecting a package, or choose one of the listed offers.'
    : `${selectedOption.textContent}. ${selectedOption.dataset.details}`;
}

function updatePackageOptions() {
  if (!kylePackageSelect || !kyleServiceSelect) return;

  kylePackageSelect.replaceChildren(new Option('Enquire without choosing a package', noPackageValue));
  const packages = packageCatalog[kyleServiceSelect.value] ?? [];

  if (packages.length) {
    const packageGroup = document.createElement('optgroup');
    packageGroup.label = 'Available packages';

    packages.forEach((packageOption) => {
      const label = `${packageOption.name} - ${packageOption.price}`;
      const option = new Option(label, label);
      option.dataset.details = packageOption.details;
      packageGroup.append(option);
    });

    kylePackageSelect.append(packageGroup);
  }

  kylePackageSelect.value = noPackageValue;
  updatePackageSummary();
}

kyleServiceSelect?.addEventListener('change', updatePackageOptions);
kylePackageSelect?.addEventListener('change', updatePackageSummary);
updatePackageOptions();

function openModal() {
  if (!modal) return;
  previouslyFocusedElement = document.activeElement;
  modal.classList.remove('hidden');
  modal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open');

  if (window.gsap && !reducedMotion) {
    gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.32, ease: 'power2.out' });
    gsap.fromTo(modalCard, { y: 38, scale: 0.94, filter: 'blur(8px)' }, {
      y: 0,
      scale: 1,
      filter: 'blur(0px)',
      duration: 0.7,
      ease: 'expo.out'
    });
  }

  requestAnimationFrame(() => modalCard?.focus());
}

function closeModal() {
  if (!modal) return;

  const finishClose = () => {
    modal.classList.add('hidden');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    previouslyFocusedElement?.focus();
  };

  if (window.gsap && !reducedMotion && !modal.classList.contains('hidden')) {
    gsap.to(modalCard, {
      y: 22,
      scale: 0.96,
      filter: 'blur(6px)',
      duration: 0.24,
      ease: 'power2.in'
    });
    gsap.to(modal, {
      opacity: 0,
      duration: 0.24,
      ease: 'power2.in',
      onComplete: finishClose
    });
  } else {
    finishClose();
  }
}

document.querySelectorAll('[data-open-modal]').forEach((button) => {
  button.addEventListener('click', openModal);
});

closeButton?.addEventListener('click', closeModal);

modal?.addEventListener('click', (event) => {
  if (event.target === modal) closeModal();
});

document.addEventListener('keydown', (event) => {
  if (!modal || modal.classList.contains('hidden')) return;

  if (event.key === 'Escape') {
    closeModal();
    return;
  }

  if (event.key !== 'Tab') return;

  const focusableElements = [...modal.querySelectorAll(focusableSelector)];
  const firstElement = focusableElements[0];
  const lastElement = focusableElements.at(-1);

  if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement?.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement?.focus();
  }
});

async function submitForm(form, submitButton, statusElement, successMessage, errorMessage) {
  if (!submitButton || !statusElement) return false;

  submitButton.disabled = true;
  submitButton.classList.add('is-loading');
  statusElement.textContent = '';
  statusElement.className = statusElement.className.replace(/\s(success|error)\b/g, '');

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    });

    if (!response.ok) throw new Error('Form submission failed');

    statusElement.textContent = successMessage;
    statusElement.classList.add('success');
    form.reset();
    return true;
  } catch {
    statusElement.textContent = errorMessage;
    statusElement.classList.add('error');
    return false;
  } finally {
    submitButton.disabled = false;
    submitButton.classList.remove('is-loading');
  }
}

modalForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  submitForm(
    modalForm,
    modalSubmitButton,
    modalStatus,
    'Your project enquiry has been received.',
    'Something went wrong. Please try again or email quantumnigma@gmail.com.'
  )
    .then((sent) => {
      if (sent) window.setTimeout(closeModal, 1800);
    });
});

kyleForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  const submitButton = kyleForm.querySelector('button[type="submit"]');
  const serviceLabel = kyleServiceSelect?.selectedOptions[0]?.textContent?.trim() || 'General enquiry';
  const selectedPackage = kylePackageSelect?.value ?? noPackageValue;
  const subject = kyleForm.querySelector('input[name="_subject"]');

  if (subject) {
    subject.value = selectedPackage === noPackageValue
      ? `KyleClicks enquiry - ${serviceLabel}`
      : `KyleClicks enquiry - ${serviceLabel} - ${selectedPackage}`;
  }

  submitForm(
    kyleForm,
    submitButton,
    kyleStatus,
    'Your enquiry has been received. Thank you for getting in touch.',
    'Something went wrong. Please try again or contact Kyle directly on WhatsApp.'
  ).then((sent) => {
    if (sent) updatePackageOptions();
  });
});

document.querySelectorAll('[data-current-year]').forEach((element) => {
  element.textContent = new Date().getFullYear();
});

function initPreloader() {
  const preloader = document.querySelector('.preloader');
  const line = preloader?.querySelector('.preloader-line span');
  const mark = preloader?.querySelector('.preloader-mark');

  if (!preloader) return;

  if (!window.gsap || reducedMotion) {
    preloader.classList.add('is-hidden');
    document.body.classList.remove('is-loading');
    return;
  }

  const timeline = gsap.timeline({ defaults: { ease: 'expo.out' } });

  timeline
    .from(mark, { opacity: 0, scale: 0.78, filter: 'blur(12px)', duration: 0.8 })
    .to(line, { xPercent: 0, duration: 1.15 }, 0.35);

  window.setTimeout(() => {
    preloader.style.opacity = '0';
    preloader.style.transform = 'scale(1.02)';
    preloader.classList.add('is-hidden');
    document.body.classList.remove('is-loading');
  }, 2000);
}

function initMotion() {
  if (!window.gsap || !window.ScrollTrigger || reducedMotion) return;

  gsap.registerPlugin(ScrollTrigger);

  gsap.from('.hero-line > span', {
    yPercent: 115,
    rotate: 2,
    opacity: 0,
    duration: 1.15,
    stagger: 0.16,
    delay: 2.05,
    ease: 'expo.out'
  });

  gsap.from(['.hero-label', '.hero-lede', '.hero-actions'], {
    y: 34,
    opacity: 0,
    duration: 0.85,
    stagger: 0.12,
    delay: 2.35,
    ease: 'expo.out'
  });

  gsap.from('.hero-visual img', {
    scale: 1.24,
    filter: 'blur(12px)',
    duration: 1.8,
    delay: 2,
    ease: 'expo.out'
  });

  gsap.from('.gallery-copy > *', {
    y: 28,
    opacity: 0,
    duration: 0.8,
    stagger: 0.09,
    scrollTrigger: {
      trigger: '.work',
      start: 'top 72%'
    }
  });

  gsap.from('.service-card', {
    y: (index) => (index % 2 === 0 ? 70 : -45),
    x: (index) => (index % 2 === 0 ? -30 : 30),
    opacity: 0,
    scale: 0.94,
    duration: 1,
    stagger: 0.12,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '.services',
      start: 'top 78%'
    }
  });

  gsap.from('.gallery-item', {
    y: (index) => (index % 2 === 0 ? 80 : -55),
    x: (index) => (index % 2 === 0 ? -24 : 24),
    opacity: 0,
    scale: 0.96,
    duration: 0.8,
    stagger: 0.045,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '.gallery',
      start: 'top 82%'
    }
  });

  gsap.timeline({
    scrollTrigger: {
      trigger: '.feature',
      start: 'top bottom',
      end: () => window.matchMedia('(max-width: 850px)').matches ? 'top -10%' : 'center center',
      scrub: true
    }
  })
    .from('.feature h2 span', { yPercent: 110, stagger: 0.12, ease: 'none' }, 0)
    .from('.feature-orbit--outer', { scale: 0.48, opacity: 0, rotate: -35, ease: 'none' }, 0)
    .from('.feature-orbit--inner', { scale: 0.6, opacity: 0, rotate: 28, ease: 'none' }, 0.08)
    .from('.feature-image--back', { y: 180, rotate: 16, opacity: 0, ease: 'none' }, 0.08)
    .from('.feature-image--front', { y: -150, rotate: -14, opacity: 0, ease: 'none' }, 0.18)
    .from('.feature-image--detail', { y: 100, rotate: 12, opacity: 0, ease: 'none' }, 0.14)
    .from('.feature-note', { opacity: 0, x: 30, ease: 'none' }, 0.28);

  gsap.from('.about > *', {
    y: 60,
    opacity: 0,
    duration: 1,
    stagger: 0.18,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '.about',
      start: 'top 78%'
    }
  });

  gsap.from('.reviews-heading > *', {
    y: (index) => (index % 2 === 0 ? 44 : -28),
    opacity: 0,
    duration: 0.9,
    stagger: 0.12,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '.reviews',
      start: 'top 78%'
    }
  });

  gsap.from('.motion-reel-heading > div:first-child > *, .reel-controls', {
    y: 28,
    opacity: 0,
    duration: 0.85,
    stagger: 0.09,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '.motion-reel',
      start: 'top 78%'
    }
  });

  gsap.from('.contact-intro > *, .kyle-form', {
    y: (index) => (index % 2 === 0 ? 70 : -45),
    opacity: 0,
    duration: 0.9,
    stagger: 0.12,
    ease: 'expo.out',
    scrollTrigger: {
      trigger: '.kyle-contact',
      start: 'top 76%'
    }
  });

  gsap.to('.site-footer', {
    '--footer-transition': 1,
    ease: 'none',
    scrollTrigger: {
      trigger: '.site-footer',
      start: 'top 92%',
      end: 'top 35%',
      scrub: 1
    }
  });

  gsap.to('.feature-stage', {
    yPercent: -8,
    ease: 'none',
    scrollTrigger: {
      trigger: '.feature',
      start: 'top bottom',
      end: () => window.matchMedia('(max-width: 850px)').matches ? 'top -10%' : 'center center',
      scrub: true
    }
  });

  initParallax();
}

function initParallax() {
  const frames = [...document.querySelectorAll('[data-parallax]')];
  if (!frames.length || window.matchMedia('(pointer: coarse)').matches) return;

  frames.forEach((frame) => {
    const xTo = gsap.quickTo(frame, 'rotationY', { duration: 0.55, ease: 'power3.out' });
    const yTo = gsap.quickTo(frame, 'rotationX', { duration: 0.55, ease: 'power3.out' });
    const imageXTo = gsap.quickTo(frame.querySelector('img'), 'xPercent', { duration: 0.7, ease: 'power3.out' });
    const imageYTo = gsap.quickTo(frame.querySelector('img'), 'yPercent', { duration: 0.7, ease: 'power3.out' });

    frame.addEventListener('pointermove', (event) => {
      const bounds = frame.getBoundingClientRect();
      const normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5;
      const normalizedY = (event.clientY - bounds.top) / bounds.height - 0.5;
      xTo(normalizedX * 8);
      yTo(normalizedY * -8);
      imageXTo(normalizedX * 2);
      imageYTo(normalizedY * 2);
    });

    frame.addEventListener('pointerleave', () => {
      xTo(0);
      yTo(0);
      imageXTo(0);
      imageYTo(0);
    });
  });
}

function initGalleryBrowsing() {
  const gallery = document.querySelector('[data-gallery]');
  if (!gallery || window.matchMedia('(pointer: coarse)').matches || reducedMotion || !window.gsap) return;

  const rows = [...gallery.querySelectorAll('.gallery-rail')].map((rail, index) => {
    const track = rail.querySelector('.gallery-track');
    const row = { track, travel: 0, direction: index === 0 ? 1 : -1, tween: null };
    const setOffset = (offset) => gsap.set(track, { x: offset });

    row.updateTravel = () => {
      row.travel = Math.max(0, track.scrollWidth - rail.clientWidth);
      setOffset(-row.travel * 0.5);
    };
    row.stop = () => {
      row.tween?.kill();
      row.tween = null;
      gsap.to(track, {
        x: -row.travel * 0.5,
        duration: 0.45,
        ease: 'power3.out',
        overwrite: true
      });
    };
    row.updateTravel();
    return row;
  });

  let isVisible = false;
  let isHovered = false;
  let hasFocus = false;

  const stopRows = () => {
    gallery.classList.remove('is-browsing');
    rows.forEach((row) => row.stop());
  };
  const startRows = () => {
    if (!isVisible || !isHovered || hasFocus || document.hidden) return;
    gallery.classList.add('is-browsing');
    rows.forEach((row) => {
      if (!row.travel) return;
      row.tween?.kill();
      gsap.set(row.track, { x: -row.travel * 0.5 });
      row.tween = gsap.to(row.track, {
        x: row.direction > 0 ? -row.travel : 0,
        duration: Math.max(14, row.travel / 38),
        ease: 'none',
        repeat: -1,
        yoyo: true,
        overwrite: true
      });
    });
  };

  gallery.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    isHovered = true;
    startRows();
  });
  gallery.addEventListener('pointerleave', () => {
    isHovered = false;
    stopRows();
  });
  gallery.addEventListener('focusin', () => {
    hasFocus = true;
    stopRows();
  });
  gallery.addEventListener('focusout', (event) => {
    hasFocus = gallery.contains(event.relatedTarget);
    if (!hasFocus && isHovered) startRows();
  });

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible && isHovered && !hasFocus) startRows();
    else stopRows();
  }, { threshold: 0.12 });
  observer.observe(gallery);
  gallery.addEventListener('gallery:updated', () => {
    rows.forEach((row) => {
      row.tween?.kill();
      row.updateTravel();
    });
    if (isHovered && !hasFocus) startRows();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopRows();
    else if (isHovered && !hasFocus) startRows();
  });
  window.addEventListener('resize', () => {
    rows.forEach((row) => {
      row.tween?.kill();
      row.updateTravel();
    });
    if (isHovered && !hasFocus) startRows();
  });
}

function getCarouselPosition(index, activeIndex, length) {
  let distance = (index - activeIndex + length) % length;
  if (distance > length / 2) distance -= length;
  if (distance === 0) return 'center';
  if (distance === -1) return 'near-left';
  if (distance === 1) return 'near-right';
  if (distance === -2) return 'far-left';
  if (distance === 2) return 'far-right';
  return 'hidden';
}

function initReviewCarousel() {
  const carousel = document.querySelector('[data-review-carousel]');
  if (!carousel) return;

  let cards = [...carousel.querySelectorAll('[data-review-card]')];
  let dots = [...carousel.querySelectorAll('[data-review-dot]')];
  const stage = carousel.querySelector('[data-review-stage]');
  const dotsGroup = carousel.querySelector('.review-dots');
  const status = carousel.querySelector('[data-review-status]');
  let activeIndex = 0;
  let isVisible = false;
  let isHovered = false;
  let hasFocus = false;
  let intervalId = null;

  const setActive = (index, announce = false) => {
    if (!cards.length) return;
    activeIndex = (index + cards.length) % cards.length;
    cards.forEach((card, cardIndex) => {
      const position = getCarouselPosition(cardIndex, activeIndex, cards.length);
      card.dataset.position = position;
      card.setAttribute('aria-hidden', String(position !== 'center'));
    });
    dots.forEach((dot, dotIndex) => {
      if (dotIndex === activeIndex) dot.setAttribute('aria-current', 'true');
      else dot.removeAttribute('aria-current');
    });
    if (announce && status) {
      const name = cards[activeIndex].querySelector('.review-author strong')?.textContent;
      status.textContent = `${name}'s testimonial, ${activeIndex + 1} of ${cards.length}.`;
    }
  };

  const stop = () => {
    window.clearInterval(intervalId);
    intervalId = null;
  };
  const start = () => {
    if (reducedMotion || !isVisible || isHovered || hasFocus || document.hidden || intervalId) return;
    intervalId = window.setInterval(() => setActive(activeIndex + 1), 7000);
  };

  window.refreshReviewCarousel = (showLatestComment = false) => {
    const previousCard = cards[activeIndex];
    cards = [...stage.querySelectorAll('[data-review-card]')];
    if (dotsGroup) {
      dotsGroup.replaceChildren();
      dots = cards.map((card, index) => {
        const dot = document.createElement('button');
        const author = card.querySelector('.review-author strong')?.textContent?.trim() || 'Community member';
        dot.type = 'button';
        dot.dataset.reviewDot = '';
        dot.setAttribute('aria-label', `Show ${author}'s ${card.hasAttribute('data-dynamic-comment') ? 'comment' : 'testimonial'}`);
        dot.addEventListener('click', () => setActive(index, true));
        dotsGroup.append(dot);
        return dot;
      });
    }
    let nextIndex = cards.indexOf(previousCard);
    if (showLatestComment) {
      const latestCommentIndex = cards.findIndex((card) => card.hasAttribute('data-dynamic-comment'));
      if (latestCommentIndex >= 0) nextIndex = latestCommentIndex;
    }
    setActive(Math.max(0, nextIndex));
    start();
  };

  setActive(0);
  carousel.querySelector('[data-review-next]')?.addEventListener('click', () => setActive(activeIndex + 1, true));
  carousel.querySelector('[data-review-prev]')?.addEventListener('click', () => setActive(activeIndex - 1, true));
  dots.forEach((dot, index) => dot.addEventListener('click', () => setActive(index, true)));

  carousel.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    isHovered = true;
    stop();
  });
  carousel.addEventListener('pointerleave', () => {
    isHovered = false;
    start();
  });
  carousel.addEventListener('focusin', () => {
    hasFocus = true;
    stop();
  });
  carousel.addEventListener('focusout', (event) => {
    hasFocus = carousel.contains(event.relatedTarget);
    start();
  });

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) start();
    else stop();
  }, { threshold: 0.12 });
  observer.observe(carousel);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
}

function getSiteSupabaseClient() {
  const config = window.COMMENTS_CONFIG;
  if (!config?.url || !config?.anonKey || !window.supabase) return null;
  window.KYLE_SUPABASE_CLIENT ??= window.supabase.createClient(config.url, config.anonKey);
  return window.KYLE_SUPABASE_CLIENT;
}

function initCreatorComments() {
  const root = document.querySelector('[data-comments]');
  if (!root) return;
  const form = root.querySelector('[data-comment-form]');
  const notice = root.querySelector('[data-comment-notice]');
  const stage = document.querySelector('[data-review-stage]');
  const body = form.elements.body;
  const emailInput = form.elements.email;
  const signOutButton = root.querySelector('[data-comment-signout]');
  const count = root.querySelector('[data-comment-count]');
  const ratingInput = root.querySelector('[data-rating-value]');
  const ratingButtons = [...root.querySelectorAll('[data-star]')];
  body.addEventListener('input', () => { count.textContent = `${body.value.length} / 1000`; });
  const setRating = (rating) => {
    ratingInput.value = String(rating);
    ratingButtons.forEach((button) => {
      const active = Number(button.dataset.star) <= rating;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(Number(button.dataset.star) === rating));
    });
  };
  ratingButtons.forEach((button) => button.addEventListener('click', () => setRating(Number(button.dataset.star))));
  setRating(Number(ratingInput.value) || 0);
  const client = getSiteSupabaseClient();
  if (!client) {
    notice.textContent = 'Comments are unavailable: the comment service could not be initialized. Please reload later.';
    notice.classList.add('error');
    return;
  }
  let isAdmin = false;
  let ownedCommentIds = new Set();

  const setNotice = (message, state = '') => {
    notice.textContent = message;
    notice.classList.toggle('success', state === 'success');
    notice.classList.toggle('error', state === 'error');
  };

  const updateUserState = async (user) => {
    emailInput.value = user?.email ?? '';
    signOutButton.hidden = !user;
    isAdmin = false;
    ownedCommentIds = new Set();
    if (user) {
      const [adminResult, ownerResult] = await Promise.all([
        client.rpc('is_site_admin'),
        client.from('creator_comments').select('id').eq('user_id', user.id)
      ]);
      isAdmin = !adminResult.error && adminResult.data === true;
      if (!ownerResult.error) ownedCommentIds = new Set((ownerResult.data ?? []).map((comment) => comment.id));
    }
  };

  const load = async () => {
    let data;
    try {
      const result = await client.from('creator_comments').select('id, display_name, body, rating, created_at').eq('status', 'published').order('created_at', { ascending: false }).limit(100);
      if (result.error) throw result.error;
      data = result.data ?? [];
    } catch (error) {
      console.error('Unable to load creator comments:', error);
      setNotice('Comments could not be loaded. Check the connection and Supabase table policies, then try again.', 'error');
      return;
    }
    stage.querySelectorAll('[data-dynamic-comment]').forEach((card) => card.remove());
    data.forEach((comment) => {
      const article = document.createElement('article');
      article.className = 'review-card';
      article.dataset.reviewCard = '';
      article.dataset.dynamicComment = comment.id;
      article.dataset.position = 'hidden';
      article.setAttribute('aria-hidden', 'true');
      const header = document.createElement('div');
      header.className = 'review-author';
      const avatar = document.createElement('span');
      avatar.className = 'review-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = comment.display_name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
      const author = document.createElement('strong');
      author.textContent = comment.display_name;
      const date = document.createElement('time');
      date.dateTime = comment.created_at;
      date.textContent = new Date(comment.created_at).toLocaleDateString();
      const authorDate = document.createElement('div');
      authorDate.className = 'creator-comment-author';
      authorDate.append(author, date);
      header.append(avatar, authorDate);
      article.append(header);
      if (comment.rating != null) {
        const stars = document.createElement('p');
        stars.className = 'review-rating';
        stars.setAttribute('aria-label', `${comment.rating} out of 5 stars`);
        stars.textContent = `${'★'.repeat(comment.rating)}${'☆'.repeat(5 - comment.rating)}`;
        article.append(stars);
      }
      const text = document.createElement('p');
      text.className = 'review-body';
      text.textContent = comment.body;
      article.append(text);

      const isOwner = ownedCommentIds.has(comment.id);
      if (isOwner || isAdmin) {
        const actions = document.createElement('div');
        actions.className = 'comment-actions';
        if (isOwner) {
          const editButton = document.createElement('button');
          editButton.type = 'button';
          editButton.className = 'comment-action';
          editButton.textContent = 'Edit';
          editButton.addEventListener('click', () => editComment(comment, article));
          actions.append(editButton);
        }
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'comment-action comment-action--delete';
        deleteButton.textContent = 'Delete';
        deleteButton.addEventListener('click', () => deleteComment(comment));
        actions.append(deleteButton);
        article.append(actions);
      }
      stage.append(article);
    });
    window.refreshReviewCarousel?.(true);
  };

  const editComment = (comment, article) => {
    const editor = document.createElement('textarea');
    editor.className = 'comment-editor';
    editor.maxLength = 1000;
    editor.rows = 4;
    editor.value = comment.body;
    editor.setAttribute('aria-label', 'Edit your comment');
    const actions = document.createElement('div');
    actions.className = 'comment-actions';
    const saveButton = document.createElement('button');
    saveButton.type = 'button';
    saveButton.className = 'comment-action';
    saveButton.textContent = 'Save';
    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'comment-action';
    cancelButton.textContent = 'Cancel';
    saveButton.addEventListener('click', async () => {
      const message = editor.value.trim();
      if (!message) { setNotice('A comment cannot be empty.', 'error'); return; }
      saveButton.disabled = true;
      const { error } = await client.from('creator_comments').update({ body: message }).eq('id', comment.id);
      if (error) {
        setNotice('Your comment could not be updated. Please try again.', 'error');
        saveButton.disabled = false;
        return;
      }
      setNotice('Your comment was updated.', 'success');
      await load();
    });
    cancelButton.addEventListener('click', load);
    actions.append(saveButton, cancelButton);
    article.querySelector('.review-body')?.replaceWith(editor);
    article.querySelector('.comment-actions')?.remove();
    article.append(actions);
    editor.focus();
  };

  const deleteComment = async (comment) => {
    if (!window.confirm('Delete this comment? This cannot be undone.')) return;
    const { error } = await client.from('creator_comments').delete().eq('id', comment.id);
    if (error) { setNotice('The comment could not be deleted. Please try again.', 'error'); return; }
    setNotice('Comment deleted.', 'success');
    await load();
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const name = String(values.get('name') ?? '').trim();
    const email = String(values.get('email') ?? '').trim();
    const message = String(values.get('body') ?? '').trim();
    const rating = Number(values.get('rating'));
    if (!name || !message || message.length > 1000) return;
    if (!ratingInput.value || !Number.isInteger(rating) || rating < 1 || rating > 5) { setNotice('Choose a rating from one to five stars before posting.', 'error'); return; }
    let session;
    try {
      ({ data: { session } } = await client.auth.getSession());
    } catch (error) {
      console.error('Unable to check comment sign-in:', error);
      setNotice('Your sign-in session could not be verified. Please sign in again and retry.', 'error');
      return;
    }
    if (!session) {
      if (!email) { setNotice('Enter your email to receive a secure sign-in link.', 'error'); return; }
      setNotice('Sending a secure sign-in link…');
      let error;
      try {
        ({ error } = await client.auth.signInWithOtp({ email, options: { shouldCreateUser: true, emailRedirectTo: window.location.href.split('#')[0] } }));
      } catch (requestError) {
        console.error('Unable to request comment sign-in:', requestError);
        setNotice('Could not send the sign-in link. Check the connection and try again.', 'error');
        return;
      }
      setNotice(
        error ? 'Could not send sign-in link. Please try again later.' : 'Check your email for a secure sign-in link. After signing in, submit your comment again.',
        error ? 'error' : 'success'
      );
      return;
    }
    setNotice('Posting your comment…');
    let error;
    try {
      const result = await client.from('creator_comments')
        .insert({ display_name: name, body: message, rating })
        .select('id')
        .single();
      error = result.error;
      if (!error && result.data?.id) ownedCommentIds.add(result.data.id);
    } catch (requestError) {
      console.error('Unable to post creator comment:', requestError);
      setNotice('Comment could not be posted. Check the connection and Supabase permissions, then try again.', 'error');
      return;
    }
    if (error) { setNotice(error.code === '401' || /jwt|token|session/i.test(error.message ?? '') ? 'Your sign-in session has expired. Please sign in again.' : 'Comment not posted. Please try again.', 'error'); return; }
    setNotice('Comment posted.', 'success');
    form.elements.body.value = '';
    count.textContent = '0 / 1000';
    setRating(0);
    await load();
  });

  client.auth.onAuthStateChange((_event, session) => {
    updateUserState(session?.user ?? null).then(load);
  });
  client.auth.getSession().then(({ data: { session } }) => updateUserState(session?.user ?? null).then(load));
  signOutButton.addEventListener('click', async () => {
    signOutButton.disabled = true;
    try {
      const { error } = await client.auth.signOut();
      if (error) setNotice('Could not sign out. Please try again.', 'error');
      else setNotice('You are signed out.', 'success');
    } catch (error) {
      console.error('Commenter sign-out failed:', error);
      setNotice('Could not sign out. Please try again.', 'error');
    } finally {
      signOutButton.disabled = false;
    }
  });
}

async function loadManagedGalleryPhotos() {
  const gallery = document.querySelector('[data-managed-gallery-grid]');
  const client = getSiteSupabaseClient();
  if (!gallery || !client) return;
  const { data, error } = await client.from('gallery_photos')
    .select('id, storage_path, category, alt_text, created_at')
    .order('created_at', { ascending: false });
  if (error) {
    console.error('Unable to load the managed gallery:', error);
    return;
  }
  const empty = document.querySelector('[data-managed-gallery-empty]');
  empty?.toggleAttribute('hidden', Boolean(data?.length));
  gallery.querySelectorAll('[data-managed-photo-id]').forEach((item) => item.remove());
  const bucket = client.storage.from('portfolio');
  const photos = data ?? [];
  const viewer = document.querySelector('[data-gallery-lightbox]');
  const viewerImage = viewer?.querySelector('[data-lightbox-image]');
  const viewerCaption = viewer?.querySelector('[data-lightbox-caption]');
  const viewerStage = viewer?.querySelector('[data-lightbox-stage]');
  const zoomReset = viewer?.querySelector('[data-lightbox-reset]');
  if (!viewer || !viewerImage || !viewerCaption || !viewerStage || !photos.length) return;
  let activeIndex = 0;
  let scale = 1;
  let opener = null;
  const showPhoto = (index) => {
    activeIndex = (index + photos.length) % photos.length;
    const photo = photos[activeIndex];
    viewerImage.src = bucket.getPublicUrl(photo.storage_path).data.publicUrl;
    viewerImage.alt = photo.alt_text;
    viewerCaption.textContent = `${photo.category} · ${activeIndex + 1} of ${photos.length}`;
    scale = 1;
    viewerStage.style.setProperty('--lightbox-scale', String(scale));
    viewerStage.scrollTop = 0;
    viewerStage.scrollLeft = 0;
    zoomReset.textContent = '100%';
  };
  const setZoom = (nextScale) => {
    scale = Math.max(1, Math.min(4, nextScale));
    viewerStage.style.setProperty('--lightbox-scale', String(scale));
    zoomReset.textContent = `${Math.round(scale * 100)}%`;
  };
  const openPhoto = (index, trigger) => {
    opener = trigger;
    showPhoto(index);
    if (!viewer.open) viewer.showModal();
  };
  (data ?? []).forEach((photo) => {
    const image = document.createElement('img');
    image.src = bucket.getPublicUrl(photo.storage_path).data.publicUrl;
    image.alt = photo.alt_text;
    image.loading = 'lazy';
    const caption = document.createElement('figcaption');
    caption.textContent = photo.category;
    const item = document.createElement('figure');
    item.className = 'managed-gallery-item';
    item.dataset.managedPhotoId = photo.id;
    item.tabIndex = 0;
    item.setAttribute('role', 'button');
    item.setAttribute('aria-label', `View ${photo.category} image full screen`);
    item.append(image, caption);
    const photoIndex = photos.indexOf(photo);
    item.addEventListener('click', () => openPhoto(photoIndex, item));
    item.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openPhoto(photoIndex, item); }
    });
    gallery.append(item);
  });
  viewer.querySelector('[data-lightbox-close]')?.addEventListener('click', () => viewer.close());
  viewer.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => showPhoto(activeIndex - 1));
  viewer.querySelector('[data-lightbox-next]')?.addEventListener('click', () => showPhoto(activeIndex + 1));
  viewer.querySelector('[data-lightbox-zoom-in]')?.addEventListener('click', () => setZoom(scale + .25));
  viewer.querySelector('[data-lightbox-zoom-out]')?.addEventListener('click', () => setZoom(scale - .25));
  zoomReset.addEventListener('click', () => setZoom(1));
  viewer.querySelector('[data-lightbox-fullscreen]')?.addEventListener('click', async (event) => {
    const button = event.currentTarget;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await viewer.requestFullscreen();
    } catch (error) {
      console.error('Fullscreen gallery view is unavailable:', error);
      button.textContent = 'Fullscreen unavailable';
    }
  });
  viewer.addEventListener('click', (event) => { if (event.target === viewer) viewer.close(); });
  viewer.addEventListener('close', () => {
    if (document.fullscreenElement === viewer) document.exitFullscreen().catch(() => {});
    opener?.focus();
  });
  viewer.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') showPhoto(activeIndex - 1);
    if (event.key === 'ArrowRight') showPhoto(activeIndex + 1);
    if (event.key === '+' || event.key === '=') setZoom(scale + .25);
    if (event.key === '-') setZoom(scale - .25);
    if (event.key === '0') setZoom(1);
  });
}

function initMotionReel() {
  const reel = document.querySelector('[data-motion-reel]');
  if (!reel) return;

  const cards = [...reel.querySelectorAll('[data-reel-card]')];
  const currentLabel = reel.querySelector('[data-reel-current]');
  const totalLabel = reel.querySelector('[data-reel-total]');
  const progressBar = reel.querySelector('[data-reel-progress]');
  const status = reel.querySelector('[data-reel-status]');
  let activeIndex = 0;
  let isVisible = false;
  let hasFocus = false;
  let intervalId = null;

  const syncVideo = () => {
    cards.forEach((card, index) => {
      const video = card.querySelector('video');
      if (!video) return;

      if (index !== activeIndex || !isVisible || document.hidden || reducedMotion) {
        video.pause();
        card.classList.remove('is-playing');
        if (video.hasAttribute('src')) {
          video.removeAttribute('src');
          video.load();
        }
        return;
      }

      const source = card.dataset.videoSrc;
      if (source && video.getAttribute('src') !== source) {
        video.src = source;
        video.load();
      }
      video.muted = true;
      const playback = video.play();
      if (playback) {
        playback.then(() => card.classList.add('is-playing')).catch(() => {
          card.classList.remove('is-playing');
        });
      }
    });
  };

  const setActive = (index, announce = false) => {
    activeIndex = (index + cards.length) % cards.length;
    cards.forEach((card, cardIndex) => {
      const position = getCarouselPosition(cardIndex, activeIndex, cards.length);
      card.dataset.position = position;
      card.setAttribute('aria-hidden', String(position !== 'center'));
    });
    if (currentLabel) currentLabel.textContent = String(activeIndex + 1).padStart(2, '0');
    if (progressBar) progressBar.style.transform = `scaleX(${(activeIndex + 1) / cards.length})`;
    if (announce && status) {
      const title = cards[activeIndex].querySelector('.reel-card-copy strong')?.textContent;
      status.textContent = `${title}, ${activeIndex + 1} of ${cards.length}.`;
    }
    syncVideo();
  };

  if (totalLabel) totalLabel.textContent = String(cards.length).padStart(2, '0');

  const stop = () => {
    window.clearInterval(intervalId);
    intervalId = null;
    syncVideo();
  };
  const start = () => {
    if (reducedMotion || !isVisible || hasFocus || document.hidden || intervalId) return;
    intervalId = window.setInterval(() => setActive(activeIndex + 1), 6500);
    syncVideo();
  };

  setActive(0);
  reel.querySelector('[data-reel-next]')?.addEventListener('click', () => setActive(activeIndex + 1, true));
  reel.querySelector('[data-reel-prev]')?.addEventListener('click', () => setActive(activeIndex - 1, true));
  reel.addEventListener('focusin', () => {
    hasFocus = true;
    stop();
  });
  reel.addEventListener('focusout', (event) => {
    hasFocus = reel.contains(event.relatedTarget);
    start();
  });

  const observer = new IntersectionObserver(([entry]) => {
    isVisible = entry.isIntersecting;
    if (isVisible) start();
    else stop();
  }, { threshold: 0.12 });
  observer.observe(reel);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else start();
  });
}

document.body.classList.add('is-loading');
initPreloader();
initMotion();
initGalleryBrowsing();
initReviewCarousel();
initCreatorComments();
initMotionReel();
loadManagedGalleryPhotos();
