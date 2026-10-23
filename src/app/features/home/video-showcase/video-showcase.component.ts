import { Component, ChangeDetectionStrategy, ElementRef, viewChild, signal, AfterViewInit, OnDestroy, inject } from '@angular/core';
import { RevealDirective } from '../../../shared/directives/reveal.directive';
import { MagneticDirective } from '../../../shared/directives/magnetic.directive';
import { ScrollService } from '../../../core/services/scroll.service';

@Component({
  selector: 'app-video-showcase',
  standalone: true,
  imports: [RevealDirective, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './video-showcase.component.html',
  styleUrl: './video-showcase.component.css'
})
export class VideoShowcaseComponent implements AfterViewInit, OnDestroy {
  private scrollService = inject(ScrollService);
  private videoEl = viewChild<ElementRef<HTMLVideoElement>>('videoRef');
  private sectionEl = viewChild<ElementRef<HTMLElement>>('sectionRef');

  readonly videoSrc = signal<string | null>(null);
  private observer?: IntersectionObserver;

  ngAfterViewInit(): void {
    const el = this.sectionEl()?.nativeElement;
    if (!el || typeof IntersectionObserver === 'undefined') {
      this.videoSrc.set('/assets/Video%20Shows%20Skills.mp4');
      return;
    }

    this.observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        if (!this.videoSrc()) {
          this.videoSrc.set('/assets/Video%20Shows%20Skills.mp4');
        } else {
          this.videoEl()?.nativeElement.play().catch(() => {});
        }
      } else {
        this.videoEl()?.nativeElement.pause();
      }
    }, { rootMargin: '200px 0px 200px 0px' });

    this.observer.observe(el);
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }

  scrollTo(id: string, event: Event): void {
    event.preventDefault();
    this.scrollService.scrollTo(id);
  }
}
