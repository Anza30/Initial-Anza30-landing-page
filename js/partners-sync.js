/* ANZA(30) — read-only live partner profiles, no changes to grid/animations. */
(function () {
  "use strict";
  var cards = Array.from(document.querySelectorAll('#partners-grid > .card[data-partner-id]'));
  if (!cards.length) return;
  var byId = new Map(cards.map(function (card) { return [card.dataset.partnerId, card]; }));
  var cacheKey = 'anza-partner-profiles-v1';
  var current = new Map();
  var SVG = 'http://www.w3.org/2000/svg';
  var labels = [['location','Location'],['role','Current Role'],['background','Background'],['skills','Can Help With']];
  function readString(value, max) {
    return typeof value === 'string' && value.length <= max ? value.trim() : null;
  }
  function validate(row) {
    if (!row || !byId.has(row.id)) return null;
    var result = {id:row.id};
    var limits = {name:120, linkedin:500, location:200, role:600, background:1500, skills:600};
    for (var field in limits) {
      var v = readString(row[field], limits[field]);
      if (v === null) return null;
      result[field] = v;
    }
    if (!result.name) return null;
    if (result.linkedin) {
      try {
        var u = new URL(result.linkedin);
        if (u.protocol !== 'https:' || !/^(?:[a-z]{2}\.|www\.)?linkedin\.com$/i.test(u.hostname) || u.username || u.password || u.port || !/^\/in\/[^/]+\/?$/.test(u.pathname)) return null;
      } catch (_) { return null; }
    }
    return result;
  }
  function setName(card, name) {
    var old = card.getAttribute('data-name');
    if (old === name) return;
    var title = card.querySelector('.card__name'), spans = title.querySelectorAll(':scope > span');
    var parts = name.split(/\s+/), first = parts.shift().toUpperCase(), last = parts.join(' ');
    if (name === card.dataset.originalName) { first = card.dataset.originalFirst; last = card.dataset.originalLast; }
    spans[0].textContent = '';
    first.split('A').forEach(function (piece,i,all) {
      if (i) {
        var glyph = document.createElementNS(SVG,'svg');
        glyph.setAttribute('viewBox','0 0 82 70');
        glyph.setAttribute('class','a'+(i === 1 && !all[0] ? ' a--first' : ''));
        glyph.setAttribute('aria-hidden','true');
        var use = document.createElementNS(SVG,'use'); use.setAttribute('href','#glyph-a'); glyph.appendChild(use); spans[0].appendChild(glyph);
      }
      if (piece) spans[0].appendChild(document.createTextNode(piece));
    });
    spans[1].textContent = last;
    title.setAttribute('aria-label',name);
    card.setAttribute('data-name',name);
    card.querySelector('.card__pic img').alt = 'Portrait of '+name;
    card.querySelector('.profile-head h3').textContent = name;
    var toggle=card.querySelector('.card__toggle');
    if(toggle) toggle.setAttribute('aria-label',(card.classList.contains('is-open')?'Hide profile of ':'Show profile of ')+name);
  }
  function update(card, row) {
    setName(card,row.name);
    var link = card.querySelector('.profile-link');
    if (row.linkedin) { link.href=row.linkedin; link.style.removeProperty('display'); link.removeAttribute('tabindex'); link.removeAttribute('aria-hidden'); }
    else { link.removeAttribute('href'); link.style.display='none'; link.setAttribute('tabindex','-1'); link.setAttribute('aria-hidden','true'); }
    link.setAttribute('aria-label','LinkedIn of '+row.name+' (opens in a new tab)');
    var dl = card.querySelector('.profile dl');
    var fragment = document.createDocumentFragment();
    labels.forEach(function (item) {
      var key=item[0],value=row[key]; if(!value) return;
      var div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
      dt.textContent=item[1];
      if(key==='skills') {
        dd.className='skills';
        value.split(/[·•\n]+/).map(function(v){return v.trim();}).filter(Boolean).forEach(function(v){var tag=document.createElement('span');tag.textContent=v;dd.appendChild(tag);});
        if(!dd.childNodes.length)return;
      } else dd.textContent=value;
      div.appendChild(dt);div.appendChild(dd);fragment.appendChild(div);
    });
    dl.textContent=''; dl.appendChild(fragment);
  }
  function apply(payload, persist) {
    if(!payload || payload.version!==1 || !Array.isArray(payload.partners)) return false;
    var counts=new Map(), changed=[];
    payload.partners.forEach(function(r){if(r&&typeof r.id==='string')counts.set(r.id,(counts.get(r.id)||0)+1);});
    var valid=0;
    payload.partners.forEach(function(r){
      var row=validate(r); if(!row||counts.get(row.id)!==1)return;
      valid++;
      if(JSON.stringify(current.get(row.id))===JSON.stringify(row))return;
      update(byId.get(row.id),row);current.set(row.id,row);changed.push(byId.get(row.id));
    });
    if(changed.length) document.dispatchEvent(new CustomEvent('anza:profiles-updated',{detail:changed}));
    if(persist && valid) { try{localStorage.setItem(cacheKey,JSON.stringify({version:1,partners:Array.from(current.values())}));}catch(_){} }
    return valid>0;
  }
  // The static HTML remains the offline/default snapshot; a saved live snapshot is optional.
  var endpoint=String(window.ANZA_PARTNERS_FEED||'').trim();
  if(!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint))return;
  try {var saved=localStorage.getItem(cacheKey); if(saved)apply(JSON.parse(saved),false);}catch(_){}
  var pending=false,last=0,seq=0;
  function sync(force) {
    if (pending || document.hidden || (!force && Date.now()-last<30000)) return;
    pending=true;last=Date.now();
    // Google ContentService redirects cross-origin; JSONP is its documented read-only browser method.
    var callback='__anzaPartners_'+Date.now()+'_'+(++seq),script=document.createElement('script'),timer;
    function done(){clearTimeout(timer);script.remove();delete window[callback];pending=false;}
    window[callback]=function(payload){try{apply(payload,true);}finally{done();}};
    script.onerror=done;
    script.onload=function(){if(pending && typeof window[callback]==='function')done();};
    script.src=endpoint+'?callback='+encodeURIComponent(callback)+'&t='+Date.now();
    script.async=true;
    timer=setTimeout(done,12000);
    document.head.appendChild(script);
  }
  sync(true);
  setInterval(function(){sync(false);},120000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)sync(false);});
  window.addEventListener('focus',function(){sync(false);});
})();
