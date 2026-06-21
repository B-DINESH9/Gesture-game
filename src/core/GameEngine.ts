import { HandTrackingManager } from './HandTrackingManager';
import type { Gesture } from './HandTrackingManager';
import { PhysicsEngine } from './PhysicsEngine';
import { ThreeRenderer } from './ThreeRenderer';
import { AudioManager } from './AudioManager';

export type GameState = 'LOADING' | 'START_SCREEN' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';

export class GameEngine {
  public state: GameState = 'LOADING';
  private handTracking: HandTrackingManager;
  private physics: PhysicsEngine;
  private renderer: ThreeRenderer;
  private audio: AudioManager;
  
  private lastTime: number = 0;
  private animationFrameId: number | null = null;
  public score: number = 0;
  
  public onScoreUpdate: ((score: number) => void) | null = null;
  public onGameOver: ((finalScore: number) => void) | null = null;
  public onUIUpdate: ((energy: number, gesture: Gesture, state: GameState) => void) | null = null;

  constructor(
    handTracking: HandTrackingManager,
    physics: PhysicsEngine,
    renderer: ThreeRenderer,
    audio: AudioManager
  ) {
    this.handTracking = handTracking;
    this.physics = physics;
    this.renderer = renderer;
    this.audio = audio;
  }

  public startGame() {
    this.state = 'PLAYING';
    this.score = 0;
    this.physics.reset();
    this.audio.playStartSound();
    
    if (this.onScoreUpdate) this.onScoreUpdate(this.score);

    this.lastTime = performance.now();
    if (!this.animationFrameId) {
      this.loop(this.lastTime);
    }
  }

  public stop() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  public startRenderLoop() {
      if (!this.animationFrameId) {
          this.lastTime = performance.now();
          this.loop(this.lastTime);
      }
  }

  private loop(currentTime: number) {
    this.animationFrameId = requestAnimationFrame(this.loop.bind(this));
    
    const dt = Math.min((currentTime - this.lastTime) / 1000, 0.1); // Cap at 100ms
    this.lastTime = currentTime;

    // Handle Pausing
    if (this.state === 'PLAYING' && this.handTracking.currentGesture === 'ClosedFist') {
      this.state = 'PAUSED';
      // Optionally play pause sound
    } else if (this.state === 'PAUSED' && this.handTracking.currentGesture !== 'ClosedFist') {
      this.state = 'PLAYING';
    }

    if (this.state === 'PLAYING') {
      this.updatePlaying(dt);
    }

    // Always render
    if (this.state !== 'LOADING') {
      this.renderer.render(this.physics, this.handTracking.isHandVisible);
    }

    // Update UI HUD
    if (this.onUIUpdate) {
      this.onUIUpdate(this.physics.energy, this.handTracking.currentGesture, this.state);
    }
  }

  private updatePlaying(dt: number) {
    if (this.handTracking.isHandVisible) {
      const { gameOver, scoreDelta } = this.physics.update(
        dt,
        this.handTracking.cursor.x,
        this.handTracking.cursor.y,
        this.handTracking.currentGesture
      );
      
      if (scoreDelta > 0) {
        this.score += scoreDelta;
        if (this.score % 50 === 0 && this.score > 0) { 
            this.audio.playPointSound();
        }
        if (this.onScoreUpdate) this.onScoreUpdate(this.score);
      }

      if (gameOver) {
        this.triggerGameOver();
      }
    } else {
      // Game acts as if paused when hand is lost
    }
  }

  private triggerGameOver() {
    this.state = 'GAME_OVER';
    this.audio.playCrashSound();
    if (this.onGameOver) {
      this.onGameOver(this.score);
    }
  }
}
