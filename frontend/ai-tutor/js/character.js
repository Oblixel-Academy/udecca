class CharacterController {
  constructor() {
    this.isLoaded = false;
    this.state = 'idle';
  }

  init() {
    var svgObj = document.getElementById('teacher-svg');
    if (svgObj) {
      var self = this;
      svgObj.addEventListener('load', function() {
        self.isLoaded = true;
        console.log('✅ Character loaded');
        self.setState('idle');
      });
    }
  }

  setState(state) {
    this.state = state;
    document.querySelectorAll('.button-grid button').forEach(function(btn) {
      btn.classList.remove('active');
      if (btn.dataset.state === state) btn.classList.add('active');
    });
    var statusText = document.getElementById('current-state-text');
    if (statusText) statusText.innerText = state.toUpperCase();
    if (this.isLoaded) window.teacherAnim.setState(state);
  }
}

window.character = new CharacterController();
