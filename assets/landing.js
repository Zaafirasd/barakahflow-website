(() => {
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const all = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const root = document.documentElement;
  const bar = $('.bar');
  const menu = $('.menu');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');

  function menuOpen(open) {
    bar.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
  }
  menu.addEventListener('click', () => {
    const open = !bar.classList.contains('open');
    menuOpen(open);
    if (open) $('#nav a').focus({ preventScroll: true });
  });
  document.addEventListener('click', e => {
    if (!menu.contains(e.target)) menuOpen(false);
  });
  document.addEventListener('focusin', e => {
    if (!bar.contains(e.target)) menuOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && bar.classList.contains('open')) {
      menuOpen(false);
      menu.focus();
    }
  });
  const header = $('header');
  const headings = all('article h2');
  const links = all('.contents a');
  function onScroll() {
    header.classList.toggle('scrolled', scrollY > 3);
    if (!headings.length) return;
    const active = headings.findLastIndex(el => el.getBoundingClientRect().top <= header.offsetHeight + 50);
    links.forEach((link, i) => {
      if (i === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  new ResizeObserver(() => {
    root.style.setProperty('--header-height', header.offsetHeight + 'px');
  }).observe(header);
  if (!$('.hero')) return;

  const hero = $('.hero');
  function replay() {
    hero.classList.remove('enter');
    // Flush the previous run before restarting the CSS timelines together.
    void hero.offsetWidth;
    hero.classList.add('enter');
  }
  $('.replay').addEventListener('click', replay);
  if (root.classList.contains('preparing')) {
    const shots = all('.assembly img');
    // Wait for the actual card artwork so the first frame is complete on slower connections.
    Promise.allSettled(shots.map(img => img.decode())).then(() => {
      if (root.classList.contains('preparing') && !scrollY && !reduced.matches) replay();
      root.classList.remove('preparing');
    });
  }
  hero.addEventListener('animationend', e => {
    if (e.animationName === 'sheen') hero.classList.remove('enter');
  });
  reduced.addEventListener('change', () => hero.classList.remove('enter'));

  if ('IntersectionObserver' in window) {
    const arrival = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        arrival.unobserve(entry.target);
        if (reduced.matches || entry.boundingClientRect.top < 0) continue;
        const motion = entry.target.animate([
          {transform:'translateY(22px)',opacity:.55},
          {transform:'translateY(0)',opacity:1}
        ], {duration:500,easing:'cubic-bezier(.23,1,.32,1)'});
        const stop = () => motion.cancel();
        reduced.addEventListener('change',stop);
        motion.finished.catch(() => {}).finally(() => reduced.removeEventListener('change',stop));
      }
    }, {threshold:.14});
    for (const element of all('.device,.editions,.calculation')) arrival.observe(element);
  }

  // Keep the last decoded screen underneath the incoming image during the dissolve.
  // Ignore stale decodes when the visitor moves through several steps quickly.
  async function display(host, key, alt, themed = true) {
    const src = () => '/assets/' + key + (themed ? '-' + root.dataset.theme : '') + '.webp';
    const previous = $('.current', host);
    const image = new Image();
    host.pending = image;
    $('.image-error', host)?.remove();
    if (previous.getAttribute('src') === src() && previous.naturalWidth) return true;
    image.alt = alt;
    image.className = 'pending';
    if (themed) image.dataset.themed = key;
    do {
      image.src = src();
      try { await image.decode(); }
      catch {
        if (host.pending === image) {
          const error = document.createElement('button');
          error.className = 'image-error';
          error.textContent = 'Preview unavailable. Try again';
          error.onclick = () => { error.remove(); display(host, key, alt, themed); };
          host.append(error);
        }
        return;
      }
      if (host.pending !== image) return;
    } while (image.getAttribute('src') !== src());
    for (const old of all('img:not(.current)', host)) old.remove();
    previous.className = 'outgoing';
    previous.setAttribute('aria-hidden','true');
    host.append(image);
    void image.offsetWidth;
    image.className = 'current';
    if (!reduced.matches && key === 'entry') {
      image.animate([{transform:'translateY(14%)'},{transform:'translateY(0)'}],
        {duration:250,easing:'cubic-bezier(.23,1,.32,1)'});
    }
    setTimeout(() => previous.remove(), 260);
    return true;
  }
  function select(buttons, selected) {
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === selected));
  }

  const screens = {
    home: ['What’s left this month?', 'You have AED 2,911.85 left in your budget. See what changes when you log a café visit.', 'Log AED 35.50', 'Home with the Emerald Barakah Card, three accounts, budget and savings.'],
    entry: ['A café visit, under Dining.', 'The example is ready to save. It uses AED 35.50 from Everyday and updates your Dining budget.', 'Save sample expense', 'New transaction sheet with an AED 35.50 expense and Dining selected.'],
    saved: ['AED 2,876.35 left this month.', 'Your budget fell by AED 35.50. The balance across your accounts is now AED 12,445.10.', 'Restart example', 'Updated Home with 44% of the budget used after the sample expense.'],
    budget: ['See what’s left by category.', 'After the café visit, you have AED 395.80 left for Dining. Switch between spending and remaining amounts in the app.', 'Explore bills', 'Budget with a semicircular gauge and category limits, including Dining.'],
    bills: ['Know what’s coming up.', 'See which bills and subscriptions are due this month. Mark payments you’ve made and keep track of trial end dates.', 'Explore savings', 'December bill calendar showing four payments, including the electricity bill due on the 18th.'],
    savings: ['An Umrah fund, one step at a time.', 'Set a target and log each contribution. This fund has reached AED 4,500 of its AED 7,500 goal.', 'Explore accounts', 'Umrah savings goal at 60%, with a separate emergency fund.'],
    wallet: ['Cash and accounts together.', 'Record balances for everyday spending, reserves and cash. A transfer between them keeps the combined total the same.', 'Explore insights', 'Accounts showing a combined AED 12,445.10 across Everyday, Reserve and Pocket cash.'],
    spending: ['Where did the week go?', 'See how spending changes by day and category. In this sample week, groceries account for 46% of spending.', 'Return to spending', 'Insights showing weekly spending of AED 850.20 and a category breakdown.']
  };
  const next = {home:'entry',entry:'saved',saved:'home',budget:'bills',bills:'savings',savings:'wallet',wallet:'spending',spending:'home'};
  const steps = all('[data-step]');
  let screen = 'home';
  function tour(key) {
    screen = key;
    const [title, text, action, alt] = screens[key];
    const active = steps.find(b => b.dataset.step === key) || steps[0];
    select(steps, active);
    $('#step-title').textContent = title;
    $('#step-text').textContent = text;
    $('#try span').textContent = action;
    display($('#phone'), key, alt);
  }
  for (const b of steps) b.onclick = () => tour(b.dataset.step);
  for (const link of all('[data-go]')) link.onclick = () => tour(link.dataset.go);
  $('#try').onclick = () => tour(next[screen]);
  // A self-contained player. The selected screen in the inline tour is independent.
  const viewer = $('.viewer');
  const play = $('#play');
  const slides = $('.slides');
  const sequence = [
    ['home', 'Start with your month.', 'You have AED 2,911.85 left in your budget. Tap Add to record a café visit.', 73, 3, 23, 7],
    ['entry', 'Record the expense.', 'Enter AED 35.50, choose Dining and save it to Everyday.', 4, 91, 92, 8],
    ['saved', 'Your budget updates.', 'You now have AED 2,876.35 left. Your savings haven’t changed.', 5, 57, 45, 22.5],
    ['budget', 'Check your limits.', 'After the café visit, AED 395.80 remains in your Dining budget.', 5, 66, 90, 9],
    ['bills', 'Plan for bills.', 'The next bill is due on 18 December. Record it here after paying it separately.', 5, 54, 90, 9],
    ['savings', 'Save for Umrah.', 'Your Umrah fund has reached 60% of its AED 7,500 target.', 4, 10, 92, 32],
    ['wallet', 'See all your balances.', 'Everyday, Reserve and Pocket cash add up to AED 12,445.10.', 5, 8, 90, 10],
    ['spending', 'Review your week.', 'Compare daily spending and see which categories took up the most of your budget.', 5, 37, 90, 25]
  ];
  let slide, playing, timer, request = 0;
  const last = sequence.length - 1;
  const meter = $('.timeline span');
  const dwell = 5200;
  function playback(run) {
    clearTimeout(timer);
    playing = run;
    const done = !playing && slide === last;
    play.dataset.state = run ? 'pause' : done ? 'replay' : 'play';
    play.setAttribute('aria-label', (run ? 'Pause' : done ? 'Replay' : 'Play') + ' tour');
    if (viewer.open && ((slide === last && document.activeElement.matches('#next,.spot')) ||
      (slide === 0 && document.activeElement.matches('#previous')))) play.focus({preventScroll:true});
    $('#previous').disabled = !slide;
    $('#next').disabled = slide === last;
    $('.spot').disabled = slide === last;
    const progress = meter.getAnimations()[0];
    if (progress && !run && progress.playState === 'running' && !done) {
      progress.pause();
      return;
    }
    const resume = run && progress?.playState === 'paused';
    if (!resume) {
      progress?.cancel();
      meter.style.transform = 'scaleX(' + (slide + 1) / sequence.length + ')';
    }
    if (!run) return;
    const duration = resume ? dwell - progress.currentTime : dwell;
    if (resume) progress.play();
    else if (!reduced.matches) {
      meter.animate(
        [{transform:'scaleX(' + slide / sequence.length + ')'}, {transform:meter.style.transform}],
        {duration:dwell,easing:'linear'}
      );
    }
    timer = setTimeout(() => {
      if (slide === last) playback(false);
      else frame(slide + 1, true);
    }, duration);
  }
  async function frame(index, run = false) {
    if (index < 0 || index > last) return;
    const token = ++request;
    slide = index;
    meter.getAnimations().forEach(effect => effect.cancel());
    playback(false);
    const [key, heading, caption, x, y, w, h] = sequence[index];
    const shot = $('.shot');
    shot.classList.remove('marked');
    const ready = await display(slides, key, screens[key][3]);
    if (token !== request || !viewer.open) return;
    $('.count').textContent = (index + 1) + ' / ' + sequence.length;
    $('.spoken h2').textContent = heading;
    $('.spoken p').textContent = caption;
    if (!ready) {
      const retry = $('.image-error', slides);
      if (retry) retry.onclick = () => frame(index, run);
      return;
    }
    Object.assign($('.spot').style, {left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
    shot.classList.add('marked');
    playback(run && !document.hidden);
  }
  function watch(index) {
    viewer.showModal();
    frame(index, !reduced.matches && index < last);
  }
  $('#watch').onclick = e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    watch(0);
  };
  $('.expand').onclick = () => watch(sequence.findIndex(([key]) => key === screen));
  play.onclick = () => {
    if (!playing && slide === last) frame(0, true);
    else playback(!playing);
  };
  $('#previous').onclick = () => frame(slide - 1);
  $('#next').onclick = () => frame(slide + 1);
  $('.spot').onclick = () => frame(slide + 1);
  $('#close').onclick = () => viewer.close();
  viewer.onclose = () => { request++; playback(false); };
  viewer.onclick = e => {
    if (e.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) viewer.close();
  };
  document.addEventListener('keydown',e => {
    if (!viewer.open) return;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      frame(slide + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  const stop = () => { if (viewer.open) playback(false); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  reduced.addEventListener('change', stop);

  const editions = [
    ['essential','Essential','Yusr, ease','Your first design, available when you create an account.'],
    ['emerald','Emerald','Sabr, patience','Unlocks with your first accepted check-in.'],
    ['midnight-gold','Midnight Gold','Shukr, gratitude','Unlocks after three accepted weekly check-ins following your first check-in.'],
    ['pearl-platinum','Pearl Platinum','Ihsan, excellence','Unlocks after eight accepted weekly check-ins and two full financial-period reviews.']
  ];
  const swatches = all('[data-edition]');
  let edition = 0;
  function chooseCard(index) {
    edition = (index + editions.length) % editions.length;
    const [id, name, word, description] = editions[edition];
    select(swatches, swatches[edition]);
    const title = $('.card-caption h3');
    const meaning = document.createElement('span');
    meaning.textContent = '· ' + word;
    title.replaceChildren(name + ' ', meaning);
    $('.card-caption p').textContent = description;
    display($('.editions'), id, name + ' Barakah Card. ' + word, edition === 0);
  }
  for (const b of swatches) b.onclick = () => chooseCard(+b.dataset.edition);
  for (const b of all('[data-move]')) b.onclick = () => chooseCard(edition + Number(b.dataset.move));
  $('.hero-card').onclick = () => chooseCard(1);
  const cards = $('.editions');
  let swipe;
  cards.addEventListener('pointerdown', e => {
    if (e.isPrimary && e.pointerType !== 'mouse') swipe = e;
  });
  cards.addEventListener('pointercancel', () => { swipe = null; });
  cards.addEventListener('pointerup', e => {
    if (swipe?.pointerId !== e.pointerId) return;
    const distance = e.clientX - swipe.clientX;
    if (Math.abs(distance) > 42 && Math.abs(distance) > Math.abs(e.clientY - swipe.clientY)) {
      chooseCard(edition + (distance < 0 ? 1 : -1));
    }
    swipe = null;
  });
  $('.swatches').onkeydown = e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    chooseCard(edition + (e.key === 'ArrowRight' ? 1 : -1));
    swatches[edition].focus();
  };
  const study = {
    wealth: ['Start with cash and savings, then add other assets and debts that apply to you.', 'Wealth step with the calculator’s sample cash entry.'],
    zakat: ['Choose the school you follow or compare four approaches. Review the assumptions behind the estimate.', 'Method step with the four schools and an option to compare them.'],
    timing: ['Check when your wealth reached the threshold. If you’re unsure, you can view a projection separately from an estimate due today.', 'Timing step asking whether a full lunar year has passed.']
  };
  const questions = all('[data-zakat]');
  for (const b of questions) b.onclick = () => {
    const key = b.dataset.zakat;
    select(questions, b);
    $('#explanation').textContent = study[key][0];
    display($('.calculation'), key, study[key][1]);
  };
})();

(() => {
  // Only the public homepage sends visit and launch counters.
  if (!document.querySelector(".landing")) return;
  if (!['barakahflowapp.com', 'barakahflow-website.vercel.app'].includes(location.hostname)) return;
  function track(metric) {
    fetch('https://app.barakahflowapp.com/api/analytics/website', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ metric }), keepalive: true }).catch(() => {});
  }
  try { if (!sessionStorage.getItem('bf_visited')) { sessionStorage.setItem('bf_visited', '1'); track('website_visit'); } } catch { /* Analytics never blocks the page. */ }
  document.querySelectorAll('[data-track]').forEach(link => link.addEventListener('click', () => {
    if (link.dataset.track === 'apk') track('website_apk_download');
    else if (/iPad|iPhone|iPod/.test(navigator.userAgent)) track('website_ios_launch');
    else if (/Android/.test(navigator.userAgent)) track('website_android_launch');
  }, { once: true }));
})();
