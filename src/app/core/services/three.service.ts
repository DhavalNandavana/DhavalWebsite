import { Injectable, NgZone, OnDestroy } from '@angular/core';
import * as THREE from 'three';

export interface SceneConfig {
  container: HTMLElement;
  alpha?: boolean;
  antialias?: boolean;
  pixelRatio?: number;
}

export interface ManagedScene {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  animationId: number;
  destroy: () => void;
}

@Injectable({ providedIn: 'root' })
export class ThreeService implements OnDestroy {
  private scenes: ManagedScene[] = [];
  private isMobile = false;
  private prefersReducedMotion = false;

  constructor(private ngZone: NgZone) {
    if (typeof window !== 'undefined') {
      this.isMobile = window.innerWidth < 768 || /Mobi|Android/i.test(navigator.userAgent);
      this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
  }

  get isLowPerformance(): boolean {
    return this.isMobile || this.prefersReducedMotion;
  }

  createScene(config: SceneConfig): ManagedScene | null {
    if (typeof window === 'undefined') return null;

    const { container, alpha = true, antialias = true } = config;
    const width = container.clientWidth;
    const height = container.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({
      alpha,
      antialias: this.isMobile ? false : antialias,
      powerPreference: this.isMobile ? 'low-power' : 'high-performance',
      precision: this.isMobile ? 'mediump' : 'highp',
    });

    // Adaptive DPR: cap at 1.5 on desktop, 1.0 on mobile to prevent GPU fill-rate bottlenecks
    const dpr = config.pixelRatio ?? (this.isMobile ? 1 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);
    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.pointerEvents = 'none';

    const managed: ManagedScene = {
      scene,
      camera,
      renderer,
      animationId: 0,
      destroy: () => {
        cancelAnimationFrame(managed.animationId);
        renderer.dispose();
        renderer.forceContextLoss();
        if (renderer.domElement.parentElement) {
          renderer.domElement.parentElement.removeChild(renderer.domElement);
        }
        scene.traverse((obj: any) => {
          if (obj.geometry) {
            obj.geometry.dispose();
          }
          if (obj.material) {
            if (Array.isArray(obj.material)) {
              obj.material.forEach((m: any) => m.dispose());
            } else {
              obj.material.dispose();
            }
          }
        });
        const idx = this.scenes.indexOf(managed);
        if (idx > -1) this.scenes.splice(idx, 1);
      },
    };

    this.scenes.push(managed);

    // Debounced resize handler with RAF
    let resizeRaf = 0;
    const onResize = () => {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        const w = container.clientWidth;
        const h = container.clientHeight;
        if (w === 0 || h === 0) return;
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
    };
    window.addEventListener('resize', onResize, { passive: true });

    const origDestroy = managed.destroy;
    managed.destroy = () => {
      cancelAnimationFrame(resizeRaf);
      window.removeEventListener('resize', onResize);
      origDestroy();
    };

    return managed;
  }

  startLoop(managed: ManagedScene, onFrame: (time: number) => boolean | void): void {
    this.ngZone.runOutsideAngular(() => {
      const loop = (time: number) => {
        // Pause WebGL rendering entirely when tab is hidden
        if (typeof document !== 'undefined' && document.hidden) {
          managed.animationId = requestAnimationFrame(loop);
          return;
        }

        const shouldRender = onFrame(time) !== false;
        if (shouldRender) {
          managed.renderer.render(managed.scene, managed.camera);
        }
        managed.animationId = requestAnimationFrame(loop);
      };
      managed.animationId = requestAnimationFrame(loop);
    });
  }

  createFloatingGeometries(scene: THREE.Scene): THREE.Group {
    const group = new THREE.Group();
    const shapes: THREE.Mesh[] = [];
    const count = this.isMobile ? 6 : 14;

    const paletteMaterials = [
      new THREE.MeshBasicMaterial({
        color: 0x0dccfa,
        transparent: true,
        opacity: 0.18,
        wireframe: true,
      }),
      new THREE.MeshBasicMaterial({
        color: 0x4a2fd4,
        transparent: true,
        opacity: 0.15,
        wireframe: true,
      }),
      new THREE.MeshBasicMaterial({
        color: 0xff6b35,
        transparent: true,
        opacity: 0.12,
        wireframe: true,
      }),
    ];

    const geometries = [
      () => new THREE.IcosahedronGeometry(0.4 + Math.random() * 0.5, 1),
      () => new THREE.OctahedronGeometry(0.3 + Math.random() * 0.4, 0),
      () => new THREE.TorusGeometry(0.3 + Math.random() * 0.3, 0.08 + Math.random() * 0.06, 8, 24),
      () => new THREE.TetrahedronGeometry(0.3 + Math.random() * 0.4, 0),
      () => new THREE.DodecahedronGeometry(0.3 + Math.random() * 0.3, 0),
    ];

    for (let i = 0; i < count; i++) {
      const geom = geometries[Math.floor(Math.random() * geometries.length)]();
      const mat = paletteMaterials[Math.floor(Math.random() * paletteMaterials.length)].clone();
      const mesh = new THREE.Mesh(geom, mat);

      mesh.position.set(
        (Math.random() - 0.5) * 14,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8 - 2
      );
      mesh.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      mesh.userData['speed'] = 0.001 + Math.random() * 0.003;
      mesh.userData['floatSpeed'] = 0.3 + Math.random() * 0.5;
      mesh.userData['floatAmplitude'] = 0.2 + Math.random() * 0.5;
      mesh.userData['baseY'] = mesh.position.y;

      shapes.push(mesh);
      group.add(mesh);
    }

    scene.add(group);
    return group;
  }

  animateFloatingGroup(group: THREE.Group, time: number, scrollProgress: number = 0): void {
    group.children.forEach((child) => {
      if (child instanceof THREE.Mesh) {
        const speed = child.userData['speed'] as number;
        const floatSpeed = child.userData['floatSpeed'] as number;
        const floatAmp = child.userData['floatAmplitude'] as number;
        const baseY = child.userData['baseY'] as number;

        child.rotation.x += speed;
        child.rotation.y += speed * 0.7;
        child.position.y = baseY + Math.sin(time * 0.001 * floatSpeed) * floatAmp;
        child.position.x += Math.sin(time * 0.0005) * 0.001;
      }
    });

    // Subtle rotation of entire group based on scroll
    group.rotation.y = scrollProgress * 0.5;
    group.rotation.x = scrollProgress * 0.2;
  }

  ngOnDestroy(): void {
    this.scenes.forEach((s) => s.destroy());
    this.scenes = [];
  }
}
