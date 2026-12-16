/* Tag do Google (Google Ads), fora do HTML para a CSP poder bloquear scripts inline.
   O gtag guarda os comandos na fila desde o início; o script do Google só baixa na
   primeira interação ou 2 s depois de a página carregar, como o Meta Pixel.

   Conversão de lead: preencha ADS_LEAD_LABEL com o rótulo da ação de conversão
   (Google Ads > Metas > Conversões > a ação > Configuração da tag). Vazio = não envia. */
(function(w, d){
  var TAG_ID = 'GT-NBB2TP97';
  var ADS_ID = 'AW-18558559061';
  var ADS_LEAD_LABEL = '2pV6CNaj5bIdENXGtJFF';

  w.dataLayer = w.dataLayer || [];
  function gtag(){ w.dataLayer.push(arguments); }
  w.gtag = gtag;
  gtag('js', new Date());
  gtag('config', TAG_ID);
  gtag('config', ADS_ID);

  /* Chamado pelo formulário uma vez por cadastro confirmado (mesmo momento do Lead do Meta) */
  w.adsLead = function(id){
    if(!ADS_LEAD_LABEL) return;
    gtag('event', 'conversion', {send_to: ADS_ID + '/' + ADS_LEAD_LABEL, transaction_id: id});
  };

  var done = false, on = ['pointerdown', 'touchstart', 'keydown', 'scroll'];
  function load(){
    if(done) return; done = true;
    on.forEach(function(e){ w.removeEventListener(e, load); });
    var s = d.createElement('script'); s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + TAG_ID;
    d.head.appendChild(s);
  }
  on.forEach(function(e){ w.addEventListener(e, load, {passive:true}); });
  function later(){ setTimeout(load, 2000); }
  d.readyState === 'complete' ? later() : w.addEventListener('load', later);
})(window, document);
