// The phone's menu (screens up to 600 px; the styles are in each page's head).
// The button "Menu" opens a full-screen list of the pages; Esc, "Close" or a link on the same page
// closes it. A bar with the name and the button slides in when the visitor scrolls up, and away
// when they scroll down or come back to the top of the page.
(function () {
  var menu = document.getElementById('u-menu');
  var bar = document.querySelector('.u-bar');
  if (!menu || !bar) return;
  var openers = document.querySelectorAll('.u-mb[aria-controls="u-menu"]');
  var root = document.documentElement;
  var opener = null;

  function expanded(on) {
    for (var i = 0; i < openers.length; i++) openers[i].setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  function open(button) {
    opener = button;
    menu.hidden = false;
    root.style.overflow = 'hidden';
    expanded(true);
    var first = menu.querySelector('a, button');
    if (first) first.focus();
  }
  function close() {
    if (menu.hidden) return;
    menu.hidden = true;
    root.style.overflow = '';
    expanded(false);
    if (opener) opener.focus();
  }

  for (var i = 0; i < openers.length; i++) {
    openers[i].addEventListener('click', function (e) { open(e.currentTarget); });
  }
  menu.querySelector('.u-close').addEventListener('click', close);
  var links = menu.querySelectorAll('a');
  for (var j = 0; j < links.length; j++) {
    links[j].addEventListener('click', function (e) {
      if ((e.currentTarget.getAttribute('href') || '').charAt(0) === '#') close();
    });
  }
  document.addEventListener('keydown', function (e) {
    if (menu.hidden) return;
    if (e.key === 'Escape') { close(); return; }
    if (e.key !== 'Tab') return;
    // Keep the focus inside the open menu.
    var f = menu.querySelectorAll('a, button');
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // The bar: shown while the visitor scrolls up, hidden while they scroll down and near the top.
  var TOP = 120, STEP = 6;
  var lastY = window.pageYOffset, waiting = false;
  function show(on) { bar.classList.toggle('on', on); }
  window.addEventListener('scroll', function () {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(function () {
      waiting = false;
      var y = window.pageYOffset, d = y - lastY;
      if (y < TOP) { show(false); lastY = y; return; }
      if (d <= -STEP) { show(true); lastY = y; }
      else if (d >= STEP) { show(false); lastY = y; }
    });
  }, { passive: true });
})();
