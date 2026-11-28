import { Injectable, NgZone } from '@angular/core';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

@Injectable({ providedIn: 'root' })
export class AnimationService {
  constructor(private ngZone: NgZone) {}

  initScrollTrigger(): void {
    ScrollTrigger.defaults({
      toggleActions: 'play none none none',
    });
  }

  // ─── BASIC REVEALS ─────────────────────────────────

  revealElement(el: HTMLElement, delay: number = 0): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 50 },
        {
          opacity: 1,
          y: 0,
          duration: 1,
          delay,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }
      );
    });
  }

  revealElements(elements: HTMLElement[], stagger: number = 0.15, delay: number = 0): void {
    if (!elements || elements.length === 0) return;
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        elements,
        { opacity: 0, y: 40 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay,
          stagger,
          ease: 'power3.out',
          scrollTrigger: { trigger: elements[0], start: 'top 88%', once: true },
        }
      );
    });
  }

  // ─── 3D DEPTH REVEALS ─────────────────────────────

  reveal3DCards(elements: HTMLElement[], stagger: number = 0.1): void {
    if (!elements || elements.length === 0) return;
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        elements,
        {
          opacity: 0,
          y: 60,
          rotateX: 15,
          scale: 0.92,
          transformPerspective: 1200,
          transformOrigin: 'center bottom',
        },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          scale: 1,
          duration: 1,
          stagger,
          ease: 'power3.out',
          scrollTrigger: { trigger: elements[0], start: 'top 88%', once: true },
        }
      );
    });
  }

  revealSlideLeft(elements: HTMLElement[], stagger: number = 0.12): void {
    if (!elements || elements.length === 0) return;
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        elements,
        { opacity: 0, x: 80, rotateY: -8, transformPerspective: 1000 },
        {
          opacity: 1,
          x: 0,
          rotateY: 0,
          duration: 1,
          stagger,
          ease: 'power3.out',
          scrollTrigger: { trigger: elements[0], start: 'top 85%', once: true },
        }
      );
    });
  }

  revealSlideRight(elements: HTMLElement[], stagger: number = 0.12): void {
    if (!elements || elements.length === 0) return;
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        elements,
        { opacity: 0, x: -80, rotateY: 8, transformPerspective: 1000 },
        {
          opacity: 1,
          x: 0,
          rotateY: 0,
          duration: 1,
          stagger,
          ease: 'power3.out',
          scrollTrigger: { trigger: elements[0], start: 'top 85%', once: true },
        }
      );
    });
  }

  revealScaleUp(elements: HTMLElement[], stagger: number = 0.1): void {
    if (!elements || elements.length === 0) return;
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        elements,
        { opacity: 0, scale: 0.7, y: 30 },
        {
          opacity: 1,
          scale: 1,
          y: 0,
          duration: 0.9,
          stagger,
          ease: 'back.out(1.4)',
          scrollTrigger: { trigger: elements[0], start: 'top 88%', once: true },
        }
      );
    });
  }

  reveal3DRotation(elements: HTMLElement[], stagger: number = 0.12): void {
    if (!elements || elements.length === 0) return;
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        elements,
        {
          opacity: 0,
          rotateY: -25,
          rotateX: 10,
          scale: 0.85,
          transformPerspective: 1200,
          transformOrigin: 'left center',
        },
        {
          opacity: 1,
          rotateY: 0,
          rotateX: 0,
          scale: 1,
          duration: 1.1,
          stagger,
          ease: 'power3.out',
          scrollTrigger: { trigger: elements[0], start: 'top 85%', once: true },
        }
      );
    });
  }

  revealClipImage(el: HTMLElement): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        el,
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          scale: 1,
          duration: 1.2,
          ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        }
      );
    });
  }

  // ─── TEXT ANIMATIONS ──────────────────────────────

  revealHeading(el: HTMLElement, delay: number = 0): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 50, skewY: 2 },
        {
          opacity: 1,
          y: 0,
          skewY: 0,
          duration: 1,
          delay,
          ease: 'power4.out',
          scrollTrigger: { trigger: el, start: 'top 88%', once: true },
        }
      );
    });
  }

  revealParagraph(el: HTMLElement, delay: number = 0): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        el,
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.9,
          delay,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        }
      );
    });
  }

  // ─── SECTION TRANSITIONS ──────────────────────────

  createSectionParallax(el: HTMLElement, speed: number = 0.3): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.to(el, {
        yPercent: -speed * 100,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 1.5,
        },
      });
    });
  }

  createFloatingAnimation(el: HTMLElement, amplitude: number = 12, duration: number = 3): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.to(el, {
        y: amplitude,
        duration,
        ease: 'sine.inOut',
        repeat: -1,
        yoyo: true,
      });
    });
  }

  createScrollZoom(el: HTMLElement, startScale: number = 1, endScale: number = 1.08): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        el,
        { scale: startScale },
        {
          scale: endScale,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2,
          },
        }
      );
    });
  }

  // ─── COUNTERS ─────────────────────────────────────

  animateCounter(el: HTMLElement, target: number, suffix: string): void {
    this.ngZone.runOutsideAngular(() => {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 2.5,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
        onUpdate: () => {
          el.textContent = Math.floor(obj.val) + suffix;
        },
      });
    });
  }

  // ─── HERO ─────────────────────────────────────────

  heroEntrance(container: HTMLElement): void {
    this.ngZone.runOutsideAngular(() => {
      const tl = gsap.timeline({ delay: 0.4 });

      const eyebrow = container.querySelector('.eyebrow');
      const h1 = container.querySelector('h1');
      const lead = container.querySelector('.lead');
      const actions = container.querySelector('.hero-actions');
      const badge = container.querySelector('.hero-badge');

      if (eyebrow) {
        tl.fromTo(
          eyebrow,
          { opacity: 0, y: 30, scale: 0.95 },
          { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'power3.out' }
        );
      }
      if (h1) {
        tl.fromTo(
          h1,
          { opacity: 0, y: 50, skewY: 2 },
          { opacity: 1, y: 0, skewY: 0, duration: 1, ease: 'power4.out' },
          '-=0.4'
        );
      }
      if (lead) {
        tl.fromTo(
          lead,
          { opacity: 0, y: 30 },
          { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out' },
          '-=0.5'
        );
      }
      if (actions) {
        tl.fromTo(
          actions,
          { opacity: 0, y: 25 },
          { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out' },
          '-=0.4'
        );
      }
      if (badge) {
        tl.fromTo(
          badge,
          { opacity: 0, scale: 0.8 },
          { opacity: 1, scale: 1, duration: 0.6, ease: 'back.out(2)' },
          '-=0.3'
        );
      }

      // Hero scroll-away parallax
      gsap.to(container, {
        yPercent: 30,
        opacity: 0.3,
        ease: 'none',
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'bottom top',
          scrub: 1.5,
        },
      });
    });
  }

  // ─── PARALLAX ─────────────────────────────────────

  createParallax(el: HTMLElement, yPercent: number = -20): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.to(el, {
        yPercent,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      });
    });
  }

  // ─── BACKGROUND GRADIENT TRANSITIONS ──────────────

  createSectionGradientShift(el: HTMLElement, fromBg: string, toBg: string): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        el,
        { background: fromBg },
        {
          background: toBg,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            end: 'top 20%',
            scrub: 1,
          },
        }
      );
    });
  }

  // ─── TIMELINE ANIMATION ───────────────────────────

  animateTimeline(container: HTMLElement): void {
    this.ngZone.runOutsideAngular(() => {
      const line = container.querySelector('.tl-progress-line') as HTMLElement;
      const steps = container.querySelectorAll('.tl-step');

      if (line) {
        gsap.fromTo(
          line,
          { scaleY: 0, transformOrigin: 'top center' },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: container,
              start: 'top 70%',
              end: 'bottom 60%',
              scrub: 1,
            },
          }
        );
      }

      steps.forEach((step, i) => {
        gsap.fromTo(
          step,
          {
            opacity: 0,
            x: i % 2 === 0 ? -50 : 50,
            rotateY: i % 2 === 0 ? -8 : 8,
            transformPerspective: 1000,
          },
          {
            opacity: 1,
            x: 0,
            rotateY: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: { trigger: step, start: 'top 85%', once: true },
          }
        );
      });
    });
  }

  // ─── BENTO GRID ANIMATION ─────────────────────────

  animateBentoGrid(container: HTMLElement): void {
    this.ngZone.runOutsideAngular(() => {
      const items = container.querySelectorAll('.bento-item');
      items.forEach((item, i) => {
        const directions = [
          { x: -60, y: 30, rotateZ: -3 },
          { x: 60, y: 20, rotateZ: 2 },
          { x: 0, y: 50, rotateZ: -1 },
          { x: -40, y: 40, rotateZ: 1 },
          { x: 40, y: 30, rotateZ: -2 },
          { x: 0, y: 60, rotateZ: 0 },
        ];
        const dir = directions[i % directions.length];

        gsap.fromTo(
          item,
          {
            opacity: 0,
            x: dir.x,
            y: dir.y,
            rotateZ: dir.rotateZ,
            scale: 0.88,
          },
          {
            opacity: 1,
            x: 0,
            y: 0,
            rotateZ: 0,
            scale: 1,
            duration: 1,
            delay: i * 0.08,
            ease: 'power3.out',
            scrollTrigger: { trigger: container, start: 'top 80%', once: true },
          }
        );
      });
    });
  }

  // ─── MARQUEE PARALLAX ─────────────────────────────

  createMarqueeDepth(el: HTMLElement): void {
    this.ngZone.runOutsideAngular(() => {
      gsap.fromTo(
        el,
        { rotateX: 6, transformPerspective: 800, transformOrigin: 'center center' },
        {
          rotateX: -3,
          ease: 'none',
          scrollTrigger: {
            trigger: el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 2,
          },
        }
      );
    });
  }

  // ─── CLEANUP ──────────────────────────────────────

  cleanup(): void {
    ScrollTrigger.getAll().forEach((t) => t.kill());
  }

  refreshScrollTrigger(): void {
    ScrollTrigger.refresh();
  }
}
