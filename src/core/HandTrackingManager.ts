export type Gesture = 'None' | 'IndexPointing' | 'OpenPalm' | 'ClosedFist' | 'TwoFingersUp';

export interface Point2D {
  x: number;
  y: number;
}

export class HandTrackingManager {
  private hands: any;
  private camera: any;
  private videoElement: HTMLVideoElement;
  private onReadyCallback: () => void;
  
  // Smoothed cursor position in normalized coordinates [0, 1]
  public cursor: Point2D = { x: 0.5, y: 0.5 };
  public isHandVisible: boolean = false;
  public currentGesture: Gesture = 'None';
  
  // Smoothing factor (0.0 to 1.0). Lower is smoother but more laggy.
  private smoothingAlpha: number = 0.4;
  private initialized: boolean = false;
  public isMouseControl: boolean = false;
  
  constructor(videoElement: HTMLVideoElement, onReady: () => void) {
    this.videoElement = videoElement;
    this.onReadyCallback = onReady;
    
    try {
      const HandsClass = (window as any).Hands;
      if (HandsClass) {
        this.hands = new HandsClass({
          locateFile: (file: string) => `${import.meta.env.BASE_URL}hands/${file}`
        });
        
        this.hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1, // Balance between accuracy and speed
          minDetectionConfidence: 0.6,
          minTrackingConfidence: 0.6
        });
        
        this.hands.onResults(this.onResults.bind(this));
      }
    } catch (e) {
      console.warn("MediaPipe Hands could not be initialized directly. Falling back to mouse controls.", e);
    }
  }
  
  public async start(): Promise<void> {
    if (this.isMouseControl) return;
    try {
      const CameraClass = (window as any).Camera;
      if (!CameraClass || !this.hands) {
        throw new Error("Camera utility or MediaPipe Hands not loaded.");
      }
      this.camera = new CameraClass(this.videoElement, {
        onFrame: async () => {
          if (this.isMouseControl) return;
          await this.hands.send({ image: this.videoElement });
        },
        width: 640,
        height: 480
      });
      
      await this.camera.start();
    } catch (err) {
      console.error("Camera failed to start:", err);
      throw err;
    }
  }
  
  public enableMouseControl(canvas: HTMLCanvasElement): void {
    if (this.isMouseControl) return;
    this.isMouseControl = true;
    this.isHandVisible = true;
    this.currentGesture = 'IndexPointing';
    
    if (this.videoElement) {
      this.videoElement.style.display = 'none';
    }
    
    if (this.camera) {
      try {
        this.camera.stop();
      } catch (e) {
        console.warn("Could not stop camera:", e);
      }
    }
    
    // Mouse move controls pointer directly
    canvas.style.cursor = 'none'; // hide system cursor on canvas for game immersion
    canvas.addEventListener('mousemove', (e) => {
      if (!this.isMouseControl) return;
      const rect = canvas.getBoundingClientRect();
      const rawX = (e.clientX - rect.left) / rect.width;
      const rawY = (e.clientY - rect.top) / rect.height;
      this.cursor.x = rawX;
      this.cursor.y = rawY;
      this.isHandVisible = true;
    });
    
    // Click maps to energy shield (OpenPalm)
    canvas.addEventListener('mousedown', (e) => {
      if (!this.isMouseControl) return;
      if (e.button === 0) {
        this.currentGesture = 'OpenPalm';
      }
    });
    
    canvas.addEventListener('mouseup', (e) => {
      if (!this.isMouseControl) return;
      if (e.button === 0) {
        this.currentGesture = 'IndexPointing';
      }
    });
    
    canvas.addEventListener('mouseleave', () => {
      if (!this.isMouseControl) return;
      this.isHandVisible = false;
      this.currentGesture = 'None';
    });
    
    canvas.addEventListener('mouseenter', () => {
      if (!this.isMouseControl) return;
      this.isHandVisible = true;
      this.currentGesture = 'IndexPointing';
    });
    
    // Spacebar to use shield, F/P/Escape to pause
    window.addEventListener('keydown', (e) => {
      if (!this.isMouseControl) return;
      if (e.code === 'Space') {
        this.currentGesture = 'OpenPalm';
        e.preventDefault();
      } else if (e.code === 'KeyF' || e.code === 'KeyP') {
        if (this.currentGesture === 'ClosedFist') {
          this.currentGesture = 'IndexPointing';
        } else {
          this.currentGesture = 'ClosedFist';
        }
      }
    });
    
    window.addEventListener('keyup', (e) => {
      if (!this.isMouseControl) return;
      if (e.code === 'Space') {
        this.currentGesture = 'IndexPointing';
      }
    });
    
    // Trigger onReadyCallback
    setTimeout(() => {
      if (!this.initialized) {
        this.initialized = true;
        this.onReadyCallback();
      }
    }, 100);
  }
  
  public stop(): void {
    if (this.camera) {
      try {
        this.camera.stop();
      } catch (e) {
        console.warn(e);
      }
    }
    if (this.hands) {
      try {
        this.hands.close();
      } catch (e) {
        console.warn(e);
      }
    }
  }
  
  private isFingerExtended(tipId: number, pipId: number, landmarks: any[]): boolean {
    const wrist = landmarks[0];
    const tip = landmarks[tipId];
    const pip = landmarks[pipId];
    const distTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
    const distPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
    return distTip > distPip * 1.15; // 1.15 is a threshold for extension
  }
  
  private detectGesture(landmarks: any[]): Gesture {
    // Check extension for the 4 main fingers
    const indexExt = this.isFingerExtended(8, 6, landmarks);
    const middleExt = this.isFingerExtended(12, 10, landmarks);
    const ringExt = this.isFingerExtended(16, 14, landmarks);
    const pinkyExt = this.isFingerExtended(20, 18, landmarks);
    
    // Check thumb: compare tip (4) to base (2)
    const wrist = landmarks[0];
    const thumbTip = landmarks[4];
    const thumbBase = landmarks[2];
    const thumbExt = Math.hypot(thumbTip.x - wrist.x, thumbTip.y - wrist.y) > 
                     Math.hypot(thumbBase.x - wrist.x, thumbBase.y - wrist.y) * 1.3;
                     
    if (indexExt && middleExt && ringExt && pinkyExt && thumbExt) {
      return 'OpenPalm';
    } else if (!indexExt && !middleExt && !ringExt && !pinkyExt) {
      return 'ClosedFist';
    } else if (indexExt && middleExt && !ringExt && !pinkyExt) {
      return 'TwoFingersUp';
    } else if (indexExt && !middleExt && !ringExt && !pinkyExt) {
      return 'IndexPointing';
    }
    
    return 'None';
  }
  
  private onResults(results: any): void {
    if (!this.initialized) {
        this.initialized = true;
        this.onReadyCallback();
    }
    
    if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
      this.isHandVisible = true;
      const landmarks = results.multiHandLandmarks[0];
      
      this.currentGesture = this.detectGesture(landmarks);
      
      // Index finger tip is landmark 8 in MediaPipe
      const indexTip = landmarks[8];
      
      // Mirror the x-coordinate for natural webcam interaction
      const rawX = 1.0 - indexTip.x;
      const rawY = indexTip.y;
      
      // Exponential Moving Average (EMA) for smoothing
      this.cursor.x = this.smoothingAlpha * rawX + (1 - this.smoothingAlpha) * this.cursor.x;
      this.cursor.y = this.smoothingAlpha * rawY + (1 - this.smoothingAlpha) * this.cursor.y;
    } else {
      this.isHandVisible = false;
      this.currentGesture = 'None';
    }
  }
}
