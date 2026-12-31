/* Globo de idiomas do site. O texto em inglês vem no index.html; cada outro idioma é um arquivo <código>.json
   que liga o texto em inglês à tradução. Para incluir um idioma: crie o arquivo e acrescente uma linha em LISTA. */
(function () {
  'use strict';
  var LISTA = [['en', 'English'], ['pt', 'Português', 'pt-BR'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'],
    ['ru', 'Русский'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['zh', '中文', 'zh-Hans'], ['ja', '日本語'], ['ko', '한국어']];
  var AQUI = document.currentScript.src.replace(/[^/]*$/, '');
  var OLA = 'Hi CA.RO! I came from your website and would like to talk.';
  var raiz = document.documentElement, globo = document.querySelector('.globe'), botao = globo.querySelector('button'), menu = globo.querySelector('ul');
  var limpo = function (s) { return s.replace(/\s+/g, ' ').trim(); };
  var atual = 'en', pedido = 0;

  /* guarda o inglês de cada texto e atributo uma vez só */
  var textos = [], atributos = [], zaps = [];
  var anda = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
    return !limpo(n.nodeValue) || n.parentElement.closest('script,style,.globe') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
  } });
  while (anda.nextNode()) textos.push([anda.currentNode, anda.currentNode.nodeValue]);
  document.querySelectorAll('body [aria-label], .globe button').forEach(function (e) { atributos.push([e, 'aria-label', e.getAttribute('aria-label')]); });
  document.querySelectorAll('meta[name=description]').forEach(function (e) { atributos.push([e, 'content', e.content]); });
  document.querySelectorAll('a[href*="wa.me"][href*="text="]').forEach(function (e) { zaps.push([e, e.getAttribute('href')]); });
  var titulo = document.title;

  function aplicar(cod, d) {
    var item = LISTA.filter(function (l) { return l[0] === cod; })[0];
    var tr = function (s) { return d[limpo(s)] || limpo(s); };
    textos.forEach(function (t) {
      var s = t[1];
      t[0].nodeValue = s.match(/^\s*/)[0] + tr(s) + s.match(/\s*$/)[0];
    });
    atributos.forEach(function (a) { a[0].setAttribute(a[1], tr(a[2])); });
    zaps.forEach(function (z) { z[0].setAttribute('href', z[1].replace(/text=.*$/, 'text=' + encodeURIComponent(tr(OLA)))); });
    document.title = tr(titulo);
    raiz.lang = item[2] || cod;
    raiz.dir = cod === 'ar' ? 'rtl' : 'ltr';
    raiz.classList.toggle('lang-en', cod !== 'pt'); /* o assistente do site fala português e inglês */
    atual = cod;
    menu.querySelectorAll('button').forEach(function (b) {
      if (b.dataset.l === cod) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  function trocar(cod, guardar) {
    var vez = ++pedido;
    var pronto = function (d) {
      if (vez !== pedido) return;
      aplicar(cod, d);
      if (guardar) try { localStorage.setItem('caro_idioma', cod); } catch (e) {}
    };
    if (cod === 'en') return pronto({});
    fetch(AQUI + cod + '.json?v=1').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(pronto).catch(function () { /* sem conexão: fica como está */ });
  }

  LISTA.forEach(function (l) {
    var li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.l = l[0]; b.lang = l[2] || l[0]; b.textContent = l[1];
    b.addEventListener('click', function () { trocar(l[0], true); abrir(false); botao.focus(); });
    li.appendChild(b); menu.appendChild(li);
  });
  function abrir(on) { menu.hidden = !on; botao.setAttribute('aria-expanded', String(on)); }
  botao.addEventListener('click', function () {
    abrir(menu.hidden);
    if (!menu.hidden) menu.querySelector('[data-l="' + atual + '"]').focus();
  });
  document.addEventListener('click', function (e) { if (!globo.contains(e.target)) abrir(false); });
  globo.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { abrir(false); botao.focus(); return; }
    var step = { ArrowDown: 1, ArrowUp: -1 }[e.key], lista = [].slice.call(menu.querySelectorAll('button')), i = lista.indexOf(document.activeElement);
    if (step && i > -1) { e.preventDefault(); lista[(i + step + lista.length) % lista.length].focus(); }
  });
  globo.addEventListener('focusout', function (e) { if (e.relatedTarget && !globo.contains(e.relatedTarget)) abrir(false); });

  var quer = new URLSearchParams(location.search).get('lang');
  try { quer = quer || localStorage.getItem('caro_idioma'); } catch (e) {}
  aplicar('en', {});
  if (quer && quer !== 'en' && LISTA.some(function (l) { return l[0] === quer; })) trocar(quer, false);
})();
