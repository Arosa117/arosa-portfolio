(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var opening = document.getElementById('opening');
  var videos = Array.prototype.slice.call(document.querySelectorAll('.hero-video'));
  var hero = document.querySelector('.hero');
  var nav = document.querySelector('.site-nav');
  var current = videos[0];
  var pending = null;
  var inView = false;

  function play(item) {
    if (!item.src) {
      if (reduced) item.preload = 'metadata';
      item.src = item.dataset.src;
    }
    if (reduced || !inView || document.hidden) return;
    item.muted = true;
    item.play().catch(function () {
      if (pending === item) pending = null;
    });
  }
  function syncHero() {
    var active = !galleryFirst.matches && inView && !document.hidden && !document.body.matches('.menu-open,.viewing');
    hero.classList.toggle('in-view', active);
    if (!active) {
      pending = null;
      videos.forEach(function (v) {
        v.pause();
        if (galleryFirst.matches && v.hasAttribute('src')) {
          v.removeAttribute('src');
          v.load(); // Cancel any desktop download when switching layouts.
        }
      });
    } else if (current && current.error) switchFilm();
    else if (current) play(current);
  }
  function switchFilm() {
    if (pending || reduced || !hero.classList.contains('in-view')) return;
    var next = videos.find(function (v) { return v !== current && !v.error; });
    if (!next) {
      if (current.ended && !current.error) play(current);
      return;
    }
    pending = next;
    if (next.readyState) next.currentTime = 0;
    play(next);
  }
  videos.forEach(function (v) {
    v.addEventListener('timeupdate', function () {
      if (v === current && Number.isFinite(v.duration) && v.duration - v.currentTime < 1.8) switchFilm();
    });
    v.addEventListener('ended', function () { if (v === current) switchFilm(); });
    v.addEventListener('error', function () {
      if (v === pending) pending = null;
      if (v === current || current.ended) switchFilm();
    });
    v.addEventListener('playing', function () {
      if (v !== pending) return;
      // Keep the old frame on screen until the next film can actually play.
      var last = current;
      current = v;
      pending = null;
      current.classList.add('is-active');
      last.classList.remove('is-active');
      last.pause();
    });
  });
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      inView = entries[0].isIntersecting;
      syncHero();
    }).observe(hero);
  } else { inView = true; syncHero(); }
  galleryFirst.addEventListener('change', syncHero);
  document.addEventListener('visibilitychange', syncHero);
  new MutationObserver(syncHero).observe(document.body, {attributes:true, attributeFilter:['class']});
  function finishOpening() {
    document.body.classList.remove('is-opening');
    if (opening) opening.remove();
    opening = null;
    if (nav) nav.classList.add('motion-ready');
  }

  if (reduced || !window.gsap || !window.ScrollTrigger) {
    finishOpening();
    document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('in'); });
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power3.out' });
  gsap.set('.opening-word > span', { yPercent: 115, scaleX: .58 });
  gsap.set('.hero-title-line', { yPercent: 120, scaleX: .62 });
  gsap.set('.opening-cycle span', { yPercent: 110, opacity: 0 });

  var countState = { value: 0 };
  gsap.to(countState, {
    value: 100,
    duration: 2.7,
    ease: 'power2.inOut',
    onUpdate: function () {
      var count = document.querySelector('.opening-count span');
      if (count) count.textContent = String(Math.round(countState.value)).padStart(3, '0');
    }
  });
  var cycleWords = gsap.utils.toArray('.opening-cycle span');
  cycleWords.forEach(function (word, index) {
    gsap.timeline({ repeat: 0, delay: index * .82 })
      .to(word, { opacity: 1, yPercent: 0, duration: .48, ease: 'power3.out' })
      .to(word, { opacity: 0, yPercent: -110, duration: .42, ease: 'power3.in' }, '+=.28');
  });

  var heroTl = gsap.timeline({ paused: true });
  heroTl
    .to('.hero-title-line', { yPercent: 0, scaleX: 1, duration: 1.7, stagger: .13, ease: 'expo.out' })
    .fromTo('.hero-video', {scale:1.16}, { scale: 1.03, duration: 2.6, ease: 'power4.out' }, '<')
    .from('.hero-topline > *, .hero-intro > *, .hero-data > *', { y: 28, opacity: 0, duration: 1.05, stagger: .08 }, '-=.95')
    .from('.hero-scroll', { opacity: 0, y: -20, duration: .8 }, '-=.45');

  var openingTl = gsap.timeline({
    defaults: { ease: 'power4.inOut' },
    onComplete: function () {
      finishOpening();
      if (galleryFirst.matches) heroTl.progress(1);
      else heroTl.play();
    }
  });
  openingTl
    .to('.opening-progress i', { scaleX: 1, duration: 1.15, ease: 'power2.inOut' })
    .to('.opening-word > span', { yPercent: -4, scaleX: 1, duration: 1.4 }, .12)
    .from('.opening-index, .opening-status', { opacity: 0, y: 12, duration: .8, stagger: .1 }, .2)
    .to('.opening-word > span', { yPercent: -120, scaleX: .82, duration: 1.05 }, '+=.45')
    .to('.opening-index, .opening-status, .opening-progress', { opacity: 0, duration: .45 }, '<')
    .to('.opening-panel-b', { clipPath: 'inset(0% 0 0%)', duration: .8 }, '<.1')
    .to('.opening-panel-a, .opening-panel-b', { scaleY: 0, transformOrigin: 'top', duration: 1.15, stagger: .08 }, '>-0.05');
  if (galleryFirst.matches) openingTl.to('.opening-count', { opacity: 0, duration: .3 }, '<');
  openingTl.set('.opening', { pointerEvents: 'none' });

  gsap.to('.hero-media', {
    yPercent: 6,
    scale: 1.1,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1.2 }
  });
  gsap.to('.hero-title', {
    yPercent: 30,
    opacity: .25,
    ease: 'none',
    scrollTrigger: { trigger: '.hero', start: '25% top', end: 'bottom top', scrub: 1 }
  });

  document.querySelectorAll('.motion-heading').forEach(function (el) {
    gsap.from(el, {
      yPercent: 45,
      scaleX: .82,
      opacity: 0,
      transformOrigin: 'left bottom',
      duration: 1.5,
      ease: 'expo.out',
      scrollTrigger: { trigger: el, start: 'top 86%', once: true }
    });
  });

  document.querySelectorAll('.motion-copy, .motion-kicker').forEach(function (el) {
    gsap.from(el, {
      y: 54,
      opacity: 0,
      duration: 1.25,
      ease: 'power4.out',
      scrollTrigger: { trigger: el, start: 'top 88%', once: true }
    });
  });

  document.querySelectorAll('.motion-rule').forEach(function (el, index) {
    gsap.from(el, {
      y: 34,
      opacity: 0,
      duration: 1.05,
      delay: (index % 4) * .08,
      scrollTrigger: { trigger: el, start: 'top 90%', once: true }
    });
  });

  var portrait = document.querySelector('.about-portrait-clip');
  if (portrait) {
    gsap.fromTo(portrait, {clipPath:'inset(0% 100% 0% 0%)'}, {
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 1.65,
      ease: 'power4.inOut',
      scrollTrigger: { trigger: portrait, start: 'top 82%', once: true }
    });
    gsap.fromTo('.about-portrait img', {scale:1.14}, {
      scale: 1,
      duration: 2,
      ease: 'power3.out',
      scrollTrigger: { trigger: portrait, start: 'top 82%', once: true }
    });
  }

  var roles = ['PORTRAIT MAKER', 'COMPOSITE ARTIST', 'VISUAL STORYTELLER'];
  var roleIndex = 0;
  var roleElement = document.getElementById('hero-role');
  if (roleElement) {
    window.setInterval(function () {
      if (!hero.classList.contains('in-view')) return;
      roleIndex = (roleIndex + 1) % roles.length;
      gsap.to(roleElement, {
        y: -8, opacity: 0, duration: .28, ease: 'power2.in',
        onComplete: function () {
          roleElement.textContent = roles[roleIndex];
          gsap.fromTo(roleElement, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .45, ease: 'power3.out' });
        }
      });
    }, 2400);
  }

  gsap.to('.contact-marquee div', {
    xPercent: -50, duration: 32, ease: 'none', repeat: -1,
    scrollTrigger: { trigger: '.contact-marquee', start: 'top bottom', end: 'bottom top', toggleActions: 'play pause resume pause' }
  });

  // Animate only the newly visible frames, not every photo skipped by an anchor jump.
  if (window.IntersectionObserver) {
    var frames = new IntersectionObserver(function (entries) {
      var count = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var item = entry.target;
        frames.unobserve(item);
        var delay = Math.min(count++, 4) * .075;
        gsap.fromTo(item, {clipPath:'inset(0% 0% 100% 0%)'}, {
          clipPath:'inset(0% 0% 0% 0%)', duration:1.05, delay:delay, ease:'power4.inOut', clearProps:'clipPath'
        });
        gsap.from(item.querySelector('.masonry-media'), {
          scale:1.14, yPercent:5, duration:1.6, delay:delay, ease:'power3.out', clearProps:'transform'
        });
      });
    });
    document.querySelectorAll('.masonry-item').forEach(function (item) {
      // The first phone screen should show photos without waiting for a reveal.
      if (galleryFirst.matches && item.getBoundingClientRect().top < innerHeight) return;
      item.style.clipPath = 'inset(0% 0% 100% 0%)';
      frames.observe(item);
    });
  }

  document.querySelectorAll('.pl-row, .contact-list li').forEach(function (row) {
    gsap.fromTo(row, {clipPath:'inset(0% 100% 0% 0%)'}, {
      clipPath:'inset(0% 0% 0% 0%)', duration:1.1, ease:'power3.inOut', clearProps:'clipPath',
      scrollTrigger:{ trigger:row, start:'top 96%', once:true }
    });
  });
  document.querySelectorAll('.reveal').forEach(function (el) {
    el.classList.add('in');
    gsap.from(el, {
      y:36, opacity:0, duration:1, ease:'power4.out', clearProps:'transform,opacity',
      scrollTrigger:{ trigger:el, start:'top 96%', once:true }
    });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
