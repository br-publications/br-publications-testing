(function () {
  var I = function (p) { return '<svg class="sm-ico" viewBox="0 0 24 24" aria-hidden="true">' + p + '</svg>'; };
  var BOOK = I('<path d="M12 6.5C10.5 5 8 4.5 3.5 4.5v13c4.5 0 7 .5 8.5 2 1.5-1.5 4-2 8.5-2v-13C16 4.5 13.5 5 12 6.5zM12 6.5v13"/>');
  var SEARCH = I('<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>');
  var CAL = I('<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>');
  var USER = I('<circle cx="12" cy="8" r="4"/><path d="M4.5 20c.8-4 4-6 7.5-6s6.7 2 7.5 6"/>');
  var MIC = I('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>');
  var STACK = I('<path d="M5 4h4v16H5zM10 4h4v16h-4zM15.5 5.5l3.8-1 3 15-3.8 1z"/>');
  var X = I('<path d="M6 6l12 12M18 6L6 18"/>');
  var TYPES = [
    { id: 'chapters', label: 'Book Chapter', ico: BOOK, route: '#chapters' },
    { id: 'books', label: 'Text Books', ico: STACK, route: '#books' },
    { id: 'conference', label: 'Conference', ico: MIC, route: '#home' }
  ];
  var SUBJECTS = ['Sciences', 'Medical Sciences', 'Engineering', 'Technology', 'Humanities'];
  var overlay, type = 'books', opener;

  function build() {
    overlay = document.createElement('div');
    overlay.className = 'sm-overlay';
    overlay.innerHTML =
      '<div class="sm-dialog" role="dialog" aria-modal="true" aria-labelledby="sm-title">' +
      '<button class="sm-close" type="button" aria-label="Close search">' + X + '</button>' +
      '<h2 class="sm-title" id="sm-title">Search Repository</h2>' +
      '<div class="sm-label">' + BOOK + 'Publication Type <span class="req" aria-hidden="true">*</span></div>' +
      '<div class="sm-types">' + TYPES.map(function (t) {
        return '<button type="button" class="sm-type" data-type="' + t.id + '" aria-pressed="false">' + t.ico + t.label + '</button>';
      }).join('') + '</div>' +
      '<form class="sm-form" novalidate>' +
      '<div class="sm-main"><input type="search" name="q" placeholder="Search by title, keyword…" aria-label="Search text"><button type="submit" aria-label="Search">' + SEARCH + '</button></div>' +
      '<div class="sm-adv"><h3>Advanced Search Options</h3><div class="sm-grid">' +
      '<div><label for="sm-after">' + CAL + 'Published After</label><input id="sm-after" name="after" type="date"></div>' +
      '<div><label for="sm-before">' + CAL + 'Published Before</label><input id="sm-before" name="before" type="date"></div>' +
      '<div><label for="sm-author">' + USER + 'By Author</label><input id="sm-author" name="author" type="text" placeholder="Author name"></div>' +
      '<div><label for="sm-subject">' + BOOK + 'Subject</label><select id="sm-subject" name="subject"><option value="">Select Subject</option>' +
      SUBJECTS.map(function (s) { return '<option>' + s + '</option>'; }).join('') + '</select></div>' +
      '</div><div class="sm-actions"><button type="button" class="sm-clear">Clear</button>' +
      '<button type="submit" class="sm-submit">' + SEARCH + '<span class="sm-submit-label"></span></button></div></div></form></div>';
    document.body.appendChild(overlay);

    overlay.addEventListener('mousedown', function (e) { if (e.target === overlay) close(); });
    overlay.querySelector('.sm-close').addEventListener('click', close);
    overlay.querySelectorAll('.sm-type').forEach(function (b) {
      b.addEventListener('click', function () { setType(b.dataset.type); });
    });
    overlay.querySelector('.sm-clear').addEventListener('click', function () {
      overlay.querySelector('form').reset();
      overlay.querySelector('[name=q]').focus();
    });
    overlay.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); submit(); });
    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'Tab') {
        var f = overlay.querySelectorAll('button,input,select'), a = f[0], z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });
    setType(type);
  }

  function setType(id) {
    type = id;
    overlay.querySelectorAll('.sm-type').forEach(function (b) {
      b.setAttribute('aria-pressed', b.dataset.type === id ? 'true' : 'false');
    });
    var t = TYPES.filter(function (x) { return x.id === id; })[0];
    overlay.querySelector('.sm-submit-label').textContent = 'Search ' + t.label + (t.label.slice(-1) === 's' ? '' : 's');
  }

  function submit() {
    var q = overlay.querySelector('[name=q]').value.trim();
    var t = TYPES.filter(function (x) { return x.id === type; })[0];
    close();
    location.hash = t.route;
    if (q && type === 'books') {
      setTimeout(function () {
        var el = document.getElementById('bp-q');
        if (el) { el.value = q; el.dispatchEvent(new Event('input', { bubbles: true })); }
      }, 50);
    }
  }

  function open(btn) {
    if (!overlay) build();
    opener = btn;
    overlay.classList.add('open');
    document.body.classList.add('sm-lock');
    overlay.querySelector('[name=q]').focus();
  }
  function close() {
    overlay.classList.remove('open');
    document.body.classList.remove('sm-lock');
    if (opener) opener.focus();
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('button[aria-label="Search"]');
    if (b && b.classList.contains('icon-btn')) open(b);
  });
})();
