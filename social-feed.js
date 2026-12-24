/* Ora Apply social feed.
   Loads /social-feed.json and shows only the posts written in this page's language
   (data-lang on #social-feed). If the file can't be loaded, the static cards
   already in the page stay as they are. */
(function () {
  var box = document.getElementById('social-feed');
  if (!box || !window.fetch) return;
  var lang = box.getAttribute('data-lang');
  var locale = { en: 'en-US', fa: 'fa-IR', ar: 'ar', sw: 'sw-KE' }[lang] || 'en-US';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function safeUrl(u) {
    return typeof u === 'string' && /^https:\/\/(x\.com\/OraApply\/|www\.instagram\.com\/)/.test(u) ? u : null;
  }
  function fmt(d) {
    try {
      var parts = d.split('-');
      var dt = new Date(Date.UTC(+parts[0], +parts[1] - 1, +parts[2]));
      return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' }).format(dt);
    } catch (e) { return d; }
  }

  fetch('/social-feed.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error('feed ' + r.status); return r.json(); })
    .then(function (data) {
      var posts = ((data && data.posts) || []).filter(function (p) {
        return p && p.lang === lang && safeUrl(p.url);
      });
      if (!posts.length) return;
      posts.sort(function (a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : 0; });
      var frag = document.createDocumentFragment();
      posts.forEach(function (p) {
        var ig = p.platform === 'instagram';
        var card = el('article', 'feed-card');
        card.setAttribute('data-lang', p.lang);
        card.setAttribute('data-platform', p.platform);
        var meta = el('p', 'feed-meta');
        meta.appendChild(el('span', 'feed-platform feed-' + (ig ? 'instagram' : 'x'), box.getAttribute(ig ? 'data-plat-ig' : 'data-plat-x')));
        meta.appendChild(document.createTextNode(' '));
        var time = el('time', null, fmt(p.date));
        time.setAttribute('datetime', p.date);
        meta.appendChild(time);
        card.appendChild(meta);
        var h = el('h3', 'feed-title');
        var a = el('a', null, p.title);
        a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
        h.appendChild(a);
        card.appendChild(h);
        card.appendChild(el('p', 'feed-excerpt', p.excerpt));
        if (p.prompt) card.appendChild(el('p', 'feed-prompt', p.prompt));
        var more = el('a', 'feed-link');
        more.href = p.url; more.target = '_blank'; more.rel = 'noopener';
        more.appendChild(document.createTextNode(box.getAttribute(ig ? 'data-read-ig' : 'data-read-x') + ' '));
        var arrow = el('span', 'feed-arrow', '\u2192');
        arrow.setAttribute('aria-hidden', 'true');
        more.appendChild(arrow);
        card.appendChild(more);
        frag.appendChild(card);
      });
      box.textContent = '';
      box.appendChild(frag);
      box.setAttribute('data-loaded', 'json');
    })
    .catch(function () { /* keep the static cards */ });
})();
