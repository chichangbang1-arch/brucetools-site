(function () {
  function wire(btn, sha) {
    if (!btn || !sha) return;
    var label = btn.textContent;
    function select() {
      var range = document.createRange();
      range.selectNodeContents(sha);
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      btn.textContent = '已选中，按 Ctrl+C 复制';
      setTimeout(function () { btn.textContent = label; }, 2600);
    }
    btn.addEventListener('click', function () {
      var text = sha.textContent.trim();
      try {
        navigator.clipboard.writeText(text).then(function () {
          btn.textContent = '已复制';
          setTimeout(function () { btn.textContent = label; }, 1600);
        }, select);
      } catch (e) { select(); }
    });
  }
  wire(document.getElementById('copy'), document.getElementById('sha'));
  var extra = document.querySelectorAll('[data-copy]');
  for (var i = 0; i < extra.length; i++) {
    wire(extra[i], document.getElementById(extra[i].getAttribute('data-copy')));
  }
})();
