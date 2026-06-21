import './style.css';
import { HandTrackingManager } from './core/HandTrackingManager';
import { PhysicsEngine } from './core/PhysicsEngine';
import { ThreeRenderer } from './core/ThreeRenderer';
import { AudioManager } from './core/AudioManager';
import { GameEngine } from './core/GameEngine';
import { UIManager } from './core/UIManager';

window.addEventListener('DOMContentLoaded', async () => {
  const videoElement = document.querySelector('.input_video') as HTMLVideoElement;
  const canvasElement = document.getElementById('gameCanvas') as HTMLCanvasElement;
  
  const ui = new UIManager();
  ui.showLoading();

  const audio = new AudioManager();
  const physics = new PhysicsEngine();
  const renderer = new ThreeRenderer(canvasElement);
  
  let engine: GameEngine;
  let handTracking: HandTrackingManager;
  let usingMouseFallback = false;

  const enableMouseControl = () => {
    if (usingMouseFallback) return;
    usingMouseFallback = true;
    console.log("Switching to mouse control fallback...");
    handTracking.enableMouseControl(canvasElement);
  };

  try {
    handTracking = new HandTrackingManager(videoElement, () => {
      ui.showStartScreen();
      engine.startRenderLoop();
    });

    engine = new GameEngine(handTracking, physics, renderer, audio);

    engine.onScoreUpdate = (score) => ui.updateScore(score);
    engine.onGameOver = (finalScore) => ui.showGameOver(finalScore);
    engine.onUIUpdate = (energy, gesture, state) => ui.updateHUDState(energy, gesture, state);

    ui.onMouseControlClick(enableMouseControl);

    ui.onStartClick(() => {
      audio.init(); // Must be initialized upon user gesture
      ui.showHUD();
      engine.startGame();
    });

    ui.onRestartClick(() => {
      ui.showHUD();
      engine.startGame();
    });

    // Set a timeout to suggest mouse controls if camera initialization hangs (e.g. in test/headless envs)
    const timeoutId = setTimeout(() => {
      if (!usingMouseFallback && !handTracking.isMouseControl) {
        console.warn("Camera initialization taking too long. Prompting mouse controls.");
        ui.showError(
          "Camera initialization is taking too long. This may be because webcam permissions are pending or there is no camera device.",
          enableMouseControl
        );
      }
    }, 5000);

    // Request camera and initialize MediaPipe
    await handTracking.start();
    clearTimeout(timeoutId);

  } catch (error) {
    console.error("Failed to start hand tracking:", error);
    ui.showError(
      "Failed to access webcam or initialize tracking. You can play using your mouse/keyboard instead.",
      enableMouseControl
    );
  }
});
