export interface Vector3 {
  x: number;
  y: number;
  z: number;
}

export interface Anomaly {
  id: number;
  pos: Vector3;
  velocity: Vector3;
  radius: number;
  active: boolean;
  colorType: number;
}

export class PhysicsEngine {
  // Player state
  public playerPos: Vector3 = { x: 0, y: 0, z: 0 };
  public playerRadius: number = 0.5;
  
  // Energy system (0 to 100)
  public energy: number = 100;
  public shieldActive: boolean = false;
  public shieldRadius: number = 2.0;
  
  // Game state
  public anomalies: Anomaly[] = [];
  private anomalyIdCounter = 0;
  
  public gameSpeedMultiplier = 1.0;
  private timeSinceLastSpawn = 0;
  public spawnInterval = 1.0; // seconds
  
  // World bounds for mapping cursor [0,1] to 3D space
  // We'll set a standard range: X: [-10, 10], Y: [-6, 6] at Z: 0
  private worldWidth = 20;
  private worldHeight = 12;
  
  constructor() {}
  
  public reset() {
    this.energy = 100;
    this.shieldActive = false;
    this.gameSpeedMultiplier = 1.0;
    this.spawnInterval = 1.0;
    this.timeSinceLastSpawn = 0;
    this.anomalies = [];
    this.playerPos = { x: 0, y: 0, z: 0 };
  }
  
  public update(dt: number, cursorX: number, cursorY: number, gesture: string): { gameOver: boolean, scoreDelta: number } {
    let gameOver = false;
    let scoreDelta = 0;
    
    // Process Gesture
    this.shieldActive = false;
    if (gesture === 'OpenPalm') {
      if (this.energy > 0) {
        this.shieldActive = true;
        this.energy -= 25 * dt; // Drain 25% energy per second
        if (this.energy < 0) this.energy = 0;
      }
    } else {
      // Regenerate energy
      this.energy += 10 * dt; // Regen 10% per second
      if (this.energy > 100) this.energy = 100;
    }
    
    // Map normalized cursor [0,1] to 3D world space at Z=0
    // cursorX=0 -> left (-10), cursorX=1 -> right (10)
    // cursorY=0 -> top (6), cursorY=1 -> bottom (-6)
    let targetX = (cursorX - 0.5) * this.worldWidth;
    let targetY = -(cursorY - 0.5) * this.worldHeight;
    
    // Smooth lerp player to target
    this.playerPos.x += (targetX - this.playerPos.x) * 10 * dt;
    this.playerPos.y += (targetY - this.playerPos.y) * 10 * dt;
    
    // Spawn anomalies
    this.timeSinceLastSpawn += dt;
    if (this.timeSinceLastSpawn >= this.spawnInterval) {
      this.spawnAnomaly();
      this.timeSinceLastSpawn = 0;
      this.spawnInterval = Math.max(0.2, this.spawnInterval - 0.02);
      this.gameSpeedMultiplier += 0.05;
    }
    
    // Update anomalies
    for (let i = this.anomalies.length - 1; i >= 0; i--) {
      const anom = this.anomalies[i];
      if (!anom.active) continue;
      
      anom.pos.x += anom.velocity.x * dt;
      anom.pos.y += anom.velocity.y * dt;
      anom.pos.z += anom.velocity.z * this.gameSpeedMultiplier * dt;
      
      // If it passed the player behind the camera
      if (anom.pos.z > 5) {
        anom.active = false;
        this.anomalies.splice(i, 1);
        scoreDelta += 10; // 10 points for dodging
        continue;
      }
      
      // Only check collision when anomaly is close in Z (near the player plane)
      const dz = Math.abs(this.playerPos.z - anom.pos.z);
      if (dz > 4.0) continue; // Too far in depth, skip collision check
      
      // Use only X/Y distance for collision (depth already gated above)
      const dx = this.playerPos.x - anom.pos.x;
      const dy = this.playerPos.y - anom.pos.y;
      const distXY = Math.sqrt(dx*dx + dy*dy);
      
      if (this.shieldActive) {
        // Shield collision (generous radius)
        const shieldR = this.shieldRadius + anom.radius;
        if (distXY < shieldR) {
          // Destroyed by shield!
          anom.active = false;
          this.anomalies.splice(i, 1);
          scoreDelta += 50; // Bonus points for destroying
          continue;
        }
      } else {
        // Player collision — matches visual orb size
        const collisionR = this.playerRadius + anom.radius;
        if (distXY < collisionR && dz < 3.0) {
          gameOver = true;
        }
      }
    }
    
    return { gameOver, scoreDelta };
  }
  
  private spawnAnomaly() {
    const startX = (Math.random() - 0.5) * this.worldWidth * 1.5;
    const startY = (Math.random() - 0.5) * this.worldHeight * 1.5;
    const startZ = -60; // Spawn far in the distance
    
    // Add slight drift towards center
    const velX = -startX * 0.1 * Math.random();
    const velY = -startY * 0.1 * Math.random();
    const velZ = 15 + Math.random() * 10; // Speed moving towards player
    
    this.anomalies.push({
      id: this.anomalyIdCounter++,
      pos: { x: startX, y: startY, z: startZ },
      velocity: { x: velX, y: velY, z: velZ },
      radius: 0.4 + Math.random() * 0.6,
      active: true,
      colorType: Math.floor(Math.random() * 3)
    });
  }
}
