import { Directive, ElementRef, NgZone, OnDestroy, OnInit } from '@angular/core';

@Directive({
  selector: '[appAutoScroll]',
  standalone: true
})
export class AutoScrollDirective implements OnInit, OnDestroy {
  private animationFrameId: number | null = null;
  private isHovered = false;

  private onEnter = () => (this.isHovered = true);
  private onLeave = () => (this.isHovered = false);

  constructor(private el: ElementRef<HTMLElement>, private ngZone: NgZone) {}

  ngOnInit(): void {
    const el = this.el.nativeElement;
    el.addEventListener('mouseenter', this.onEnter, { passive: true });
    el.addEventListener('mouseleave', this.onLeave, { passive: true });
    el.addEventListener('touchstart', this.onEnter, { passive: true });
    el.addEventListener('touchend', this.onLeave, { passive: true });

    this.ngZone.runOutsideAngular(() => {
      this.scroll();
    });
  }

  ngOnDestroy(): void {
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
    }
    const el = this.el.nativeElement;
    el.removeEventListener('mouseenter', this.onEnter);
    el.removeEventListener('mouseleave', this.onLeave);
    el.removeEventListener('touchstart', this.onEnter);
    el.removeEventListener('touchend', this.onLeave);
  }

  private scroll = () => {
    if (!this.isHovered) {
      const element = this.el.nativeElement;
      element.scrollLeft += 1;
      
      if (element.scrollLeft + element.clientWidth >= element.scrollWidth - 1) {
        element.scrollLeft = 0;
      }
    }
    this.animationFrameId = requestAnimationFrame(this.scroll);
  };
}
