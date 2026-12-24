/* ==========================================================================
   JK International - Interactive studio
   1. Space finder tabs   2. Glass comparison   3. Portfolio filter
   Paired with assets/css/jk-studio.css. No dependencies.
   Each block runs only if its markup is on the page.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Make one button in a group the pressed one */
  function press(buttons, active) {
    buttons.forEach(function (b) { b.setAttribute('aria-pressed', String(b === active)); });
  }

  /* --- 1. Space finder tabs ---------------------------------------------- */
  all('[data-space-finder]').forEach(function (root) {
    var tabs = all('[role="tab"]', root);
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab); });
      tab.addEventListener('keydown', function (e) {
        var to = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (to === undefined) return;
        e.preventDefault();
        select(tabs[(to + tabs.length) % tabs.length], true);
      });
    });

    /* "Get a quote for this space" adds a line to the form on this page */
    all('[data-quote-for]', root).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var details = document.getElementById('lead-details');
        if (!details) return;
        // The form treats this field as a comma-separated list of products
        var tag = btn.dataset.quoteFor;
        var parts = details.value.split(',').map(function (p) { return p.trim(); }).filter(Boolean);
        if (parts.indexOf(tag) === -1) {
          details.value = [tag].concat(parts).join(', ');
          details.dispatchEvent(new Event('input', { bubbles: true }));
        }
      });
    });
  });

  /* --- 2. Glass comparison ------------------------------------------------ */
  all('[data-glass-compare]').forEach(function (root) {
    var ROWS = ['Strength', 'If it breaks', 'Heat & sound', 'Best used for'];
    var DATA = {
      toughened: ['Toughened glass', 'toughened-glass.html', '4–5× ordinary glass', 'Small, blunt granules', 'Handles sudden temperature change well', 'Doors, partitions, railings, shower enclosures, façades'],
      laminated: ['Laminated glass (PVB)', 'laminated-glass.html', 'Depends on the glass used in each layer', 'Fragments stay bonded to the PVB layer', 'Reduces sound; blocks 99% of UV', 'Skylights, canopies, floors, sound control'],
      insulating: ['Insulating glass (DGU)', 'insulating-glass.html', 'Marginally better against wind load', 'Depends on the glass used in each pane', 'Reduces heat transfer and air-conditioning load; reduces sound', 'Exterior windows, doors, curtain walls'],
      heat: ['Heat strengthened glass', 'heat-strengthened-glass.html', 'About 2× ordinary glass', 'Larger pieces that tend to stay in place', 'Copes well with temperature variation', 'High-rise vision areas, spandrels, overhead glazing'],
      bullet: ['Bullet resistant glass', 'bullet-resistant-glass.html', 'Multi-layer build designed for ballistic impact', 'Layers absorb and spread the impact', 'Not its main purpose', 'Banks, cash counters, security booths'],
      printed: ['Ceramic printed glass', 'ceramic-printed-glass.html', '4–5× ordinary glass (toughened)', 'Small, blunt granules', 'Pattern gives solar shading and privacy', 'Façade spandrels, partitions, wall cladding']
    };
    var selects = all('select', root);
    var cols = all('[data-compare-col]', root);
    function render() {
      selects.forEach(function (sel, i) {
        var d = DATA[sel.value];
        cols[i].innerHTML = ROWS.map(function (label, r) {
          return '<div class="cmp-row"><dt>' + label.replace('&', '&amp;') + '</dt><dd>' + d[r + 2] + '</dd></div>';
        }).join('');
        var a = root.querySelectorAll('[data-compare-link]')[i];
        a.href = d[1];
        a.setAttribute('aria-label', 'View ' + d[0]);
      });
    }
    selects.forEach(function (sel, i) {
      sel.innerHTML = Object.keys(DATA).map(function (k) { return '<option value="' + k + '">' + DATA[k][0] + '</option>'; }).join('');
      sel.value = ['toughened', 'laminated', 'insulating'][i];
      sel.addEventListener('change', render);
    });
    render();
  });

  /* --- 3. Portfolio filter ------------------------------------------------ */
  all('[data-portfolio]').forEach(function (root) {
    var buttons = all('[data-type-filter]', root);
    var city = root.querySelector('[data-city-filter]');
    var cards = all('.pf-card', root);
    var status = root.querySelector('.pf-status');
    var type = 'all';
    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var on = (type === 'all' || card.dataset.type === type) && (city.value === 'all' || card.dataset.city === city.value);
        card.hidden = !on;
        if (on) shown++;
      });
      status.textContent = shown ? 'Showing ' + shown + ' of ' + cards.length + ' projects'
        : 'No projects match both filters. Try another city or type.';
    }
    function update() {
      if (document.startViewTransition && !reduceMotion) document.startViewTransition(apply); else apply();
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () { type = b.dataset.typeFilter; press(buttons, b); update(); });
    });
    city.addEventListener('change', update);
    apply();
  });
})();
