import { Component, ChangeDetectionStrategy, signal, OnInit, OnDestroy, inject, NgZone } from '@angular/core';
import { RevealDirective } from '../../../shared/directives/reveal.directive';
import { MagneticDirective } from '../../../shared/directives/magnetic.directive';
import { FEATURED_WORK_DATA } from '../../../core/constants/featured-work.data';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { ScrollService } from '../../../core/services/scroll.service';
import { PortfolioModalComponent } from '../../../shared/components/portfolio-modal/portfolio-modal.component';

@Component({
  selector: 'app-featured-work',
  standalone: true,
  imports: [RevealDirective, MagneticDirective, IconComponent, PortfolioModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './featured-work.component.html',
  styleUrl: './featured-work.component.css'
})
export class FeaturedWorkComponent implements OnInit, OnDestroy {
  private scrollService = inject(ScrollService);
  private ngZone = inject(NgZone);
  readonly features = FEATURED_WORK_DATA;
  
  // Independent slider state per project
  activeSliderIndices = signal<number[]>(this.features.map(() => 0));
  hoveredIndex = signal<number | null>(null);
  private sliderInterval: any;
  private isVisible = true;
  private observer?: IntersectionObserver;
  private touchStartX = 0;
  private touchStartY = 0;

  // Modal State
  isModalOpen = signal(false);
  modalImages = signal<string[]>([]);
  modalTitle = signal<string>('');
  modalIndex = signal(0);

  ngOnInit() {
    this.startSlider();
    this.initVisibilityObserver();
  }

  ngOnDestroy() {
    this.stopSlider();
    this.observer?.disconnect();
  }

  private initVisibilityObserver(): void {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') return;
    const el = document.querySelector('.feature-strip');
    if (!el) return;

    this.observer = new IntersectionObserver(([entry]) => {
      this.isVisible = entry.isIntersecting;
    }, { threshold: 0.1 });

    this.observer.observe(el);
  }

  startSlider() {
    this.ngZone.runOutsideAngular(() => {
      this.sliderInterval = setInterval(() => {
        if (!this.isModalOpen() && this.isVisible && typeof document !== 'undefined' && !document.hidden) {
          this.ngZone.run(() => this.nextSlide());
        }
      }, 4000);
    });
  }

  stopSlider() {
    if (this.sliderInterval) {
      clearInterval(this.sliderInterval);
    }
  }

  nextSlide() {
    this.activeSliderIndices.update(indices =>
      indices.map((currentIndex, idx) => {
        if (this.hoveredIndex() === idx) return currentIndex;
        const count = this.features[idx].images?.length || 0;
        return count > 0 ? (currentIndex + 1) % count : 0;
      })
    );
  }

  getActiveIndex(fIndex: number): number {
    return this.activeSliderIndices()[fIndex] || 0;
  }

  setActiveSlide(fIndex: number, sIndex: number, event?: Event) {
    if (event) event.stopPropagation();
    this.activeSliderIndices.update(indices => {
      const copy = [...indices];
      copy[fIndex] = sIndex;
      return copy;
    });
  }

  onTouchStart(e: TouchEvent) {
    if (e.touches.length > 0) {
      this.touchStartX = e.touches[0].clientX;
      this.touchStartY = e.touches[0].clientY;
    }
  }

  onTouchEnd(fIndex: number, e: TouchEvent) {
    if (e.changedTouches.length > 0) {
      const deltaX = e.changedTouches[0].clientX - this.touchStartX;
      const deltaY = e.changedTouches[0].clientY - this.touchStartY;
      if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 40) {
        const count = this.features[fIndex].images?.length || 0;
        if (count > 0) {
          const current = this.getActiveIndex(fIndex);
          if (deltaX < 0) {
            this.setActiveSlide(fIndex, (current + 1) % count);
          } else {
            this.setActiveSlide(fIndex, (current - 1 + count) % count);
          }
        }
      }
    }
  }

  onGalleryHover(fIndex: number, state: boolean) {
    this.hoveredIndex.set(state ? fIndex : null);
  }

  scrollTo(id: string, event: Event) {
    event.preventDefault();
    this.scrollService.scrollTo(id);
  }

  openModal(feature: any, index: number) {
    if (!feature?.images || feature.images.length === 0) return;
    this.modalImages.set(feature.images);
    this.modalTitle.set(feature.title || '');
    this.modalIndex.set(index);
    this.isModalOpen.set(true);
  }

  closeModal() {
    this.isModalOpen.set(false);
    this.modalImages.set([]);
  }
}
