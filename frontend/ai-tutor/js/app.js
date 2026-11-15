document.addEventListener('DOMContentLoaded', function() {
  window.character.init();
  var buttons = document.querySelectorAll('.button-grid button');
  buttons.forEach(function(btn) {
    btn.addEventListener('click', function() {
      window.character.setState(btn.dataset.state);
    });
  });
});
