(function () {
  'use strict';

  // ---- Footer year ----
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ---- Theme toggle ----
  var root = document.documentElement;
  var btn = document.getElementById('themeToggle');
  function paintToggle() {
    if (!btn) return;
    var dark = root.getAttribute('data-bs-theme') === 'dark';
    btn.querySelector('i').className = dark ? 'bi bi-sun' : 'bi bi-moon-stars';
    btn.querySelector('span').textContent = dark ? 'Light mode' : 'Dark mode';
  }
  if (btn) {
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-bs-theme', next);
      try { localStorage.setItem('theme', next); } catch (e) {}
      paintToggle();
    });
  }
  paintToggle();

  // ---- Close mobile offcanvas after choosing a section ----
  var sidebar = document.getElementById('sidebar');
  document.querySelectorAll('#sideNav .nav-link').forEach(function (a) {
    a.addEventListener('click', function () {
      if (window.innerWidth < 992 && window.bootstrap) {
        var oc = bootstrap.Offcanvas.getInstance(sidebar);
        if (oc) oc.hide();
      }
    });
  });

  // ---- Publication filter ----
  var input = document.getElementById('pubSearch');
  var empty = document.getElementById('pubEmpty');
  var panes = ['pub-journals', 'pub-conf', 'pub-books'];
  var originals = new Map();
  document.querySelectorAll('#publications .pub').forEach(function (li) {
    originals.set(li, li.innerHTML);
  });

  function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

  function highlight(li, re) {
    // highlight matches in text nodes only (keeps links intact)
    var walker = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (n) {
      if (!re.test(n.nodeValue)) return;
      re.lastIndex = 0;
      var span = document.createElement('span');
      span.innerHTML = n.nodeValue.replace(/[&<>]/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c];
      }).replace(re, '<mark>$&</mark>');
      n.parentNode.replaceChild(span, n);
    });
  }

  function filter() {
    var q = input.value.trim().toLowerCase();
    var re = q ? new RegExp(escapeRe(q), 'gi') : null;
    var activeVisible = 0;

    panes.forEach(function (id) {
      var pane = document.getElementById(id);
      var count = 0;
      pane.querySelectorAll('.pub').forEach(function (li) {
        li.innerHTML = originals.get(li);
        var groupYear = li.closest('.year-group');
        var hay = li.textContent.toLowerCase() +
          (groupYear ? ' ' + groupYear.querySelector('.year-label span').textContent : '');
        var show = !q || hay.indexOf(q) !== -1;
        li.hidden = !show;
        if (show) { count++; if (re) highlight(li, re); }
      });
      pane.querySelectorAll('.year-group').forEach(function (g) {
        var n = g.querySelectorAll('.pub:not([hidden])').length;
        g.hidden = n === 0;
        g.querySelector('.year-label .badge').textContent = n;
      });
      var badge = document.querySelector('[data-count="' + id + '"]');
      if (badge) badge.textContent = count;
      if (pane.classList.contains('active')) activeVisible = count;
    });
    empty.classList.toggle('d-none', activeVisible !== 0);
  }

  // ---- Derive all publication counts from the DOM on load ----
  // (so adding/removing an entry in index.html is enough; no hand-edited numbers)
  function initCounts() {
    var total = 0;
    panes.forEach(function (id) {
      var pane = document.getElementById(id);
      if (!pane) return;
      var n = pane.querySelectorAll('.pub').length;
      total += n;
      var badge = document.querySelector('[data-count="' + id + '"]');
      if (badge) badge.textContent = n;
      // continuous numbering across year groups within a tab
      var next = 1;
      pane.querySelectorAll('ol.pub-list').forEach(function (ol) {
        ol.setAttribute('start', next);
        next += ol.querySelectorAll(':scope > .pub').length;
      });
      pane.querySelectorAll('.year-group').forEach(function (g) {
        var b = g.querySelector('.year-label .badge');
        if (b) b.textContent = g.querySelectorAll('.pub').length;
      });
    });
    var t = document.getElementById('pubTotal');
    if (t) t.textContent = total;
  }
  initCounts();

  if (input) {
    input.addEventListener('input', filter);
    document.querySelectorAll('#pubTabs button').forEach(function (b) {
      b.addEventListener('shown.bs.tab', filter);
    });
  }

  // ---- Reveal sections on scroll ----
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.cv-section').forEach(function (s, i) {
      if (i === 0) return; // hero visible immediately
      s.classList.add('reveal');
      io.observe(s);
    });
  }
})();
