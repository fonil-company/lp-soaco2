(function(){
  var WA = '5586988755719';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header on scroll (rAF throttled) */
  /* A logo diminui durante a rolagem e já sumiu antes de acabar o topo (dobra 2) */
  var header = document.getElementById('header'), hero = document.getElementById('hero'), ticking = false;
  var logo = header.querySelector('.logo');
  function onScroll(){
    var end = (hero ? hero.offsetHeight : innerHeight) * 0.85;
    var s = Math.max(0, 1 - scrollY / end);
    logo.style.transform = 'scale(' + s + ')';
    header.style.visibility = s ? '' : 'hidden';
    ticking = false;
  }
  addEventListener('scroll', function(){ if(!ticking){ requestAnimationFrame(onScroll); ticking = true; } }, {passive:true});
  onScroll();

  /* Vídeo do topo: começa depois da página carregada; até lá aparece a capa (poster).
     Celular em pé usa um arquivo menor, só com a faixa central que cabe na tela. */
  (function(){
    var v = document.getElementById('heroVideo'), net = navigator.connection;
    if(!v || reduce || (net && net.saveData)) return;
    function play(){ return v.play() || Promise.resolve(); }
    function start(){
      v.src = matchMedia('(max-width:900px) and (orientation:portrait)').matches ? v.dataset.srcCelular : v.dataset.src;
      /* alguns celulares (ex.: iPhone em pouca energia) só liberam o vídeo após um toque */
      play().catch(function(){ addEventListener('touchend', function(){ play().catch(function(){}); }, {once:true, passive:true}); });
    }
    document.readyState === 'complete' ? start() : addEventListener('load', start);
  })();

  /* Hero: phrases slide sideways, background fades along */
  (function(){
    var hero = document.getElementById('hero'), tr = document.getElementById('heroTrack'),
        sl = tr.children, bgs = hero.querySelectorAll('.hero-bg img'), dots = document.getElementById('heroDots').children,
        n = sl.length, at = 0, t = null, hover = false, x0 = null;
    function load(){ bgs.forEach(function(i){ if(i.dataset.src){ i.src = i.dataset.src; i.removeAttribute('data-src'); } }); }
    function play(){ clearTimeout(t); if(!reduce && !hover && !document.hidden) t = setTimeout(function(){ show(at+1); }, 5000); }
    function show(i){
      load(); at = (i+n)%n;
      tr.style.transform = 'translateX(' + (-100*at) + '%)';
      for(var k=0;k<n;k++){ var on = k === at;
        sl[k].classList.toggle('on', on); dots[k].classList.toggle('on', on);
        dots[k].setAttribute('aria-current', on); }
      for(var b=0;b<bgs.length;b++){ bgs[b].classList.toggle('on', b === at % bgs.length); }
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

  /* Gallery: coverflow carousel, auto every 4s */
  (function(){
    var root = document.getElementById('cf'); if(!root) return;
    var cards = [].slice.call(root.querySelectorAll('.cf-card')), n = cards.length, at = 0, t = null, x0 = null, vis = false;
    function render(){
      cards.forEach(function(c,k){
        var d = k - at; if(d > n/2) d -= n; if(d < -n/2) d += n;
        c.setAttribute('data-p', Math.max(-3, Math.min(3, d)));
        c.setAttribute('aria-hidden', d !== 0);
      });
    }
    function play(){ clearInterval(t); if(!reduce && vis && !document.hidden) t = setInterval(function(){ go(at+1); }, 4000); }
    function go(i){ at = (i + n) % n; render(); }
    function nav(i){ go(i); play(); }
    document.getElementById('cfPrev').addEventListener('click', function(){ nav(at-1); });
    document.getElementById('cfNext').addEventListener('click', function(){ nav(at+1); });
    cards.forEach(function(c,k){ c.addEventListener('click', function(){ if(k !== at) nav(k); }); });
    root.addEventListener('touchstart', function(e){ x0 = e.touches[0].clientX; }, {passive:true});
    root.addEventListener('touchend', function(e){ if(x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if(Math.abs(dx) > 40) nav(at + (dx < 0 ? 1 : -1)); }, {passive:true});
    document.addEventListener('visibilitychange', play);
    new IntersectionObserver(function(en){ vis = en[0].isIntersecting; play(); }, {threshold:.2}).observe(root);
    render();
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
      cur = 0, DUR = 4000, timer = null, paused = false, started = false, loaded = false;

  function loadAll(){ if(loaded) return; loaded = true;
    document.querySelectorAll('#stack img[data-src]').forEach(function(img){ img.src = img.dataset.src; img.removeAttribute('data-src'); });
  }
  function setTrack(){}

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

  /* Lead form -> WhatsApp + CRMs */
  var leadForm = document.getElementById('leadForm');
  var leadStatus = document.getElementById('leadStatus');
  var submitButton = leadForm.querySelector('button[type="submit"]');
  var citySelect = leadForm.elements.cidade;
  var stateSelect = leadForm.elements.estado;
  var citiesByState = window.SOACO_CITIES || {};
  var delivered = {}; /* último envio aceito por endpoint: evita lead duplicado ao reenviar */

  /* Origem do anúncio, com os mesmos campos do script do Umbrella (cookies e storage gravados por ele).
     O script não envia o lead: quem envia é o proxy, então a origem precisa ir junto aqui. */
  var AD_IDS = ['utm_id', 'campaign_id', 'adset_id', 'ad_id', 'campaignid', 'adgroupid', 'creative'];
  var AD_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content',
    'gclid', 'fbclid', 'gbraid', 'wbraid', 'ttclid'].concat(AD_IDS);

  function cookie(name){
    var m = document.cookie.match('(?:^|; )' + name + '=([^;]*)');
    try{ return m ? decodeURIComponent(m[1]) : ''; }catch(e){ return ''; }
  }
  function savedTouch(read){
    try{ return JSON.parse(read()).attr || {}; }catch(e){ return {}; }
  }
  function attribution(){
    var now = {}, out = {}, query = new URLSearchParams(location.search);
    AD_KEYS.forEach(function(k){ if(query.get(k)) now[k] = query.get(k); });
    var last = savedTouch(function(){ return cookie('_umb_lt'); });
    var first = savedTouch(function(){ return localStorage.getItem('_umb_ft'); });
    /* IDs de anúncio vêm todos do mesmo clique, sem misturar campanhas */
    var ids = [now, last, first].find(function(t){ return AD_IDS.some(function(k){ return t[k]; }); }) || {};
    AD_KEYS.forEach(function(k){
      var v = AD_IDS.indexOf(k) > -1 ? ids[k] : now[k] || last[k] || first[k];
      if(v) out[k] = String(v).slice(0, 300);
    });
    ['_fbc', '_fbp'].forEach(function(k){ var v = cookie(k); if(v) out[k] = v.slice(0, 300); });
    out.landingUrl = location.href.slice(0, 1000);
    out.referrer = document.referrer.slice(0, 500);
    return out;
  }

  /* Lead do Meta: uma vez por cadastro. O mesmo ID vai ao Umbrella, para o Meta juntar
     os eventos se o CRM também enviar pelo servidor. */
  var lead = null; /* {key, id, sent, pending} do último cadastro válido */
  function newId(){
    return window.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now() + '-' + Math.random().toString(16).slice(2);
  }
  function trackLead(l){
    if(l.sent) return;
    l.sent = true;
    if(window.fbq) fbq('track', 'Lead', {}, {eventID: l.id});
    if(window.adsLead) adsLead(l.id); /* Google Ads, mesmo ID para não contar em dobro */
  }
  /* Navegador que abre o WhatsApp na mesma aba: a página sai antes da resposta do CRM */
  addEventListener('pagehide', function(){ if(lead && lead.pending) trackLead(lead); });

  /* Só os dígitos, sem 0 inicial e sem o +55 de números colados/autopreenchidos */
  function phoneDigits(value){
    var digits = value.replace(/\D/g, '').replace(/^0+/, '');
    if(digits.length > 11 && digits.indexOf('55') === 0) digits = digits.slice(2);
    return digits.slice(0, 11);
  }

  /* Celular: (86) 99999-9999 · Fixo: (86) 3222-9999 */
  function formatPhone(value){
    var digits = phoneDigits(value);
    if(!digits) return '';
    if(digits.length <= 2) return '(' + digits;
    var local = digits.slice(2);
    var firstPartLength = local.charAt(0) === '9' || local.length > 8 ? 5 : 4;
    if(local.length <= firstPartLength) return '(' + digits.slice(0, 2) + ') ' + local;
    return '(' + digits.slice(0, 2) + ') ' + local.slice(0, firstPartLength) + '-' + local.slice(firstPartLength);
  }

  function validPhone(digits){
    return /^(1[1-9]|2[12478]|3[1-578]|4[1-9]|5[1345]|6[1-9]|7[134579]|8[1-9]|9[1-9])(9\d{8}|[2-5]\d{7})$/.test(digits) &&
      !/^(\d)\1+$/.test(digits.slice(2));
  }

  function updateCityOptions(){
    var cities = citiesByState[stateSelect.value] || [];
    citySelect.options.length = 0;
    citySelect.add(new Option(stateSelect.value ? 'Selecione a cidade' : 'Selecione o estado primeiro', ''));
    cities.forEach(function(city){ citySelect.add(new Option(city, city)); });
    citySelect.disabled = !cities.length;
  }

  stateSelect.addEventListener('change', updateCityOptions);
  updateCityOptions();
  /* O navegador pode restaurar o estado ao voltar/recarregar sem disparar "change" */
  addEventListener('pageshow', function(){ if(stateSelect.value && citySelect.options.length < 2) updateCityOptions(); });

  function clearError(e){ e.target.style.borderColor = ''; e.target.removeAttribute('aria-invalid'); }
  leadForm.addEventListener('input', clearError);
  leadForm.addEventListener('change', clearError);

  leadForm.elements.nome.addEventListener('input', function(){
    var clean = this.value.replace(/[^\p{L}\p{M}\s.'’-]/gu, '').replace(/^\s+/, '').replace(/\s{2,}/g, ' ');
    if(clean === this.value) return;
    var cursor = Math.max(0, this.selectionStart - (this.value.length - clean.length));
    this.value = clean;
    this.setSelectionRange(cursor, cursor);
  });
  leadForm.elements.email.addEventListener('blur', function(){
    this.value = this.value.replace(/\s/g, '').toLowerCase();
  });
  leadForm.elements.phone.addEventListener('input', function(){
    var cursorDigits = this.value.slice(0, this.selectionStart).replace(/\D/g, '').length;
    var atEnd = this.selectionStart === this.value.length;
    this.value = formatPhone(this.value);
    var cursor = 0, foundDigits = 0;
    while(cursor < this.value.length && foundDigits < cursorDigits){
      if(/\d/.test(this.value.charAt(cursor))) foundDigits++;
      cursor++;
    }
    if(atEnd) cursor = this.value.length;
    this.setSelectionRange(cursor, cursor);
  });
  leadForm.addEventListener('submit', async function(e){
    e.preventDefault();
    var f = e.target, ok = true, firstError = '';
    var req = ['nome','email','phone','estado','cidade','altura'], first = null;
    req.forEach(function(n){
      var el = f[n], v = el.value.trim(), bad = !v, message = '';
      if(n === 'nome' && v && !/^\p{L}[\p{L}\p{M}\s.'’-]+$/u.test(v)){
        bad = true;
        message = 'Informe seu nome sem números.';
      }else if(n === 'cidade' && v && (citiesByState[f.estado.value] || []).indexOf(v) === -1){
        bad = true;
        message = 'Selecione uma cidade do estado escolhido.';
      }else if(n === 'email' && v){
        var localPart = v.split('@')[0] || '';
        if(!/^[^\s@.][^\s@]*@(?:[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?\.)+[A-Z]{2,}$/i.test(v) || localPart.charAt(localPart.length - 1) === '.' || localPart.indexOf('..') !== -1){
          bad = true;
          message = 'Informe um endereço de e-mail válido e completo.';
        }
      }else if(n === 'phone' && v){
        if(!validPhone(phoneDigits(v))){
          bad = true;
          message = 'Informe um telefone válido com DDD. Ex.: (86) 9 + 8 números.';
        }
      }
      if(bad && !message){
        message = {estado:'Selecione PI ou MA.', cidade:'Selecione a cidade.', altura:'Selecione a altura disponível.'}[n] || 'Preencha este campo.';
      }
      el.style.borderColor = bad ? '#E5484D' : '';
      el.setAttribute('aria-invalid', bad);
      if(bad){ ok = false; if(!first){ first = el; firstError = message; } }
    });
    if(!ok){ document.getElementById('leadStatus').textContent = firstError; first.focus(); return; }
    var nome = f.nome.value.trim(), email = f.email.value.trim().toLowerCase(), tel = formatPhone(f.phone.value),
        cidade = f.cidade.value.trim(), uf = f.estado.value, alt = f.altura.value;
    var status = leadStatus;
    var phone = phoneDigits(tel);
    var msg = 'Olá, Só Aço! Quero um orçamento.%0A%0A' +
      '*Nome:* ' + encodeURIComponent(nome) + '%0A' +
      '*E-mail:* ' + encodeURIComponent(email) + '%0A' +
      '*WhatsApp:* ' + encodeURIComponent(tel) + '%0A' +
      '*Cidade:* ' + encodeURIComponent(cidade + ' - ' + uf) + '%0A' +
      '*Altura disponível:* ' + encodeURIComponent(alt);
    /* Abre durante o clique para evitar bloqueio de pop-up enquanto aguardamos os CRMs. */
    window.open('https://wa.me/' + WA + '?text=' + msg, '_blank', 'noopener');

    if(f._hp.value) return;
    submitButton.disabled = true;
    status.textContent = 'Enviando seus dados…';

    var leadKey = [nome, email, phone, cidade, uf, alt].join('|');
    if(!lead || lead.key !== leadKey) lead = {key: leadKey, id: newId(), sent: false, pending: false};
    var current = lead;
    current.pending = true;

    function postLead(endpoint, payload, extra){
      if(delivered[endpoint] === leadKey) return Promise.resolve();
      var body = JSON.stringify(Object.assign({}, extra, payload));
      return fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: body,
        keepalive: true
      }).then(function(response){
        if(!response.ok) throw new Error(endpoint + ' respondeu HTTP ' + response.status);
        delivered[endpoint] = leadKey;
        trackLead(current); /* cadastro confirmado por um CRM */
      });
    }

    var deliveries = await Promise.allSettled([
      /* Umbrella */
      postLead('/api/lead-umbrella', {
        nome: nome,
        whatsapp: phone,
        email: email,
        cidade: cidade,
        estado: uf,
        altura: alt
      }, Object.assign(attribution(), {event_id: current.id, browserEventId: current.id})),
      /* Fonil */
      postLead('/api/lead', {
        name: nome,
        phone: phone,
        email: email,
        city: cidade,
        state: uf
      })
    ]);

    current.pending = false;
    var failures = deliveries.filter(function(result){ return result.status === 'rejected'; });
    failures.forEach(function(result){ console.error('[Leads] Falha no envio:', result.reason.message); });
    status.textContent = failures.length
      ? 'Não conseguimos confirmar o envio. Conclua o atendimento pelo WhatsApp.'
      : 'Recebemos seus dados! Conclua o atendimento pelo WhatsApp.';
    submitButton.disabled = false;
  });

  /* WhatsApp tooltip nudge */
  var wa = document.getElementById('wa');
  setTimeout(function(){ wa.classList.add('show-tip'); setTimeout(function(){ wa.classList.remove('show-tip'); }, 4500); }, 6000);

  document.getElementById('y').textContent = new Date().getFullYear();
})();
