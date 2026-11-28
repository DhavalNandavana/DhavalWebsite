import {
  Component,
  AfterViewInit,
  OnDestroy,
  ElementRef,
  viewChild,
  inject,
  ChangeDetectionStrategy,
  NgZone,
} from '@angular/core';
import { AnimationService } from '../../../core/services/animation.service';
import { ScrollService } from '../../../core/services/scroll.service';
import { ThreeService, ManagedScene } from '../../../core/services/three.service';
import { MagneticDirective } from '../../../shared/directives/magnetic.directive';
import * as THREE from 'three';

@Component({
  selector: 'app-hero',
  standalone: true,
  imports: [MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './hero.component.html',
  styleUrl: './hero.component.css',
})
export class HeroComponent implements AfterViewInit, OnDestroy {
  private animationService = inject(AnimationService);
  private scrollService = inject(ScrollService);
  private threeService = inject(ThreeService);
  private ngZone = inject(NgZone);

  private heroSection = viewChild<ElementRef>('heroSection');
  private threeContainer = viewChild<ElementRef>('threeContainer');

  private managedScene: ManagedScene | null = null;
  private floatingGroup: THREE.Group | null = null;
  private particlesMesh: THREE.Points | null = null;
  private vortexMesh: THREE.Points | null = null;
  private energyRing: THREE.Line | null = null;
  private energyRing2: THREE.Line | null = null;
  private mouseReactiveGroup: THREE.Group | null = null;

  private mouseX = 0;
  private mouseY = 0;
  private targetMouseX = 0;
  private targetMouseY = 0;
  private springMouseX = 0;
  private springMouseY = 0;
  private springVelX = 0;
  private springVelY = 0;

  private mouseMoveHandler?: (e: MouseEvent) => void;
  private observer?: IntersectionObserver;
  private isVisible = true;

  ngAfterViewInit(): void {
    this.init3DScene();
    this.initVisibilityObserver();

    const heroEl = this.heroSection()?.nativeElement;
    if (heroEl) {
      this.animationService.heroEntrance(heroEl);
    }
  }

  scrollTo(id: string, event: Event): void {
    event.preventDefault();
    this.scrollService.scrollTo(id);
  }

  ngOnDestroy(): void {
    if (this.mouseMoveHandler) {
      window.removeEventListener('mousemove', this.mouseMoveHandler);
    }
    this.observer?.disconnect();
    this.managedScene?.destroy();
  }

  private initVisibilityObserver(): void {
    const section = this.heroSection()?.nativeElement;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    this.observer = new IntersectionObserver(
      ([entry]) => {
        this.isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );

    this.observer.observe(section);
  }

  private init3DScene(): void {
    const container = this.threeContainer()?.nativeElement as HTMLElement;
    if (!container) return;

    this.managedScene = this.threeService.createScene({
      container,
      alpha: true,
      antialias: true,
    });

    if (!this.managedScene) return;

    const { scene, camera } = this.managedScene;
    camera.position.z = 6;

    // Ambient & Directional Lighting for 3D depth
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const pointLightCyan = new THREE.PointLight(0x0dccfa, 3, 20);
    pointLightCyan.position.set(4, 3, 4);
    scene.add(pointLightCyan);

    const pointLightPurple = new THREE.PointLight(0x4a2fd4, 3.5, 20);
    pointLightPurple.position.set(-4, -3, 3);
    scene.add(pointLightPurple);

    // Create 3D floating wireframe geometries
    this.floatingGroup = this.threeService.createFloatingGeometries(scene);

    // Create high-end 3D starfield / particle nebula
    this.create3DParticleNebula(scene);

    // Create vortex/tunnel particle effect
    this.createVortexTunnel(scene);

    // Create glowing energy rings
    this.createEnergyRings(scene);

    // Create mouse-reactive 3D elements
    this.createMouseReactiveElements(scene);

    // Mouse movement interaction for 3D parallax - run outside Angular zone to prevent change detection ticks
    this.mouseMoveHandler = (e: MouseEvent) => {
      const halfW = window.innerWidth / 2;
      const halfH = window.innerHeight / 2;
      this.targetMouseX = (e.clientX - halfW) / halfW;
      this.targetMouseY = (e.clientY - halfH) / halfH;
    };
    this.ngZone.runOutsideAngular(() => {
      window.addEventListener('mousemove', this.mouseMoveHandler!, { passive: true });
    });

    // Animation Loop
    this.threeService.startLoop(this.managedScene, (time: number) => {
      if (!this.isVisible) return false;

      // Smooth mouse lerping
      this.mouseX += (this.targetMouseX - this.mouseX) * 0.05;
      this.mouseY += (this.targetMouseY - this.mouseY) * 0.05;

      // Spring physics for mouse-reactive elements
      const springK = 0.08;
      const damping = 0.85;
      this.springVelX += (this.targetMouseX - this.springMouseX) * springK;
      this.springVelY += (this.targetMouseY - this.springMouseY) * springK;
      this.springVelX *= damping;
      this.springVelY *= damping;
      this.springMouseX += this.springVelX;
      this.springMouseY += this.springVelY;

      // Animate floating geometric objects
      if (this.floatingGroup) {
        this.threeService.animateFloatingGroup(this.floatingGroup, time);
        this.floatingGroup.rotation.y = this.mouseX * 0.35;
        this.floatingGroup.rotation.x = -this.mouseY * 0.25;
      }

      // Slowly rotate particle field
      if (this.particlesMesh) {
        this.particlesMesh.rotation.y = time * 0.00015 + this.mouseX * 0.15;
        this.particlesMesh.rotation.x = time * 0.00008 - this.mouseY * 0.1;
      }

      // Animate vortex tunnel
      if (this.vortexMesh) {
        this.vortexMesh.rotation.z = time * 0.0003;
        this.vortexMesh.rotation.y = time * 0.0001 + this.mouseX * 0.08;
        // Pulse the vortex particles
        const vMat = this.vortexMesh.material as THREE.PointsMaterial;
        vMat.opacity = 0.4 + Math.sin(time * 0.001) * 0.15;
      }

      // Animate energy rings
      if (this.energyRing) {
        this.energyRing.rotation.x = time * 0.0002 + 0.3;
        this.energyRing.rotation.y = time * 0.00035;
        this.energyRing.rotation.z = Math.sin(time * 0.0004) * 0.15;
      }
      if (this.energyRing2) {
        this.energyRing2.rotation.x = time * -0.00015 + 1.2;
        this.energyRing2.rotation.y = time * -0.0003 + 0.5;
        this.energyRing2.rotation.z = Math.cos(time * 0.0003) * 0.2;
      }

      // Animate mouse-reactive elements with spring physics
      if (this.mouseReactiveGroup) {
        this.mouseReactiveGroup.children.forEach((child, i) => {
          const offset = i * 0.8;
          child.position.x = this.springMouseX * (2.5 + offset) + Math.sin(time * 0.001 + i) * 0.3;
          child.position.y = -this.springMouseY * (2.0 + offset * 0.5) + Math.cos(time * 0.0012 + i * 1.5) * 0.25;
          child.rotation.x = time * 0.0005 + i;
          child.rotation.y = time * 0.0003 + i * 0.5;
          // Pulsing scale
          const pulse = 1.0 + Math.sin(time * 0.002 + i * 2) * 0.08;
          child.scale.setScalar(pulse);
        });
      }

      // Parallax camera sway
      camera.position.x = this.mouseX * 0.5;
      camera.position.y = -this.mouseY * 0.4;
      camera.lookAt(0, 0, 0);

      return true;
    });
  }

  private create3DParticleNebula(scene: THREE.Scene): void {
    const isLow = this.threeService.isLowPerformance;
    const count = isLow ? 120 : 500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);

    const color1 = new THREE.Color(0x0dccfa); // cyan
    const color2 = new THREE.Color(0x4a2fd4); // purple
    const color3 = new THREE.Color(0xff6b35); // warm accent

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = (Math.random() - 0.5) * 14;
      positions[i3 + 2] = (Math.random() - 0.5) * 14;

      const mixed = Math.random();
      const c = mixed < 0.5 ? color1.clone().lerp(color2, mixed * 2) : color2.clone().lerp(color3, (mixed - 0.5) * 2);

      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;

      // Pre-calculated depth-of-field scale once (no per-frame GPU re-uploads)
      const dist = Math.abs(positions[i3 + 2]);
      const baseSz = 0.04 + Math.random() * 0.05;
      const dofScale = Math.max(0.4, 1.0 - dist * 0.05);
      sizes[i] = baseSz * dofScale;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

    const material = new THREE.PointsMaterial({
      size: 0.07,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.particlesMesh = new THREE.Points(geometry, material);
    scene.add(this.particlesMesh);
  }

  private createVortexTunnel(scene: THREE.Scene): void {
    const isLow = this.threeService.isLowPerformance;
    const count = isLow ? 200 : 800;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const color1 = new THREE.Color(0x0dccfa);
    const color2 = new THREE.Color(0x4a2fd4);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      // Spiral/vortex distribution
      const t = i / count;
      const angle = t * Math.PI * 12; // multiple spiral turns
      const radius = 1.5 + t * 4.5;
      const depth = (t - 0.5) * 16;

      positions[i3] = Math.cos(angle) * radius + (Math.random() - 0.5) * 0.6;
      positions[i3 + 1] = Math.sin(angle) * radius + (Math.random() - 0.5) * 0.6;
      positions[i3 + 2] = depth + (Math.random() - 0.5) * 1.5;

      // Gradient from cyan at center to purple at edges
      const c = color1.clone().lerp(color2, t);
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: isLow ? 0.04 : 0.05,
      vertexColors: true,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    this.vortexMesh = new THREE.Points(geometry, material);
    this.vortexMesh.position.z = -4;
    scene.add(this.vortexMesh);
  }

  private createEnergyRings(scene: THREE.Scene): void {
    const isLow = this.threeService.isLowPerformance;
    const segments = isLow ? 64 : 128;

    // Ring 1: Cyan orbital
    const ringGeom1 = new THREE.BufferGeometry();
    const ringPositions1 = new Float32Array((segments + 1) * 3);
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      ringPositions1[i * 3] = Math.cos(angle) * 4.0;
      ringPositions1[i * 3 + 1] = Math.sin(angle) * 4.0;
      ringPositions1[i * 3 + 2] = Math.sin(angle * 3) * 0.3; // wobble
    }
    ringGeom1.setAttribute('position', new THREE.BufferAttribute(ringPositions1, 3));

    const ringMat1 = new THREE.LineBasicMaterial({
      color: 0x0dccfa,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
    });

    this.energyRing = new THREE.Line(ringGeom1, ringMat1);
    this.energyRing.position.z = -2;
    scene.add(this.energyRing);

    // Ring 2: Purple orbital (tilted differently)
    const ringGeom2 = new THREE.BufferGeometry();
    const ringPositions2 = new Float32Array((segments + 1) * 3);
    for (let i = 0; i <= segments; i++) {
      const angle = (i / segments) * Math.PI * 2;
      ringPositions2[i * 3] = Math.cos(angle) * 3.2;
      ringPositions2[i * 3 + 1] = Math.sin(angle) * 3.2;
      ringPositions2[i * 3 + 2] = Math.cos(angle * 2) * 0.4;
    }
    ringGeom2.setAttribute('position', new THREE.BufferAttribute(ringPositions2, 3));

    const ringMat2 = new THREE.LineBasicMaterial({
      color: 0x4a2fd4,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
    });

    this.energyRing2 = new THREE.Line(ringGeom2, ringMat2);
    this.energyRing2.position.z = -1;
    scene.add(this.energyRing2);
  }

  private createMouseReactiveElements(scene: THREE.Scene): void {
    if (this.threeService.isLowPerformance) return; // skip on mobile

    this.mouseReactiveGroup = new THREE.Group();

    const configs = [
      { geom: new THREE.IcosahedronGeometry(0.25, 1), color: 0x0dccfa, z: 1 },
      { geom: new THREE.OctahedronGeometry(0.18, 0), color: 0x4a2fd4, z: 0.5 },
      { geom: new THREE.TetrahedronGeometry(0.2, 0), color: 0xff6b35, z: 1.5 },
    ];

    configs.forEach((cfg) => {
      const mat = new THREE.MeshBasicMaterial({
        color: cfg.color,
        transparent: true,
        opacity: 0.25,
        wireframe: true,
      });
      const mesh = new THREE.Mesh(cfg.geom, mat);
      mesh.position.z = cfg.z;
      this.mouseReactiveGroup!.add(mesh);
    });

    scene.add(this.mouseReactiveGroup);
  }
}
