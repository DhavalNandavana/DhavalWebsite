import { Component, ChangeDetectionStrategy, AfterViewInit, ElementRef, viewChild, inject } from '@angular/core';
import { RevealDirective } from '../../../shared/directives/reveal.directive';
import { CounterComponent } from '../../../shared/components/counter/counter.component';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { AnimationService } from '../../../core/services/animation.service';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [RevealDirective, CounterComponent, IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './about.component.html',
  styleUrl: './about.component.css',
})
export class AboutComponent implements AfterViewInit {
  private animationService = inject(AnimationService);
  private aboutVisual = viewChild<ElementRef>('aboutVisual');

  ngAfterViewInit(): void {
    const visualEl = this.aboutVisual()?.nativeElement;
    if (visualEl) {
      this.animationService.createParallax(visualEl, -12);
    }
  }
}
