/* Manual Grupo Printer · navegação do celular (até 900 px).
   Barra fixa no topo, com o logo, o capítulo e a seção atuais e o botão do menu,
   e menu em gaveta pela direita. No desktop nada disto aparece (mobile.css).
   Fica fora do React do Claude Design: só lê as seções de #main. */
(function () {
  'use strict';
  var MQ = window.matchMedia('(max-width: 900px)');
  var BAR_H = 56;

  function ready(fn) {
    var tries = 0;
    (function wait() {
      var main = document.getElementById('main');
      if (main && main.querySelector('[data-nav-title]')) return fn(main);
      if (++tries < 400) setTimeout(wait, 50);
    })();
  }

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  ready(function (main) {
    if (document.getElementById('mb-bar')) return;

    var secs = Array.prototype.slice.call(main.querySelectorAll('[data-nav-title]'));
    var byId = {};
    var items = secs.map(function (s) {
      var it = { id: s.id, title: s.getAttribute('data-nav-title'), parent: s.getAttribute('data-nav-parent'), kids: [] };
      byId[it.id] = it;
      return it;
    });
    items.forEach(function (it) { if (it.parent && byId[it.parent]) byId[it.parent].kids.push(it); });
    /* O runtime do Claude Design pode trocar os nós depois da primeira pintura:
       as seções são sempre buscadas pelo id, nunca guardadas. */
    function byIdEl(id) { return document.getElementById(id); }
    var logoSrc = 'assets/printer/inst-pref-pos.png';

    /* ---------- barra do topo ---------- */
    var bar = el('header', '', null);
    bar.id = 'mb-bar';
    bar.innerHTML =
      '<a class="mb-home" href="#a-marca" aria-label="Início do manual"><img src="' + logoSrc + '" alt="Grupo Printer" width="2000" height="339"></a>' +
      '<button class="mb-ctx" type="button" aria-label="Abrir navegação"><span class="mb-chap"></span><span class="mb-sec"></span></button>' +
      '<button class="mb-burger" id="mb-burger" type="button" aria-label="Abrir navegação" aria-expanded="false"><i></i><i></i><i></i></button>' +
      '<span class="mb-prog" aria-hidden="true"></span>';

    /* ---------- menu em gaveta ---------- */
    var nav = el('aside', '', null);
    nav.id = 'mb-nav';
    nav.setAttribute('aria-label', 'Navegação do manual');
    nav.setAttribute('aria-hidden', 'true');
    var list = '';
    items.forEach(function (it) {
      if (it.parent) return;
      if (it.kids.length) {
        list += '<div class="mb-grp" data-grp="' + it.id + '">' +
          '<div class="mb-row mb-row--chap"><a href="#' + it.id + '" data-go="' + it.id + '">' + it.title + '</a>' +
          '<button type="button" class="mb-caret" aria-label="Abrir ' + it.title + '" aria-expanded="false"></button></div>' +
          '<div class="mb-kids">' +
          it.kids.map(function (k) { return '<a class="mb-row mb-row--kid" href="#' + k.id + '" data-go="' + k.id + '">' + k.title + '</a>'; }).join('') +
          '</div></div>';
      } else {
        list += '<a class="mb-row mb-row--top" href="#' + it.id + '" data-go="' + it.id + '">' + it.title + '</a>';
      }
    });
    if (document.getElementById('encerramento')) list += '<a class="mb-row mb-row--top" href="#encerramento" data-go="encerramento">Contato</a>';
    nav.innerHTML =
      '<div class="mb-nhead"><a class="mb-nlogo" href="#a-marca" data-go="a-marca" aria-label="Início do manual"><img src="' + logoSrc + '" alt="Grupo Printer" width="2000" height="339"></a>' +
      '<button type="button" class="mb-close" id="mb-close" aria-label="Fechar navegação"></button></div>' +
      '<nav class="mb-list">' + list + '</nav>' +
      '<div class="mb-nfoot"><span>Por</span><a href="https://blueflag.company/" target="_blank" rel="noopener" aria-label="BLUEFLAG"><img src="assets/bf-wordmark.png" alt="BLUEFLAG"></a></div>';

    var scrim = el('div', '', null);
    scrim.id = 'mb-scrim';

    document.body.appendChild(bar);
    document.body.appendChild(scrim);
    document.body.appendChild(nav);
    document.documentElement.classList.add('mb-ready');

    var chapEl = bar.querySelector('.mb-chap');
    var secEl = bar.querySelector('.mb-sec');
    var burger = bar.querySelector('.mb-burger');
    var progEl = bar.querySelector('.mb-prog');

    /* ---------- abrir e fechar ---------- */
    function setOpen(open) {
      document.documentElement.classList.toggle('mb-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.setAttribute('aria-hidden', open ? 'false' : 'true');
      if (open) {
        var cur = byId[current] || null;
        var grpId = cur ? (cur.parent || (cur.kids.length ? cur.id : null)) : null;
        Array.prototype.forEach.call(nav.querySelectorAll('.mb-grp'), function (g) {
          setGrp(g, g.getAttribute('data-grp') === grpId);
        });
        var on = nav.querySelector('.is-on');
        if (on) { var l = nav.querySelector('.mb-list'); l.scrollTop = Math.max(0, on.offsetTop - l.clientHeight / 3); }
      }
    }
    function setGrp(g, open) {
      g.classList.toggle('is-open', open);
      g.querySelector('.mb-caret').setAttribute('aria-expanded', open ? 'true' : 'false');
    }
    burger.addEventListener('click', function () { setOpen(!document.documentElement.classList.contains('mb-open')); });
    bar.querySelector('.mb-ctx').addEventListener('click', function () { setOpen(true); });
    nav.querySelector('.mb-close').addEventListener('click', function () { setOpen(false); });
    scrim.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    nav.addEventListener('click', function (e) {
      var c = e.target.closest('.mb-caret');
      if (c) { var g = c.closest('.mb-grp'); setGrp(g, !g.classList.contains('is-open')); return; }
      var a = e.target.closest('[data-go]');
      if (!a) return;
      e.preventDefault();
      setOpen(false);
      go(a.getAttribute('data-go'));
    });
    bar.querySelector('.mb-home').addEventListener('click', function (e) { e.preventDefault(); go('a-marca'); });

    function go(id) {
      var t = document.getElementById(id);
      if (!t) return;
      var y = id === 'a-marca' ? 0 : t.getBoundingClientRect().top + window.scrollY - (BAR_H - 1);
      var far = Math.abs(y - window.scrollY) > window.innerHeight * 3;
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (far || reduce) {
        document.documentElement.classList.add('mb-jump');
        setTimeout(function () {
          window.scrollTo({ top: y, behavior: 'instant' });
          document.documentElement.classList.remove('mb-jump');
        }, reduce ? 0 : 140);
      } else {
        window.scrollTo({ top: y, behavior: 'smooth' });
      }
    }

    /* ---------- seção atual, barra e progresso ---------- */
    var current = null;
    function update() {
      if (!MQ.matches) return;
      var line = window.innerHeight * 0.28;
      var act = null;
      for (var i = 0; i < items.length; i++) {
        var e = byIdEl(items[i].id);
        if (!e) continue;
        var r = e.getBoundingClientRect();
        if (r.height && r.top <= line) act = items[i];
      }
      var cover = byIdEl('a-marca'), footer = byIdEl('encerramento');
      var atCover = !!cover && cover.getBoundingClientRect().bottom > BAR_H + 4;
      document.documentElement.classList.toggle('mb-cover', atCover);
      var atEnd = !!footer && footer.getBoundingClientRect().height > 0 && footer.getBoundingClientRect().top <= line;
      var id = atEnd ? '__end' : (act ? act.id : null);
      var idx = act ? items.indexOf(act) : 0;
      var prog = atEnd ? 1 : (items.length > 1 ? idx / items.length : 0);
      progEl.style.transform = 'scaleX(' + prog.toFixed(4) + ')';
      if (id === current) return;
      current = id;
      var chap = '', sec = '';
      if (atEnd) { chap = 'Contato'; }
      else if (act) {
        if (act.parent && byId[act.parent]) { chap = byId[act.parent].title; sec = act.title; }
        else chap = act.title;
      }
      chapEl.textContent = chap;
      secEl.textContent = sec;
      bar.classList.toggle('has-sec', !!sec);
      Array.prototype.forEach.call(nav.querySelectorAll('[data-go]'), function (a) {
        var gid = a.getAttribute('data-go');
        var on = !a.classList.contains('mb-nlogo') && (atEnd ? gid === 'encerramento' : (act && gid === act.id));
        a.classList.toggle('is-on', !!on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
      Array.prototype.forEach.call(nav.querySelectorAll('.mb-grp'), function (g) {
        g.classList.toggle('is-cur', !!act && !atEnd && (act.parent === g.getAttribute('data-grp') || act.id === g.getAttribute('data-grp')));
      });
    }
    var ticking = false;
    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; update(); });
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    window.addEventListener('load', onScroll);
    [250, 800, 2000].forEach(function (t) { setTimeout(function () { current = null; update(); }, t); });
    var mqChange = function () { if (!MQ.matches) setOpen(false); current = null; update(); };
    if (MQ.addEventListener) MQ.addEventListener('change', mqChange); else MQ.addListener(mqChange);
    update();
  });
})();
