(function(){
  var WA = '5586988755719';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header on scroll (rAF throttled) */
  var header = document.getElementById('header'), ticking = false;
  function onScroll(){ header.classList.toggle('scrolled', scrollY > 80); ticking = false; }
  addEventListener('scroll', function(){ if(!ticking){ requestAnimationFrame(onScroll); ticking = true; } }, {passive:true});
  onScroll();

  /* Problem boxes: highlight follows the pointer */
  var pboxes = document.querySelectorAll('.pbox');
  pboxes.forEach(function(b){ b.addEventListener('mouseenter', function(){
    pboxes.forEach(function(o){ o.classList.toggle('active', o === b); }); }); });

  /* Hero: phrases slide sideways, background fades along */
  (function(){
    var hero = document.getElementById('hero'), tr = document.getElementById('heroTrack'),
        sl = tr.children, bgs = hero.querySelectorAll('.hero-bg img'), dots = document.getElementById('heroDots').children,
        n = sl.length, at = 0, t = null, hover = false, x0 = null;
    function load(){ bgs.forEach(function(i){ if(i.dataset.src){ i.src = i.dataset.src; i.removeAttribute('data-src'); } }); }
    function play(){ clearTimeout(t); if(!reduce && !hover && !document.hidden) t = setTimeout(function(){ show(at+1); }, 6000); }
    function show(i){
      load(); at = (i+n)%n;
      tr.style.transform = 'translateX(' + (-100*at) + '%)';
      for(var k=0;k<n;k++){ var on = k === at;
        sl[k].classList.toggle('on', on); bgs[k].classList.toggle('on', on); dots[k].classList.toggle('on', on);
        dots[k].setAttribute('aria-current', on); }
      play();
    }
    document.getElementById('heroPrev').addEventListener('click', function(){ show(at-1); });
    document.getElementById('heroNext').addEventListener('click', function(){ show(at+1); });
    [].forEach.call(dots, function(d,k){ d.addEventListener('click', function(){ show(k); }); });
    var view = tr.parentNode;
    view.addEventListener('mouseenter', function(){ hover = true; play(); });
    view.addEventListener('mouseleave', function(){ hover = false; play(); });
    hero.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    hero.addEventListener('touchend', function(e){ if(x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      hover = false; if(Math.abs(dx) > 50) show(at + (dx < 0 ? 1 : -1)); }, {passive:true});
    document.addEventListener('visibilitychange', play);
    document.readyState === 'complete' ? load() : addEventListener('load', load);
    play();
  })();

  /* Partner logos: 4 copies of the row for a seamless loop on wide screens */
  var lrow = document.querySelector('.logos-row');
  if(lrow){ var base = [].slice.call(lrow.children);
    for(var r = 0; r < 3; r++) base.forEach(function(n){ var c = n.cloneNode(true); c.setAttribute('aria-hidden','true'); lrow.appendChild(c); }); }

  /* Reveal on scroll + counters */
  function count(el){
    var to = +el.dataset.count, suf = el.dataset.suffix || '', t0 = null, dur = 1600;
    function step(t){ if(!t0) t0 = t; var p = Math.min((t-t0)/dur,1), e = 1-Math.pow(1-p,3);
      el.textContent = Math.round(to*e) + suf; if(p<1) requestAnimationFrame(step); }
    reduce ? (el.textContent = to + suf) : requestAnimationFrame(step);
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(!en.isIntersecting) return;
      en.target.classList.add('in');
      en.target.querySelectorAll('[data-count]').forEach(count);
      io.unobserve(en.target);
    });
  }, {threshold:.15, rootMargin:'0px 0px -40px 0px'});
  document.querySelectorAll('.rv').forEach(function(el){ io.observe(el); });

  /* Image fallback: keep gradient if an image fails */
  document.querySelectorAll('.ph img, .hero-bg img').forEach(function(img){
    img.addEventListener('error', function(){ img.style.visibility = 'hidden'; });
  });

  /* ===== WHY CHOOSE US: tabs + stacked images + text ===== */
  var steps = [].slice.call(document.querySelectorAll('.step')),
      scenes = [].slice.call(document.querySelectorAll('#stack .scene')),
      texts = [].slice.call(document.querySelectorAll('#texts .txt')),
      track = document.getElementById('track'),
      whyBody = document.getElementById('whyBody'),
      stepsEl = document.getElementById('steps'),
      cur = 0, DUR = 6500, timer = null, paused = false, started = false, loaded = false;

  function loadAll(){ if(loaded) return; loaded = true;
    document.querySelectorAll('#stack img[data-src]').forEach(function(img){ img.src = img.dataset.src; img.removeAttribute('data-src'); });
  }
  function setTrack(i){ track.style.transform = 'scaleX(' + (i/(steps.length-1)) + ')'; }

  function go(i, user){
    if(i === cur) return;
    loadAll();
    var prev = cur; cur = (i + steps.length) % steps.length;
    scenes[prev].classList.remove('on'); scenes[prev].classList.add('out');
    setTimeout(function(){ scenes[prev].classList.remove('out'); }, 600);
    scenes[cur].classList.add('on');
    texts[prev].classList.remove('on'); texts[cur].classList.add('on');
    steps.forEach(function(s,k){ var a = k === cur; s.classList.toggle('active', a); s.setAttribute('aria-selected', a);
      if(a){ var b = s.querySelector('.bar b'); b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } });
    setTrack(cur);
    restart();
  }
  function restart(){ clearTimeout(timer); if(!paused && started && !reduce) timer = setTimeout(function(){ go(cur+1); }, DUR); }
  function setPaused(p){ paused = p; stepsEl.classList.toggle('paused', p); document.querySelectorAll('.step.active .bar b').forEach(function(b){ b.style.animationPlayState = p ? 'paused' : 'running'; }); p ? clearTimeout(timer) : restart(); }

  steps.forEach(function(s){ s.addEventListener('click', function(){ go(+s.dataset.i, true); }); });
  stepsEl.addEventListener('keydown', function(e){
    if(e.key === 'ArrowRight'){ go(cur+1); steps[cur].focus(); }
    if(e.key === 'ArrowLeft'){ go(cur-1); steps[cur].focus(); }
  });
  whyBody.addEventListener('mouseenter', function(){ setPaused(true); });
  whyBody.addEventListener('mouseleave', function(){ setPaused(false); });

  /* swipe on mobile */
  var sx = null;
  whyBody.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, {passive:true});
  whyBody.addEventListener('touchend', function(e){ if(sx === null) return; var dx = e.changedTouches[0].clientX - sx;
    if(Math.abs(dx) > 50) go(cur + (dx < 0 ? 1 : -1)); sx = null; }, {passive:true});

  /* start autoplay only when visible; preload other scenes then */
  var bar0 = steps[0].querySelector('.bar b'); bar0.style.animationPlayState = 'paused';
  new IntersectionObserver(function(en){
    var vis = en[0].isIntersecting;
    if(vis){ loadAll(); if(!started){ started = true; bar0.style.animationPlayState = 'running'; } setPaused(false); }
    else if(started){ setPaused(true); }
  }, {threshold:.35}).observe(whyBody);

  /* Lead form -> WhatsApp */
  document.getElementById('leadForm').addEventListener('submit', function(e){
    e.preventDefault();
    var f = e.target, ok = true;
    var req = ['nome','phone','cidade'], first = null;
    req.forEach(function(n){
      var el = f[n], v = el.value.trim();
      var bad = n === 'phone' ? v.replace(/\D/g,'').length < 10 : !v;
      el.style.borderColor = bad ? '#E5484D' : '';
      if(bad){ ok = false; if(!first) first = el; }
    });
    if(!ok){ first.focus(); return; }
    /* Lead -> Umbrella CRM (Só Aço) */
    if(!f._hp.value && window.UmbrellaTrack){
      try{
        window.UmbrellaTrack.submit({
          name: f.nome.value.trim(),
          phone: f.phone.value.trim(),
          company: f.empresa.value.trim(),
          city: f.cidade.value.trim(),
          product: f.produto.value,
          message: f.msg.value.trim()
        });
      }catch(err){}
    }
    var msg = 'Olá, Só Aço! Quero um orçamento.%0A%0A' +
      '*Nome:* ' + encodeURIComponent(f.nome.value.trim()) + '%0A' +
      '*WhatsApp:* ' + encodeURIComponent(f.phone.value.trim()) + '%0A' +
      (f.empresa.value.trim() ? '*Empresa:* ' + encodeURIComponent(f.empresa.value.trim()) + '%0A' : '') +
      '*Cidade:* ' + encodeURIComponent(f.cidade.value.trim()) + '%0A' +
      '*Interesse:* ' + encodeURIComponent(f.produto.value) +
      (f.msg.value.trim() ? '%0A*Mensagem:* ' + encodeURIComponent(f.msg.value.trim()) : '');
    window.open('https://wa.me/' + WA + '?text=' + msg, '_blank', 'noopener');
  });

  /* WhatsApp tooltip nudge */
  var wa = document.getElementById('wa');
  setTimeout(function(){ wa.classList.add('show-tip'); setTimeout(function(){ wa.classList.remove('show-tip'); }, 4500); }, 6000);

  document.getElementById('y').textContent = new Date().getFullYear();
})();
