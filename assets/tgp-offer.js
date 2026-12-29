/* tgp-offer-v1 (v3 Dec 14: data-offer-value / data-offer-name for the Height Outlook test; value 0 = free check link): offer blocks on guide pages (v2 Dec 7: optional data-offer-placement / -band / -age, used on Growth Check results). Sends anonymous Google Analytics events only:
   offer_block_view (block scrolled into view), offer_click (offer button), offer_alt_click (Growth Check link).
   ?tgp_test=1 visitors are already excluded by the page's GA setup. */
(function(){
  if (window.__tgpOffer) return; window.__tgpOffer = 1;
  function ev(name, p){ try{ if (window.gtag) gtag('event', name, p || {}); }catch(e){} }
  function base(box){
    var p = { placement: box.getAttribute('data-offer-placement') || 'guide', page_slug: box.getAttribute('data-offer-page') || location.pathname };
    var band = box.getAttribute('data-offer-band'), age = box.getAttribute('data-offer-age');
    if (band) p.pct_band = band; if (age) p.age = age;
    return p;
  }
  function init(){
    var boxes = document.querySelectorAll('aside.tgp-offer');
    Array.prototype.forEach.call(boxes, function(box){
      if ('IntersectionObserver' in window) {
        var seen = false;
        var io = new IntersectionObserver(function(es){ es.forEach(function(e){
          if (e.isIntersecting && !seen) { seen = true; ev('offer_block_view', base(box)); io.disconnect(); }
        }); }, { threshold: 0.4 });
        io.observe(box);
      }
      box.addEventListener('click', function(e){
        var a = e.target && e.target.closest && e.target.closest('a');
        if (!a) return;
        var p = base(box);
        if (a.hasAttribute('data-offer')) {
          var val = a.hasAttribute('data-offer-value') ? parseFloat(a.getAttribute('data-offer-value')) : 19, nm = a.getAttribute('data-offer-name') || 'Height Outlook';
          p.offer = a.getAttribute('data-offer'); p.value = val; p.currency = 'USD'; p.transport_type = 'beacon';
          ev('offer_click', p);
          if (val > 0) { try { if (typeof fbq === 'function') fbq('trackCustom', 'KitInterest', { content_name: nm, source: p.page_slug }); } catch(x){} }
        } else {
          p.transport_type = 'beacon';
          ev('offer_alt_click', p);
        }
      }, true);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
