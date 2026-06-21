import { PhysicsEngine } from './PhysicsEngine';

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private width: number = 0;
  private height: number = 0;
  
  private colors = [
    '#ff0055', // Neon Pink
    '#00ffcc', // Neon Cyan
    '#cc00ff'  // Neon Purple
  ];

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const context = canvas.getContext('2d');
    if (!context) throw new Error("Could not get 2D context");
    this.ctx = context;
    
    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  private resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    // Scale for high DPI displays if needed, but for raw performance we stick to 1:1 window pixels
    this.canvas.width = this.width;
    this.canvas.height = this.height;
  }

  public getAspectRatio(): number {
    return this.height === 0 ? 1 : this.width / this.height;
  }

  public render(physics: PhysicsEngine, isHandVisible: boolean) {
    // Clear screen fully to let the video peek through
    this.ctx.clearRect(0, 0, this.width, this.height);
    
    // Add a semi-transparent deep dark blue overlay
    // so the neon glow stands out and the video doesn't wash it out
    this.ctx.fillStyle = 'rgba(5, 5, 16, 0.7)';
    this.ctx.fillRect(0, 0, this.width, this.height);

    // Enable additive blending for neon glowing effect
    this.ctx.globalCompositeOperation = 'lighter';

    // Render obstacles
    for (const obs of physics.obstacles) {
      if (!obs.active) continue;
      
      const px = obs.x * this.width;
      const py = obs.y * this.height;
      const pr = obs.radius * this.height; // Radius is relative to height
      
      this.ctx.beginPath();
      this.ctx.arc(px, py, pr, 0, Math.PI * 2);
      this.ctx.fillStyle = this.colors[obs.colorType];
      this.ctx.shadowColor = this.colors[obs.colorType];
      this.ctx.shadowBlur = 20;
      this.ctx.fill();
      
      // Core glow
      this.ctx.beginPath();
      this.ctx.arc(px, py, pr * 0.4, 0, Math.PI * 2);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.shadowBlur = 0;
      this.ctx.fill();
    }

    // Render player (Hand cursor)
    if (isHandVisible) {
      const px = physics.player.x * this.width;
      const py = physics.player.y * this.height;
      const pr = physics.player.radius * this.height;
      
      this.ctx.beginPath();
      this.ctx.arc(px, py, pr, 0, Math.PI * 2);
      this.ctx.fillStyle = '#00ffff'; // Bright cyan
      this.ctx.shadowColor = '#00ffff';
      this.ctx.shadowBlur = 30;
      this.ctx.fill();
      
      // Inner core
      this.ctx.beginPath();
      this.ctx.arc(px, py, pr * 0.5, 0, Math.PI * 2);
      this.ctx.fillStyle = '#ffffff';
      this.ctx.shadowBlur = 0;
      this.ctx.fill();
    } else {
      // Draw "Hand Lost" warning
      this.ctx.globalCompositeOperation = 'source-over';
      this.ctx.fillStyle = 'rgba(255, 0, 85, 0.8)';
      this.ctx.font = '700 24px Outfit, sans-serif';
      this.ctx.textAlign = 'center';
      this.ctx.shadowBlur = 0;
      this.ctx.fillText('HAND TRACKING LOST - PLEASE RAISE HAND', this.width / 2, 80);
    }
    
    // Reset composite operation
    this.ctx.globalCompositeOperation = 'source-over';
  }
}
