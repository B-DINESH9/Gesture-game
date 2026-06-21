export class UIManager {
  private loadingScreen = document.getElementById('loading-screen') as HTMLElement;
  private startScreen = document.getElementById('start-screen') as HTMLElement;
  private gameOverScreen = document.getElementById('game-over-screen') as HTMLElement;
  private hud = document.getElementById('hud') as HTMLElement;
  
  private scoreVal = document.getElementById('score-val') as HTMLElement;
  private finalScoreVal = document.getElementById('final-score-val') as HTMLElement;
  
  private gestureVal = document.getElementById('gesture-val') as HTMLElement;
  private energyFill = document.getElementById('energy-fill') as HTMLElement;
  
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private restartBtn = document.getElementById('restart-btn') as HTMLButtonElement;
  private mouseControlBtn = document.getElementById('mouse-control-btn') as HTMLButtonElement;

  // Add Pause overlay element dynamically
  private pauseOverlay: HTMLElement;

  constructor() {
    this.pauseOverlay = document.createElement('div');
    this.pauseOverlay.className = 'screen hidden';
    this.pauseOverlay.innerHTML = `<h1>GAME PAUSED</h1><p>Press 'F' or make a Closed Fist to resume</p>`;
    document.getElementById('ui-layer')?.appendChild(this.pauseOverlay);
  }

  public onStartClick(cb: () => void) {
    this.startBtn.addEventListener('click', cb);
  }

  public onMouseControlClick(cb: () => void) {
    this.mouseControlBtn?.addEventListener('click', cb);
  }

  public onRestartClick(cb: () => void) {
    this.restartBtn.addEventListener('click', cb);
  }

  public showLoading() {
    this.hideAll();
    this.loadingScreen.classList.remove('hidden');
    this.loadingScreen.classList.add('active');
  }

  public showStartScreen() {
    this.hideAll();
    this.startScreen.classList.remove('hidden');
    this.startScreen.classList.add('active');
  }

  public showHUD() {
    this.hideAll();
    this.hud.classList.remove('hidden');
    this.hud.classList.add('active');
  }
  
  public showPause() {
    this.pauseOverlay.classList.remove('hidden');
    this.pauseOverlay.classList.add('active');
  }
  
  public hidePause() {
    this.pauseOverlay.classList.remove('active');
    setTimeout(() => {
      if (!this.pauseOverlay.classList.contains('active')) {
        this.pauseOverlay.classList.add('hidden');
      }
    }, 400);
  }

  public showGameOver(score: number) {
    this.hideAll();
    this.finalScoreVal.innerText = score.toString();
    this.gameOverScreen.classList.remove('hidden');
    this.gameOverScreen.classList.add('active');
  }

  public updateScore(score: number) {
    this.scoreVal.innerText = score.toString();
  }
  
  public updateHUDState(energy: number, gesture: string, state: string) {
    this.gestureVal.innerText = gesture;
    this.energyFill.style.width = `${energy}%`;
    
    // Change color based on energy level
    if (energy < 30) {
      this.energyFill.style.background = 'var(--danger-color)';
    } else {
      this.energyFill.style.background = 'var(--accent-color)';
    }
    
    if (state === 'PAUSED') {
      this.showPause();
    } else {
      this.hidePause();
    }
  }

  public showError(message: string, onFallbackClick?: () => void) {
    this.hideAll();
    this.loadingScreen.classList.remove('hidden');
    this.loadingScreen.classList.add('active');
    this.loadingScreen.innerHTML = `
      <h1 class="highlight">ERROR</h1>
      <p>${message}</p>
      <div style="display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; margin-top: 2rem;">
        <button id="error-reload-btn">RELOAD</button>
        ${onFallbackClick ? '<button id="error-fallback-btn">USE MOUSE CONTROL</button>' : ''}
      </div>
    `;

    document.getElementById('error-reload-btn')?.addEventListener('click', () => location.reload());
    if (onFallbackClick) {
      document.getElementById('error-fallback-btn')?.addEventListener('click', onFallbackClick);
    }
  }

  private hideAll() {
    [this.loadingScreen, this.startScreen, this.gameOverScreen, this.hud, this.pauseOverlay].forEach(el => {
      el.classList.remove('active');
      setTimeout(() => {
        // Only hide if it hasn't been made active again
        if (!el.classList.contains('active')) {
          el.classList.add('hidden');
        }
      }, 400); 
    });
  }
}
