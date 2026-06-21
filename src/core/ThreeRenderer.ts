import * as THREE from 'three';
import { PhysicsEngine } from './PhysicsEngine';
import type { Anomaly } from './PhysicsEngine';

export class ThreeRenderer {
  public canvas: HTMLCanvasElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  
  private playerMesh: THREE.Mesh;
  private shieldMesh: THREE.Mesh;
  private anomalyMeshes: Map<number, THREE.Mesh> = new Map();
  
  private anomalyGeometries: THREE.BufferGeometry[] = [];
  private anomalyMaterials: THREE.Material[] = [];
  
  // A glowing blue light attached to the player
  private pointLight: THREE.PointLight;
  
  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    
    // Setup Renderer
    this.renderer = new THREE.WebGLRenderer({ 
      canvas, 
      alpha: true, // Allow video background
      antialias: true 
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    
    // Setup Scene
    this.scene = new THREE.Scene();
    
    // Setup Camera
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 100);
    this.camera.position.z = 10;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0x222222);
    this.scene.add(ambientLight);
    
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    hemiLight.position.set(0, 200, 0);
    this.scene.add(hemiLight);
    
    this.pointLight = new THREE.PointLight(0x00ffff, 2, 50);
    this.scene.add(this.pointLight);
    
    // Player Orb (Glowing Sphere)
    const playerGeo = new THREE.SphereGeometry(0.5, 32, 32);
    const playerMat = new THREE.MeshStandardMaterial({ 
      color: 0x00ffff, 
      emissive: 0x00aaaa, 
      roughness: 0.2, 
      metalness: 0.8 
    });
    this.playerMesh = new THREE.Mesh(playerGeo, playerMat);
    this.scene.add(this.playerMesh);
    
    // Shield (Transparent glowing sphere)
    const shieldGeo = new THREE.SphereGeometry(2.0, 32, 32);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x00ffff,
      emissive: 0x00ffff,
      emissiveIntensity: 0.5,
      transparent: true,
      opacity: 0.3,
      wireframe: true
    });
    this.shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    this.scene.add(this.shieldMesh);
    this.shieldMesh.visible = false; // Hidden by default
    
    // Pre-create geometries and materials for anomalies
    this.anomalyGeometries = [
      new THREE.DodecahedronGeometry(1),
      new THREE.OctahedronGeometry(1),
      new THREE.IcosahedronGeometry(1)
    ];
    
    this.anomalyMaterials = [
      new THREE.MeshStandardMaterial({ color: 0xff0055, emissive: 0xaa0033 }), // Red
      new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0xaa5500 }), // Orange
      new THREE.MeshStandardMaterial({ color: 0xff00ff, emissive: 0xaa00aa })  // Purple
    ];
    
    // Handle resize
    window.addEventListener('resize', this.onResize.bind(this));
  }
  
  private onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
  
  public render(physics: PhysicsEngine, isHandVisible: boolean) {
    if (!isHandVisible) {
      // Dim or hide player? We'll just leave it.
      this.playerMesh.material.opacity = 0.5;
      (this.playerMesh.material as THREE.MeshStandardMaterial).transparent = true;
    } else {
      this.playerMesh.material.opacity = 1.0;
    }
    
    // Update player position
    this.playerMesh.position.set(physics.playerPos.x, physics.playerPos.y, physics.playerPos.z);
    this.pointLight.position.copy(this.playerMesh.position);
    
    // Update shield
    this.shieldMesh.position.copy(this.playerMesh.position);
    this.shieldMesh.visible = physics.shieldActive;
    if (physics.shieldActive) {
      this.shieldMesh.rotation.x += 0.05;
      this.shieldMesh.rotation.y += 0.05;
    }
    
    // Sync anomalies
    const currentAnomalyIds = new Set<number>();
    
    physics.anomalies.forEach((anom: Anomaly) => {
      currentAnomalyIds.add(anom.id);
      
      let mesh = this.anomalyMeshes.get(anom.id);
      if (!mesh) {
        // Create new mesh
        const geo = this.anomalyGeometries[anom.id % this.anomalyGeometries.length];
        const mat = this.anomalyMaterials[anom.colorType];
        mesh = new THREE.Mesh(geo, mat);
        
        // Scale to radius
        mesh.scale.set(anom.radius, anom.radius, anom.radius);
        
        this.scene.add(mesh);
        this.anomalyMeshes.set(anom.id, mesh);
      }
      
      // Update position
      mesh.position.set(anom.pos.x, anom.pos.y, anom.pos.z);
      
      // Add some rotation
      mesh.rotation.x += 0.02;
      mesh.rotation.y += 0.03;
    });
    
    // Remove unused meshes
    this.anomalyMeshes.forEach((mesh, id) => {
      if (!currentAnomalyIds.has(id)) {
        this.scene.remove(mesh);
        this.anomalyMeshes.delete(id);
      }
    });
    
    // Render
    this.renderer.render(this.scene, this.camera);
  }
}
