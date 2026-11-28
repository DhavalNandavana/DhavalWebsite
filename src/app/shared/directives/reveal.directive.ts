import {
  Directive,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  inject,
  input,
  NgZone,
} from '@angular/core';
import { AnimationService } from '../../core/services/animation.service';

@Directive({
  selector: '[appReveal]',
  standalone: true,
})
export class RevealDirective implements AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLElement>);
  private animationService = inject(AnimationService);
  private ngZone = inject(NgZone);

  /** CSS selector for child elements to stagger; leave empty to animate the host. */
  readonly selector = input<string>('');
  /** Stagger delay between child elements. */
  readonly stagger = input<number>(0.1);
  /** Initial delay. */
  readonly delay = input<number>(0);
  /** Animation type: 'default' | '3d-cards' | 'slide-left' | 'slide-right' | 'scale' | '3d-rotate' */
  readonly animType = input<string>('default');

  ngAfterViewInit(): void {
    const sel = this.selector();
    const type = this.animType();
    const staggerVal = this.stagger();
    const delayVal = this.delay();

    if (sel) {
      setTimeout(() => {
        const items = this.el.nativeElement.querySelectorAll(sel);
        if (items.length > 0) {
          const els = Array.from(items) as HTMLElement[];
          this.applyAnimation(els, type, staggerVal, delayVal);
        } else {
          this.animationService.revealElement(this.el.nativeElement, delayVal);
        }
      }, 50);
    } else {
      this.animationService.revealElement(this.el.nativeElement, delayVal);
    }
  }

  private applyAnimation(
    elements: HTMLElement[],
    type: string,
    stagger: number,
    delay: number
  ): void {
    switch (type) {
      case '3d-cards':
        this.animationService.reveal3DCards(elements, stagger);
        break;
      case 'slide-left':
        this.animationService.revealSlideLeft(elements, stagger);
        break;
      case 'slide-right':
        this.animationService.revealSlideRight(elements, stagger);
        break;
      case 'scale':
        this.animationService.revealScaleUp(elements, stagger);
        break;
      case '3d-rotate':
        this.animationService.reveal3DRotation(elements, stagger);
        break;
      default:
        this.animationService.revealElements(elements, stagger, delay);
        break;
    }
  }

  ngOnDestroy(): void {
    // ScrollTrigger cleanup handled by AnimationService.cleanup()
  }
}
