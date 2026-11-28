import { Injectable, NgZone, signal, OnDestroy } from '@angular/core';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Injectable({ providedIn: 'root' })
export class ScrollService implements OnDestroy {
  readonly isScrolled = signal(false);

  private lenis: Lenis | null = null;
  private rafCallback: ((time: number) => void) | null = null;
  private isDestroyed = false;

  constructor(private ngZone: NgZone) {}

  init(): void {
    if (typeof window === 'undefined' || this.lenis) return;

    this.ngZone.runOutsideAngular(() => {
      // 1. Initialize Lenis for responsive, ultra-smooth momentum scrolling
      this.lenis = new Lenis({
        duration: 0.9,
        easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        smoothWheel: true,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.0,
        infinite: false,
      });

      // 2. Synchronize Lenis scroll updates with GSAP ScrollTrigger
      this.lenis.on('scroll', (e: { scroll: number }) => {
        ScrollTrigger.update();
        const shouldBeScrolled = e.scroll > 60;
        if (this.isScrolled() !== shouldBeScrolled) {
          this.ngZone.run(() => {
            this.isScrolled.set(shouldBeScrolled);
          });
        }
      });

      // 3. Connect Lenis RAF to GSAP Ticker for frame-perfect sync
      this.rafCallback = (time: number) => {
        if (!this.isDestroyed && this.lenis) {
          this.lenis.raf(time * 1000);
        }
      };
      gsap.ticker.add(this.rafCallback);

      // Disable GSAP lag smoothing when coupled with Lenis to prevent micro-stutter
      gsap.ticker.lagSmoothing(0);
    });
  }

  scrollTo(target: string | number | HTMLElement, offset: number = 0): void {
    if (typeof window === 'undefined') return;

    let targetEl: HTMLElement | null = null;
    if (typeof target === 'string') {
      const id = target.startsWith('#') ? target.substring(1) : target;
      targetEl = document.getElementById(id);
    } else if (target instanceof HTMLElement) {
      targetEl = target;
    }

    const header = document.getElementById('site-header') || document.querySelector('header');
    const headerOffset = header?.offsetHeight ?? 72;
    const finalOffset = -headerOffset + offset;

    if (this.lenis) {
      if (targetEl) {
        this.lenis.scrollTo(targetEl, { offset: finalOffset, duration: 1.15 });
      } else if (typeof target === 'number') {
        this.lenis.scrollTo(target, { duration: 1.15 });
      }
    } else {
      if (targetEl) {
        const elementPosition = targetEl.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset + finalOffset;
        window.scrollTo({ top: Math.max(0, offsetPosition), behavior: 'smooth' });
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: 'smooth' });
      }
    }
  }

  stop(): void {
    this.lenis?.stop();
  }

  start(): void {
    this.lenis?.start();
  }

  get instance(): Lenis | null {
    return this.lenis;
  }

  destroy(): void {
    this.ngOnDestroy();
  }

  ngOnDestroy(): void {
    this.isDestroyed = true;
    if (this.rafCallback) {
      gsap.ticker.remove(this.rafCallback);
      this.rafCallback = null;
    }
    this.lenis?.destroy();
    this.lenis = null;
  }
}
