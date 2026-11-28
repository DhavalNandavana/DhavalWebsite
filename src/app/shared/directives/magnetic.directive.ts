import { Directive, ElementRef, inject, OnInit, OnDestroy, NgZone } from '@angular/core';

@Directive({
  selector: '[appMagnetic]',
  standalone: true,
})
export class MagneticDirective implements OnInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private ngZone = inject(NgZone);

  private mouseMoveHandler?: (e: MouseEvent) => void;
  private mouseLeaveHandler?: () => void;

  ngOnInit(): void {
    if (typeof window === 'undefined') return;

    const el = this.el.nativeElement;
    el.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1)';
    el.style.transformStyle = 'preserve-3d';

    this.mouseMoveHandler = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width / 2;
      const y = e.clientY - rect.top - rect.height / 2;
      const rotateX = (y / rect.height) * -6;
      const rotateY = (x / rect.width) * 6;
      el.style.transform = `translate3d(${x * 0.15}px, ${y * 0.15}px, 0) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`;
    };

    this.mouseLeaveHandler = () => {
      el.style.transform = '';
    };

    // Attach listeners outside Angular zone to prevent change detection cycles
    this.ngZone.runOutsideAngular(() => {
      el.addEventListener('mousemove', this.mouseMoveHandler!, { passive: true });
      el.addEventListener('mouseleave', this.mouseLeaveHandler!, { passive: true });
    });
  }

  ngOnDestroy(): void {
    const el = this.el.nativeElement;
    if (this.mouseMoveHandler) {
      el.removeEventListener('mousemove', this.mouseMoveHandler);
    }
    if (this.mouseLeaveHandler) {
      el.removeEventListener('mouseleave', this.mouseLeaveHandler);
    }
  }
}
