(function(){
  'use strict';
  // ---- Salon contact settings (edit here) ----
  var SALON_PHONE_SMS = '+18456638620';
  var SALON_EMAIL = 'fathyskins@gmail.com';
  var SITE_URL = 'https://howardcox6874.github.io/faiths-salon-mockup/';
  var $ = function(id){return document.getElementById(id);};

  document.getElementById('yr').textContent = new Date().getFullYear();

  // ---- Booking form ----
  var form = $('booking-form'), dateEl = $('date');
  var today = new Date(); today.setMinutes(today.getMinutes()-today.getTimezoneOffset());
  dateEl.min = today.toISOString().slice(0,10);

  function prettyDate(v){
    if(!v) return '';
    var p = v.split('-'); var d = new Date(+p[0], +p[1]-1, +p[2]);
    return d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
  }
  function validate(){
    var ok = true, req = ['svc','date','time','name','phone'];
    req.forEach(function(id){
      var el = $(id), bad = !el.value.trim();
      el.classList.toggle('invalid', bad); if(bad) ok = false;
    });
    var err = $('form-error');
    err.hidden = ok;
    if(!ok) err.textContent = 'Please fill in the service, date, time, your name and phone number.';
    return ok;
  }
  ['svc','date','time','name','phone'].forEach(function(id){
    var el = $(id);
    el.addEventListener('input', function(){ el.classList.remove('invalid'); if(['svc','date','time','name','phone'].every(function(i){return $(i).value.trim();})) $('form-error').hidden = true; });
    el.addEventListener('change', function(){ el.classList.remove('invalid'); if(['svc','date','time','name','phone'].every(function(i){return $(i).value.trim();})) $('form-error').hidden = true; });
  });
  function buildMessage(){
    var lines = [
      "Hi Rolling Heads Alternative Hair Salon! I'd like to request an appointment:",
      'Service: ' + $('svc').value,
      'Date: ' + prettyDate($('date').value) + ' (' + $('time').value + ')',
      'Name: ' + $('name').value.trim(),
      'Phone: ' + $('phone').value.trim()
    ];
    if($('email').value.trim()) lines.push('Email: ' + $('email').value.trim());
    if($('notes').value.trim()) lines.push('Notes: ' + $('notes').value.trim());
    lines.push('Please confirm. Thank you!');
    return lines.join('\n');
  }
  function smsLink(body){ return 'sms:' + SALON_PHONE_SMS + '?&body=' + encodeURIComponent(body); }
  function mailLink(body){
    return 'mailto:' + SALON_EMAIL + '?subject=' + encodeURIComponent('Appointment request — ' + $('svc').value) + '&body=' + encodeURIComponent(body);
  }
  function finish(href){
    var msg = buildMessage();
    $('summary').textContent = msg;
    form.hidden = true; $('confirm').hidden = false;
    $('confirm').scrollIntoView({behavior:'smooth',block:'center'});
    window.__lastBookingLink = href; // handy for testing
    window.location.href = href;
  }
  form.addEventListener('submit', function(e){
    e.preventDefault(); if(!validate()) return;
    finish(smsLink(buildMessage()));
  });
  $('btn-email').addEventListener('click', function(){
    if(!validate()) return; finish(mailLink(buildMessage()));
  });
  $('btn-again').addEventListener('click', function(){ $('confirm').hidden = true; form.hidden = false; });
  $('btn-copy').addEventListener('click', function(){
    var t = $('summary').textContent, b = this;
    function done(){ b.textContent = 'Copied!'; setTimeout(function(){b.textContent='Copy request';},1800); }
    if(navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done,done); else done();
  });

  // ---- Before / After slider ----
  var ba = $('ba'), dragging = false;
  function setPos(p){
    p = Math.max(0, Math.min(100, p));
    ba.style.setProperty('--pos', p + '%');
    ba.setAttribute('aria-valuenow', Math.round(p));
  }
  function fromEvent(e){
    var r = ba.getBoundingClientRect(); setPos((e.clientX - r.left) / r.width * 100);
  }
  ba.addEventListener('pointerdown', function(e){
    dragging = true; try{ba.setPointerCapture(e.pointerId);}catch(_){} fromEvent(e);
  });
  ba.addEventListener('pointermove', function(e){ if(dragging) fromEvent(e); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(t){ ba.addEventListener(t,function(){dragging=false;}); });
  ba.addEventListener('keydown', function(e){
    var v = +ba.getAttribute('aria-valuenow');
    if(e.key==='ArrowLeft'||e.key==='ArrowDown'){ setPos(v-5); e.preventDefault(); }
    if(e.key==='ArrowRight'||e.key==='ArrowUp'){ setPos(v+5); e.preventDefault(); }
    if(e.key==='Home') setPos(0); if(e.key==='End') setPos(100);
  });
  var alts = {
    1:['Before: flat dark brown (sample)','After: electric magenta color melt (sample)'],
    2:['Before: gray hair (sample)','After: neon teal and magenta split-dye (sample)'],
    3:['Before: banded, brassy color (sample)','After: crimson and violet melt (sample)']
  };
  document.querySelectorAll('.thumb').forEach(function(b){
    b.addEventListener('click', function(){
      var n = b.dataset.pair;
      $('ba-before').src = 'images/pair'+n+'-before.webp'; $('ba-before').alt = alts[n][0];
      $('ba-after').src = 'images/pair'+n+'-after.webp'; $('ba-after').alt = alts[n][1];
      $('ba-caption').textContent = b.dataset.cap; setPos(50);
      document.querySelectorAll('.thumb').forEach(function(t){t.classList.toggle('active',t===b);});
    });
  });

  // ---- Share your look ----
  function bindPreview(inputId, imgId){
    var input = $(inputId), img = $(imgId), hint = img.parentNode.querySelector('.drop-hint');
    input.addEventListener('change', function(){
      var f = input.files && input.files[0]; if(!f) return;
      if(img.dataset.url) URL.revokeObjectURL(img.dataset.url);
      var u = URL.createObjectURL(f); img.dataset.url = u; img.src = u; img.hidden = false; hint.hidden = true;
    });
  }
  bindPreview('pic-before','prev-before'); bindPreview('pic-after','prev-after');
  var shareMsg = $('share-msg');
  function say(t, good){ shareMsg.textContent = t; shareMsg.hidden = !t; shareMsg.classList.toggle('good', !!good); }
  $('btn-share').addEventListener('click', function(){
    var fb = $('pic-before').files[0], fa = $('pic-after').files[0];
    $('share-fallback').hidden = true; say('');
    if(!fb || !fa){ say('Please choose both a before and an after photo.'); return; }
    if(!$('share-ok').checked){ say('Please tick the box to let the salon feature your photos.'); return; }
    var caption = $('share-name').value.trim();
    var text = (caption ? caption + '\n' : '') + 'My before & after at Rolling Heads Alternative Hair Salon! #RollingHeadsSalon';
    $('share-mail').href = 'mailto:' + SALON_EMAIL + '?subject=' + encodeURIComponent('My before & after photos') + '&body=' + encodeURIComponent(text + '\n\n(Please attach your two photos)');
    $('share-mail').textContent = SALON_EMAIL;
    var data = { files:[fb, fa], title:"Rolling Heads Alternative Hair Salon", text:text };
    if(navigator.canShare && navigator.canShare({files:data.files}) && navigator.share){
      navigator.share(data).then(function(){ say('Thank you! Photos are reviewed by the salon before they appear on the site.', true); })
        .catch(function(err){ if(err && err.name!=='AbortError') $('share-fallback').hidden = false; });
    } else {
      $('share-fallback').hidden = false;
    }
  });

  // ---- Sticky bar: hide while booking form is on screen ----
  var bar = $('sticky-bar'), book = $('book');
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(en){ bar.classList.toggle('hide', en[0].isIntersecting); },{threshold:.25}).observe(book);
  }
  // ---- Share this site (QR code + link) ----
  var modal = $('share-modal'), lastFocus = null;
  var SHARE_DATA = { title: 'Rolling Heads Alternative Hair Salon', text: 'Check out Rolling Heads Alternative Hair Salon in Rifton, NY — cuts $20, color starting at $50.', url: SITE_URL };
  function status(msg, err){ var el = $('share-status'); el.textContent = msg || ''; el.classList.toggle('err', !!err); }
  function openShare(){
    lastFocus = document.activeElement;
    modal.hidden = false; document.body.classList.add('modal-open'); status('');
    var cb = $('copy-link-btn'); cb.textContent = 'Copy link';
    modal.querySelector('.modal').focus();
  }
  function closeShare(){
    modal.hidden = true; document.body.classList.remove('modal-open');
    if(lastFocus && lastFocus.focus) lastFocus.focus();
  }
  document.querySelectorAll('[data-share-open]').forEach(function(b){ b.addEventListener('click', openShare); });
  $('share-close').addEventListener('click', closeShare);
  modal.addEventListener('click', function(e){ if(e.target === modal) closeShare(); });
  document.addEventListener('keydown', function(e){
    if(modal.hidden) return;
    if(e.key === 'Escape'){ closeShare(); return; }
    if(e.key === 'Tab'){ // keep focus inside the dialog
      var f = modal.querySelectorAll('button, a[href]');
      var first = f[0], last = f[f.length-1];
      if(e.shiftKey && (document.activeElement === first || document.activeElement === modal.querySelector('.modal'))){ last.focus(); e.preventDefault(); }
      else if(!e.shiftKey && document.activeElement === last){ first.focus(); e.preventDefault(); }
    }
  });

  function fallbackCopy(text){
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly',''); ta.style.position='fixed'; ta.style.top='-1000px';
    document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
    var ok = false; try{ ok = document.execCommand('copy'); }catch(_){}
    document.body.removeChild(ta); return ok;
  }
  function copyLink(done){
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(SITE_URL).then(function(){ done(true); }, function(){ done(fallbackCopy(SITE_URL)); });
    } else done(fallbackCopy(SITE_URL));
  }
  $('copy-link-btn').addEventListener('click', function(){
    var b = this;
    copyLink(function(ok){
      b.textContent = ok ? 'Copied!' : 'Copy link';
      status(ok ? 'Link copied to clipboard.' : 'Copy failed — here is the link: ' + SITE_URL, !ok);
      if(ok) setTimeout(function(){ b.textContent = 'Copy link'; }, 2200);
    });
  });
  $('share-link-btn').addEventListener('click', function(){
    if(navigator.share){
      navigator.share(SHARE_DATA).catch(function(err){ if(err && err.name !== 'AbortError') fallbackShare(); });
    } else fallbackShare();
  });
  function fallbackShare(){
    // No share sheet: copy the link; if that fails, open a text message with the link.
    copyLink(function(ok){
      if(ok) status('Link copied — paste it anywhere to share.');
      else window.location.href = 'sms:?&body=' + encodeURIComponent(SHARE_DATA.text + ' ' + SITE_URL);
    });
  }
})();
