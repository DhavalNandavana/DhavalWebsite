import { Directive, ElementRef, AfterViewInit, OnDestroy, inject, input } from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';

@Directive({
  selector: '[appReveal]',
  standalone: true
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private animationService = inject(AnimationService);

  readonly selector = input<string>('');
  readonly stagger = input<number>(0.1);
  readonly delay = input<number>(0);

  ngAfterViewInit(): void {
    const sel = this.selector();
    if (sel) {
      setTimeout(() => {
        const items = this.el.nativeElement.querySelectorAll(sel);
        if (items.length > 0) {
          this.animationService.revealElements(Array.from(items) as HTMLElement[], this.stagger(), this.delay());
        } else {
          this.animationService.revealElement(this.el.nativeElement, this.delay());
        }
      }, 50);
    } else {
      this.animationService.revealElement(this.el.nativeElement, this.delay());
    }
  }

  ngOnDestroy(): void {
    // ScrollTrigger cleanup handled by AnimationService.cleanup()
  }
}
