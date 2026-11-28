import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  NgZone,
  ChangeDetectionStrategy,
} from '@angular/core';

@Component({
  selector: 'app-cursor-glow',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div id="cursor-glow"></div>
    <div id="cursor-dot"></div>
  `,
  styles: [
    `
      #cursor-glow {
        position: fixed;
        width: 480px;
        height: 480px;
        border-radius: 50%;
        pointer-events: none;
        z-index: 2;
        background: radial-gradient(
          circle,
          rgba(13, 204, 250, 0.08),
          rgba(74, 47, 212, 0.05) 40%,
          transparent 70%
        );
        transform: translate(-50%, -50%);
        left: 0;
        top: 0;
        will-change: transform;
        transition: opacity 0.4s ease;
      }
      #cursor-dot {
        position: fixed;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        background: var(--cyan);
        pointer-events: none;
        z-index: 9999;
        transform: translate(-50%, -50%);
        left: 0;
        top: 0;
        will-change: transform;
        opacity: 0.8;
        box-shadow: 0 0 10px rgba(13, 204, 250, 0.5);
        transition: width 0.2s ease, height 0.2s ease, opacity 0.2s ease;
      }
      @media (max-width: 900px) {
        #cursor-glow,
        #cursor-dot {
          display: none;
        }
      }
      @media (pointer: coarse) {
        #cursor-glow,
        #cursor-dot {
          display: none;
        }
      }
    `,
  ],
})
export class CursorGlowComponent implements OnInit, OnDestroy {
  private ngZone = inject(NgZone);
  private animFrame = 0;
  private mouseX = 0;
  private mouseY = 0;
  private glowX = 0;
  private glowY = 0;
  private dotX = 0;
  private dotY = 0;
  private handler?: (e: MouseEvent) => void;

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;

    this.ngZone.runOutsideAngular(() => {
      this.handler = (e: MouseEvent) => {
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
      };

      window.addEventListener('mousemove', this.handler, { passive: true });

      const glow = document.getElementById('cursor-glow');
      const dot = document.getElementById('cursor-dot');
      if (!glow || !dot) return;

      const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

      const render = () => {
        if (!document.hidden) {
          const nextGlowX = lerp(this.glowX, this.mouseX, 0.08);
          const nextGlowY = lerp(this.glowY, this.mouseY, 0.08);
          const nextDotX = lerp(this.dotX, this.mouseX, 0.25);
          const nextDotY = lerp(this.dotY, this.mouseY, 0.25);

          // Only write to DOM if coordinates moved by more than 0.1px
          if (Math.abs(nextGlowX - this.glowX) > 0.1 || Math.abs(nextGlowY - this.glowY) > 0.1) {
            this.glowX = nextGlowX;
            this.glowY = nextGlowY;
            glow.style.transform = `translate3d(${this.glowX - 240}px, ${this.glowY - 240}px, 0)`;
          }

          if (Math.abs(nextDotX - this.dotX) > 0.1 || Math.abs(nextDotY - this.dotY) > 0.1) {
            this.dotX = nextDotX;
            this.dotY = nextDotY;
            dot.style.transform = `translate3d(${this.dotX - 3}px, ${this.dotY - 3}px, 0)`;
          }
        }

        this.animFrame = requestAnimationFrame(render);
      };
      this.animFrame = requestAnimationFrame(render);
    });
  }

  ngOnDestroy(): void {
    cancelAnimationFrame(this.animFrame);
    if (this.handler) {
      window.removeEventListener('mousemove', this.handler);
    }
  }
}
