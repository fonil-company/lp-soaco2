(function(){
  var WA = '5586988755719';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header on scroll (rAF throttled) */
  var header = document.getElementById('header'), ticking = false;
  function onScroll(){ header.classList.toggle('scrolled', scrollY > 80); ticking = false; }
  addEventListener('scroll', function(){ if(!ticking){ requestAnimationFrame(onScroll); ticking = true; } }, {passive:true});
  onScroll();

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
  var citiesByState = null;
  var citiesLoaded = false;

  function formatPhone(value){
    var digits = value.replace(/\D/g, '').slice(0, 11);
    if(!digits) return '';
    if(digits.length <= 2) return '(' + digits;
    var local = digits.slice(2);
    var firstPartLength = digits.length > 10 ? 5 : 4;
    if(local.length <= firstPartLength) return '(' + digits.slice(0, 2) + ') ' + local;
    return '(' + digits.slice(0, 2) + ') ' + local.slice(0, firstPartLength) + '-' + local.slice(firstPartLength);
  }

  function normalizeCity(value){
    return value.trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').toLocaleLowerCase('pt-BR');
  }

  function updateCityOptions(){
    citySelect.options.length = 0;
    if(!stateSelect.value){
      citySelect.add(new Option('Selecione o estado primeiro', ''));
      citySelect.disabled = true;
      return;
    }
    if(!citiesLoaded){
      citySelect.add(new Option('Carregando cidades…', ''));
      citySelect.disabled = true;
      return;
    }
    citySelect.add(new Option('Selecione a cidade', ''));
    (citiesByState[stateSelect.value] || []).forEach(function(city){
      citySelect.add(new Option(city, city));
    });
    citySelect.disabled = false;
  }

  stateSelect.addEventListener('change', updateCityOptions);
  updateCityOptions();

  submitButton.disabled = true;
  leadStatus.textContent = 'Preparando a validação das cidades…';
  fetch('/js/cities.json?v=20261208d')
    .then(function(response){ if(!response.ok) throw new Error('HTTP ' + response.status); return response.json(); })
    .then(function(data){
      citiesByState = data;
      citiesLoaded = true;
      updateCityOptions();
      submitButton.disabled = false;
      leadStatus.textContent = 'Seus dados são usados apenas para este atendimento.';
    })
    .catch(function(error){
      console.error('[Formulário] Não foi possível carregar os municípios permitidos:', error);
      leadStatus.textContent = 'Não foi possível carregar a validação de cidades. Recarregue a página para tentar novamente.';
    });

  leadForm.elements.nome.addEventListener('input', function(){
    this.value = this.value.replace(/[^\p{L}\p{M}\s.'’-]/gu, '');
  });
  leadForm.elements.phone.addEventListener('input', function(){
    var cursorDigits = this.value.slice(0, this.selectionStart).replace(/\D/g, '').length;
    this.value = formatPhone(this.value);
    var cursor = 0, foundDigits = 0;
    while(cursor < this.value.length && foundDigits < cursorDigits){
      if(/\d/.test(this.value.charAt(cursor))) foundDigits++;
      cursor++;
    }
    this.setSelectionRange(cursor, cursor);
  });
  leadForm.addEventListener('submit', async function(e){
    e.preventDefault();
    var f = e.target, ok = true, firstError = '';
    var req = ['nome','email','phone','cidade','estado','altura'], first = null;
    req.forEach(function(n){
      var el = f[n], v = el.value.trim(), bad = !v, message = '';
      if(n === 'nome' && v && !/^[\p{L}\p{M}][\p{L}\p{M}\s.'’-]*$/u.test(v)){
        bad = true;
        message = 'Informe seu nome sem números.';
      }else if(n === 'cidade' && v && citiesLoaded){
        var stateCities = citiesByState[f.estado.value] || [];
        if(!stateCities.some(function(city){ return normalizeCity(city) === normalizeCity(v); })){
          bad = true;
          message = 'Informe uma cidade pertencente ao estado selecionado (PI ou MA).';
        }
      }else if(n === 'email' && v){
        var localPart = v.split('@')[0] || '';
        if(!/^[^\s@.][^\s@]*@(?:[A-Z0-9](?:[A-Z0-9-]*[A-Z0-9])?\.)+[A-Z]{2,}$/i.test(v) || localPart.charAt(localPart.length - 1) === '.' || localPart.indexOf('..') !== -1){
          bad = true;
          message = 'Informe um endereço de e-mail válido e completo.';
        }
      }else if(n === 'phone' && v){
        var digits = v.replace(/\D/g, '');
        if(formatPhone(v) !== v || (digits.length !== 10 && digits.length !== 11)){
          bad = true;
          message = 'Informe um telefone com DDD e 10 ou 11 números.';
        }
      }
      if(bad && !message){
        message = n === 'estado' ? 'Selecione PI ou MA.' : 'Preencha este campo.';
      }
      el.style.borderColor = bad ? '#E5484D' : '';
      if(bad){ ok = false; if(!first){ first = el; firstError = message; } }
    });
    if(!ok){ document.getElementById('leadStatus').textContent = firstError; first.focus(); return; }
    var nome = f.nome.value.trim(), email = f.email.value.trim(), tel = f.phone.value.trim(),
        cidade = f.cidade.value.trim(), uf = f.estado.value, alt = f.altura.value;
    var status = leadStatus;
    var phone = tel.replace(/\D/g, '');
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
    status.textContent = 'Enviando seus dados aos sistemas…';

    function postLead(endpoint, payload, crmName){
      return fetch(endpoint, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload),
        keepalive: true
      }).then(function(response){
        return response.text().then(function(detail){
          if(!response.ok){
            var error = new Error(crmName + ' respondeu HTTP ' + response.status);
            error.status = response.status;
            error.responseBody = detail ? detail.slice(0, 1000) : '';
            throw error;
          }
          return {crm: crmName, status: response.status};
        });
      });
    }

    var deliveries = await Promise.allSettled([
      postLead('/api/lead-umbrella', {
        nome: nome,
        whatsapp: phone,
        email: email,
        cidade: cidade,
        estado: uf,
        altura: alt
      }, 'Umbrella'),
      postLead('/api/lead', {
        name: nome,
        phone: phone,
        email: email,
        city: cidade,
        state: uf
      }, 'Fonil')
    ]);

    var failures = [];
    deliveries.forEach(function(result){
      if(result.status === 'fulfilled'){
        console.info('[Leads] ' + result.value.crm + ' aceitou a requisição (HTTP ' + result.value.status + ').');
      }else{
        console.error('[Leads] Falha no envio:', result.reason);
        failures.push(result.reason.message || 'erro de rede');
      }
    });
    if(failures.length){
      status.textContent = 'Não foi possível confirmar todos os envios: ' + failures.join(' · ') + '. Conclua o atendimento pelo WhatsApp e avise a equipe.';
    }else{
      status.textContent = 'Os dois sistemas aceitaram os dados. Conclua o atendimento pelo WhatsApp.';
    }
    submitButton.disabled = false;
  });

  /* WhatsApp tooltip nudge */
  var wa = document.getElementById('wa');
  setTimeout(function(){ wa.classList.add('show-tip'); setTimeout(function(){ wa.classList.remove('show-tip'); }, 4500); }, 6000);

  document.getElementById('y').textContent = new Date().getFullYear();
})();
