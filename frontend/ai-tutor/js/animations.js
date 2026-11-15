class TeacherAnimations {
  constructor() {
    this.state = 'idle';
    this.talkInterval = null;
    this.blinkTimeout = null;
    this.autoBlinkTimeout = null;
    this.waveInterval = null;
  }

  setState(newState) {
    this.clearAllIntervals();
    this.state = newState;
    console.log('[Teacher] → ' + newState);
    this.applyState();
    if (newState !== 'blink') this.scheduleAutoBlink();
  }

  clearAllIntervals() {
    if (this.talkInterval) { clearInterval(this.talkInterval); this.talkInterval = null; }
    if (this.blinkTimeout) { clearTimeout(this.blinkTimeout); this.blinkTimeout = null; }
    if (this.waveInterval) { clearInterval(this.waveInterval); this.waveInterval = null; }
  }

  scheduleAutoBlink() {
    if (this.autoBlinkTimeout) clearTimeout(this.autoBlinkTimeout);
    const self = this;
    const delay = 3000 + Math.random() * 4000;
    this.autoBlinkTimeout = setTimeout(function() {
      if (self.state === 'idle' || self.state === 'listen' || self.state === 'talk') {
        self.quickBlink();
        self.scheduleAutoBlink();
      }
    }, delay);
  }

  quickBlink() {
    const svg = document.getElementById('teacher-svg').contentDocument || document;
    const leftEye = svg.getElementById('left-eye');
    const rightEye = svg.getElementById('right-eye');
    if (!leftEye) return;
    leftEye.style.transform = 'scaleY(0.1)';
    rightEye.style.transform = 'scaleY(0.1)';
    const self = this;
    setTimeout(function() {
      if (self.state !== 'blink') {
        leftEye.style.transform = 'scaleY(1)';
        rightEye.style.transform = 'scaleY(1)';
      }
    }, 140);
  }

  applyState() {
    const svg = document.getElementById('teacher-svg').contentDocument || document;
    const head = svg.getElementById('head');
    const leftArm = svg.getElementById('left-arm');
    const rightArm = svg.getElementById('right-arm');
    const mouth = svg.getElementById('mouth');
    const leftEye = svg.getElementById('left-eye');
    const rightEye = svg.getElementById('right-eye');
    const leftBrow = svg.getElementById('left-eyebrow');
    const rightBrow = svg.getElementById('right-eyebrow');

    if (!head) return;
    const self = this;

    // Reset
    head.style.transform = 'rotate(0deg) translateY(0)';
    leftArm.style.transform = 'rotate(0deg)';
    rightArm.style.transform = 'rotate(0deg)';
    leftEye.style.transform = 'scaleY(1)';
    rightEye.style.transform = 'scaleY(1)';
    leftBrow.style.transform = 'translateY(0)';
    rightBrow.style.transform = 'translateY(0)';
    mouth.setAttribute('d', 'M 85 110 Q 100 112 115 110');

    switch (this.state) {
      case 'blink':
        leftEye.style.transform = 'scaleY(0.1)';
        rightEye.style.transform = 'scaleY(0.1)';
        this.blinkTimeout = setTimeout(function() {
          leftEye.style.transform = 'scaleY(1)';
          rightEye.style.transform = 'scaleY(1)';
          if (self.state === 'blink') self.state = 'idle';
        }, 200);
        break;

      case 'smile':
        mouth.setAttribute('d', 'M 78 105 Q 100 130 122 105');
        leftBrow.style.transform = 'translateY(-2px)';
        rightBrow.style.transform = 'translateY(-2px)';
        break;

      case 'nod':
        let nods = 0;
        const nodTimer = setInterval(function() {
          if (self.state !== 'nod' || nods > 2) {
            clearInterval(nodTimer);
            if (self.state === 'nod') head.style.transform = 'rotate(0deg) translateY(0)';
            return;
          }
          head.style.transform = nods % 2 === 0 ? 'rotate(0deg) translateY(8px)' : 'rotate(0deg) translateY(0)';
          nods++;
        }, 280);
        break;

      case 'wave':
        rightArm.style.transform = 'rotate(-75deg)';
        let waveCount = 0;
        this.waveInterval = setInterval(function() {
          if (self.state !== 'wave' || waveCount > 5) {
            clearInterval(self.waveInterval);
            rightArm.style.transform = 'rotate(0deg)';
            if (self.state === 'wave') self.state = 'idle';
            return;
          }
          rightArm.style.transform = waveCount % 2 === 0 ? 'rotate(-70deg)' : 'rotate(-85deg)';
          waveCount++;
        }, 180);
        break;

      case 'point':
        leftArm.style.transform = 'rotate(-60deg)';
        head.style.transform = 'rotate(-8deg)';
        break;

      case 'think':
        head.style.transform = 'rotate(-6deg)';
        leftBrow.style.transform = 'translateY(-6px)';
        rightBrow.style.transform = 'translateY(-3px)';
        leftEye.style.transform = 'translate(-2px, -2px)';
        rightEye.style.transform = 'translate(-2px, -2px)';
        break;

      case 'listen':
        head.style.transform = 'rotate(6deg)';
        leftBrow.style.transform = 'translateY(-3px)';
        rightBrow.style.transform = 'translateY(-3px)';
        break;

      case 'talk':
        let isOpen = false;
        this.talkInterval = setInterval(function() {
          if (self.state !== 'talk') return;
          isOpen = !isOpen;
          mouth.setAttribute('d', isOpen ? 'M 82 105 Q 100 128 118 105' : 'M 85 110 Q 100 112 115 110');
          head.style.transform = 'rotate(' + (Math.random() * 3 - 1.5) + 'deg) translateY(' + (Math.random() * 2 - 1) + 'px)';
        }, 140);
        break;

      case 'idle':
      default:
        // Idle handled by CSS breathe (body) and headBob
        break;
    }
  }
}

window.teacherAnim = new TeacherAnimations();
