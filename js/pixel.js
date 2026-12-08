/* Meta Pixel (fora do HTML para a CSP poder bloquear scripts inline).
   O fbq já existe desde o início e guarda os eventos na fila; o script pesado da Meta
   só baixa na primeira interação ou 2 s depois de a página carregar. */
(function(w, d){
  if(w.fbq) return;
  var n = w.fbq = function(){ n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
  if(!w._fbq) w._fbq = n;
  n.push = n; n.loaded = true; n.version = '2.0'; n.queue = [];
  fbq('init', '1063603920051123');
  fbq('track', 'PageView');

  var done = false, on = ['pointerdown', 'touchstart', 'keydown', 'scroll'];
  function load(){
    if(done) return; done = true;
    on.forEach(function(e){ w.removeEventListener(e, load); });
    var s = d.createElement('script'); s.async = true;
    s.src = 'https://connect.facebook.net/en_US/fbevents.js';
    d.head.appendChild(s);
  }
  on.forEach(function(e){ w.addEventListener(e, load, {passive:true}); });
  function later(){ setTimeout(load, 2000); }
  d.readyState === 'complete' ? later() : w.addEventListener('load', later);
})(window, document);
