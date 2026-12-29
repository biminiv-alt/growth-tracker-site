/* tgp-ho-mini-v1 (Dec 25, 2026): sends parents from a guide straight into the free Height Outlook check with his numbers filled in.
   1) <div class="tgp-ho-mini" data-page="SLUG" [data-age="12"]></div> renders a small age + height form.
   2) On average-height age pages, a link appears under the percentile result (#calcBtn) carrying his height.
   Events: ho_mini_view, ho_mini_submit, age_calc_to_height_outlook. ?tgp_test=1 visitors are already excluded by the page's GA setup. */
(function(){
  if (window.__tgpHoMini) return; window.__tgpHoMini = 1;
  function ev(n,p){ try{ if (window.gtag) gtag('event', n, p||{}); }catch(e){} }
  function url(page, age, ft, inch, medium){
    var q = [];
    if (age) q.push('age='+encodeURIComponent(age));
    if (ft) q.push('ft='+encodeURIComponent(ft));
    if (inch !== '' && inch != null && !isNaN(inch)) q.push('in='+encodeURIComponent(inch));
    q.push('utm_source='+encodeURIComponent(page), 'utm_medium='+medium, 'utm_campaign=height-outlook');
    return '/height-outlook/?' + q.join('&');
  }
  var css = '.tgp-ho-mini{max-width:680px;margin:1.6rem auto;padding:1.15rem 1.25rem;border:1px solid #b8935a;background:#fffdf8;border-radius:12px;font-family:Inter,system-ui,sans-serif;line-height:1.45;box-sizing:border-box}'+
    '.tgp-ho-mini h3{margin:0 0 .3rem;font-size:1.05rem;color:#1a2e26;font-weight:600}.tgp-ho-mini p{margin:0 0 .75rem;font-size:.93rem;color:#4a5d55}'+
    '.tgp-ho-mini form{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center}.tgp-ho-mini select,.tgp-ho-mini input{font:inherit;font-size:1rem;padding:.55rem .6rem;border:1px solid #d9d0c1;border-radius:8px;background:#fff;color:#1a2e26}'+
    '.tgp-ho-mini input{width:4.6rem}.tgp-ho-mini button{font:inherit;font-weight:600;font-size:1rem;padding:.6rem 1rem;border:0;border-radius:8px;background:#b8935a;color:#fff;cursor:pointer}'+
    '.tgp-ho-mini small{display:block;margin-top:.55rem;font-size:.8rem;color:#6b7b74}.tgp-ho-next{display:none;margin-top:.8rem;font-weight:600}.tgp-ho-next.on{display:block}.tgp-ho-next a{color:#1a2e26;text-decoration:underline;text-decoration-color:#b8935a}';
  function addCss(){ var s=document.createElement('style'); s.textContent=css; document.head.appendChild(s); }
  function mini(box){
    var page = box.getAttribute('data-page') || location.pathname.replace(/\//g,'');
    var fixedAge = box.getAttribute('data-age');
    var ages = ''; for (var a=8;a<=18;a++) ages += '<option value="'+a+'">'+a+' years old</option>';
    box.innerHTML = '<h3>'+(box.getAttribute('data-title')||'Everyone says he&#x27;ll grow. See his numbers.')+'</h3>'+
      '<p>'+(box.getAttribute('data-text')||'Enter his age and height. Add your heights on the next screen and see where he ranks and the adult height his numbers point to.')+'</p>'+
      '<form novalidate>'+(fixedAge?'':'<select aria-label="His age" name="age"><option value="">His age</option>'+ages+'</select>')+
      '<input type="number" name="ft" inputmode="numeric" min="3" max="7" placeholder="ft" aria-label="His height, feet">'+
      '<input type="number" name="in" inputmode="decimal" min="0" max="11.5" step="0.5" placeholder="in" aria-label="His height, inches">'+
      '<button type="submit">Show me his numbers</button></form>'+
      '<small>Free, no email needed. CDC growth charts. A range, not a promise.</small>';
    var f = box.querySelector('form');
    f.addEventListener('submit', function(e){
      e.preventDefault();
      var age = fixedAge || (f.age && f.age.value) || '', ft = f.ft.value, inch = f['in'].value;
      ev('ho_mini_submit', { page_slug: page, age: age, has_height: ft ? 1 : 0, transport_type: 'beacon' });
      location.href = url(page, age, ft, inch, 'mini-form');
    });
    if ('IntersectionObserver' in window){ var seen=false, io=new IntersectionObserver(function(es){ es.forEach(function(x){ if(x.isIntersecting && !seen){ seen=true; ev('ho_mini_view',{page_slug:page}); io.disconnect(); } }); },{threshold:0.5}); io.observe(box); }
  }
  function ageCalc(){
    var btn = document.getElementById('calcBtn'), res = document.getElementById('result');
    var m = location.pathname.match(/average-height-(\d+)-year-old-boy/);
    if (!btn || !res || !m) return;
    var age = m[1], page = 'average-height-'+age+'-year-old-boy';
    var d = document.createElement('div'); d.className = 'tgp-ho-next';
    d.innerHTML = 'Next: <a href="'+url(page, age, '', '', 'calc-result')+'">see how tall he is likely to end up, with his height filled in (free, no email)</a>';
    res.appendChild(d);
    btn.addEventListener('click', function(){
      var ft = (document.getElementById('ftIn')||{}).value, inch = (document.getElementById('inIn')||{}).value;
      if (!ft) return;
      d.querySelector('a').href = url(page, age, ft, inch, 'calc-result');
      d.classList.add('on');
    });
    d.querySelector('a').addEventListener('click', function(){ ev('age_calc_to_height_outlook', { page_slug: page, age: age, transport_type: 'beacon' }); });
  }
  function init(){ addCss(); Array.prototype.forEach.call(document.querySelectorAll('.tgp-ho-mini'), mini); ageCalc(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
