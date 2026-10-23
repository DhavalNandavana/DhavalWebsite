import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ScrollService {
  readonly isScrolled = signal(false);

  private bound = false;
  private readonly scrollHandler = () => this.onScroll();

  init(): void {
    if (this.bound) return;
    this.bound = true;
    window.addEventListener('scroll', this.scrollHandler, { passive: true });
    this.onScroll();
  }

  private onScroll(): void {
    this.isScrolled.set(window.scrollY > 60);
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      const header = document.getElementById('site-header') || document.querySelector('header');
      const headerOffset = header?.offsetHeight ?? 72;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      window.scrollTo({
        top: Math.max(0, offsetPosition),
        behavior: 'smooth'
      });
    }
  }

  destroy(): void {
    if (this.bound) {
      window.removeEventListener('scroll', this.scrollHandler);
      this.bound = false;
    }
  }
}
