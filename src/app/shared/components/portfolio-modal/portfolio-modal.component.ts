import {
  Component,
  input,
  output,
  signal,
  computed,
  effect,
  untracked,
  OnDestroy,
  HostListener,
  ChangeDetectionStrategy,
  ElementRef,
  inject,
  NgZone
} from '@angular/core';
import { PortfolioItem } from '../../../core/models/portfolio.model';

@Component({
  selector: 'app-portfolio-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [`
    .lightbox-backdrop {
      position: fixed;
      inset: 0;
      z-index: 99999;
      background: radial-gradient(circle at 50% 50%, rgba(53, 28, 172, 0.32) 0%, rgba(5, 4, 10, 0.97) 80%);
      backdrop-filter: blur(24px);
      -webkit-backdrop-filter: blur(24px);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      animation: backdropIn 0.25s cubic-bezier(0.16, 1, 0.3, 1) forwards;
      user-select: none;
      -webkit-user-select: none;
      touch-action: none;
      overflow: hidden;
    }

    @keyframes backdropIn {
      to { opacity: 1; }
    }

    .lightbox-stage {
      position: relative;
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: clamp(35px, 4vw, 75px) clamp(16px, 3.5vw, 75px);
      touch-action: none;
      cursor: grab;
      z-index: 10;
    }

    .lightbox-stage.dragging {
      cursor: grabbing;
    }

    .lightbox-img-wrap {
      position: relative;
      max-width: 90vw;
      max-height: 80vh;
      display: flex;
      align-items: center;
      justify-content: center;
      will-change: transform, opacity;
      touch-action: none;
      transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
    }

    .lightbox-img-wrap.is-dragging {
      transition: none; /* direct finger/mouse tracking */
    }

    .lightbox-img {
      max-width: 90vw;
      max-height: 78vh;
      width: auto;
      height: auto;
      object-fit: contain;
      border-radius: clamp(10px, 1.2vw, 18px);
      border: 1px solid rgba(255, 255, 255, 0.14);
      box-shadow: 0 30px 85px -15px rgba(0, 0, 0, 0.95), 0 0 50px rgba(13, 204, 250, 0.15);
      display: block;
      pointer-events: none;
      user-select: none;
      -webkit-user-drag: none;
    }

    /* Horizontal scroll slide animations */
    .slide-forward {
      animation: slideInForward 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    .slide-backward {
      animation: slideInBackward 0.32s cubic-bezier(0.16, 1, 0.3, 1) forwards;
    }

    @keyframes slideInForward {
      from {
        opacity: 0.2;
        transform: translateX(70px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }

    @keyframes slideInBackward {
      from {
        opacity: 0.2;
        transform: translateX(-70px) scale(0.96);
      }
      to {
        opacity: 1;
        transform: translateX(0) scale(1);
      }
    }

    /* Top Left: Fullscreen Toggle */
    .btn-fullscreen {
      position: absolute;
      top: clamp(16px, 2.5vw, 32px);
      left: clamp(16px, 2.5vw, 32px);
      width: clamp(40px, 3.5vw, 48px);
      height: clamp(40px, 3.5vw, 48px);
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 120;
    }
    .btn-fullscreen:hover {
      background: rgba(13, 204, 250, 0.25);
      border-color: var(--cyan);
      color: var(--cyan);
      transform: scale(1.1);
      box-shadow: 0 0 20px rgba(13, 204, 250, 0.35);
    }

    /* Top Right: Close Button */
    .btn-close {
      position: absolute;
      top: clamp(16px, 2.5vw, 32px);
      right: clamp(16px, 2.5vw, 32px);
      width: clamp(40px, 3.5vw, 48px);
      height: clamp(40px, 3.5vw, 48px);
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.15);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      backdrop-filter: blur(12px);
      -webkit-backdrop-filter: blur(12px);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 120;
    }
    .btn-close:hover {
      background: rgba(245, 87, 108, 0.25);
      border-color: #f5576c;
      color: #f5576c;
      transform: scale(1.1);
      box-shadow: 0 0 20px rgba(245, 87, 108, 0.35);
    }

    /* Side Navigation Arrows */
    .btn-nav {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
      width: clamp(44px, 4.2vw, 64px);
      height: clamp(44px, 4.2vw, 64px);
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.08);
      border: 1px solid rgba(255, 255, 255, 0.18);
      color: #fff;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      z-index: 120;
    }
    .btn-nav:hover {
      background: rgba(13, 204, 250, 0.22);
      border-color: var(--cyan);
      color: var(--cyan);
      transform: translateY(-50%) scale(1.12);
      box-shadow: 0 0 25px rgba(13, 204, 250, 0.35);
    }
    .btn-nav.prev {
      left: clamp(14px, 2.5vw, 36px);
    }
    .btn-nav.next {
      right: clamp(14px, 2.5vw, 36px);
    }

    /* Bottom Info Bar */
    .lightbox-bottom-bar {
      position: absolute;
      bottom: clamp(14px, 2.2vw, 28px);
      left: 50%;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: clamp(10px, 1.4vw, 20px);
      padding: clamp(6px, 0.8vw, 10px) clamp(14px, 1.6vw, 24px);
      border-radius: 100px;
      background: rgba(10, 8, 20, 0.82);
      border: 1px solid rgba(255, 255, 255, 0.14);
      backdrop-filter: blur(18px);
      -webkit-backdrop-filter: blur(18px);
      box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.7);
      z-index: 120;
      max-width: 90vw;
    }

    .project-name {
      font-size: clamp(12px, 0.9vw, 15px);
      font-weight: 600;
      color: #fff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      max-width: clamp(120px, 20vw, 280px);
    }

    .dots-strip {
      display: flex;
      align-items: center;
      gap: 6px;
    }

    .dot-btn {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.3);
      border: none;
      padding: 0;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .dot-btn.active {
      width: 18px;
      border-radius: 10px;
      background: var(--cyan);
      box-shadow: 0 0 12px var(--cyan);
    }

    .slide-counter {
      font-family: var(--mono);
      font-size: clamp(11.5px, 0.85vw, 14px);
      font-weight: 600;
      color: var(--cyan);
      letter-spacing: 0.05em;
      white-space: nowrap;
    }

    @media (max-width: 600px) {
      .lightbox-stage {
        padding: 60px 10px 70px;
      }
      .lightbox-img {
        max-width: 95vw;
        max-height: 72vh;
      }
      .btn-nav {
        width: 40px;
        height: 40px;
      }
      .btn-nav.prev { left: 8px; }
      .btn-nav.next { right: 8px; }
      .project-name { display: none; }
    }
  `],
  template: `
    @if (isOpen()) {
      <div
        class="lightbox-backdrop"
        (click)="onBackdropClick($event)">

        <!-- Top Left: Fullscreen Toggle -->
        <button
          type="button"
          class="btn-fullscreen"
          (click)="toggleFullscreen($event)"
          [attr.aria-label]="isFullscreen() ? 'Exit Fullscreen' : 'Enter Fullscreen'"
          title="Toggle Fullscreen">
          @if (isFullscreen()) {
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
            </svg>
          } @else {
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 3 21 3 21 9"/>
              <polyline points="9 21 3 21 3 15"/>
              <line x1="21" y1="3" x2="14" y2="10"/>
              <line x1="3" y1="21" x2="10" y2="14"/>
            </svg>
          }
        </button>

        <!-- Top Right: Close Button -->
        <button
          type="button"
          class="btn-close"
          (click)="closeModal($event)"
          aria-label="Close Lightbox"
          title="Close">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>

        <!-- Left Navigation Arrow -->
        @if (imagesList().length > 1) {
          <button
            type="button"
            class="btn-nav prev"
            (click)="prev($event)"
            aria-label="Previous Image"
            title="Previous (Left Arrow / Wheel Up / Swipe Right)">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6"/>
            </svg>
          </button>
        }

        <!-- Central Interactive Stage with Mouse / Touch Drag & Wheel Scroll -->
        <div
          class="lightbox-stage"
          [class.dragging]="isDragging()"
          (pointerdown)="onPointerDown($event)"
          (pointermove)="onPointerMove($event)"
          (pointerup)="onPointerUp($event)"
          (pointercancel)="onPointerCancel($event)">
          
          <div
            class="lightbox-img-wrap"
            [class.is-dragging]="isDragging()"
            [class.slide-forward]="!isDragging() && slideDirection() === 'forward'"
            [class.slide-backward]="!isDragging() && slideDirection() === 'backward'"
            [style.transform]="getTransformStyle()"
            (click)="$event.stopPropagation()">
            
            @if (currentImage()) {
              <img
                [src]="currentImage()"
                [alt]="displayTitle() + ' showcase image ' + (currentIndex() + 1)"
                class="lightbox-img"
                draggable="false"
                decoding="async"
              />
            }
          </div>
        </div>

        <!-- Right Navigation Arrow -->
        @if (imagesList().length > 1) {
          <button
            type="button"
            class="btn-nav next"
            (click)="next($event)"
            aria-label="Next Image"
            title="Next (Right Arrow / Wheel Down / Swipe Left)">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="9 18 15 12 9 6"/>
            </svg>
          </button>
        }

        <!-- Bottom Status Bar -->
        <div class="lightbox-bottom-bar" (click)="$event.stopPropagation()">
          @if (displayTitle()) {
            <span class="project-name">{{ displayTitle() }}</span>
          }

          @if (imagesList().length > 1 && imagesList().length <= 14) {
            <div class="dots-strip">
              @for (img of imagesList(); track $index; let idx = $index) {
                <button
                  type="button"
                  class="dot-btn"
                  [class.active]="idx === currentIndex()"
                  (click)="goTo(idx, $event)"
                  [attr.aria-label]="'Go to slide ' + (idx + 1)">
                </button>
              }
            </div>
          }

          @if (imagesList().length > 1) {
            <span class="slide-counter">
              {{ pad(currentIndex() + 1) }} / {{ pad(imagesList().length) }}
            </span>
          }
        </div>

      </div>
    }
  `
})
export class PortfolioModalComponent implements OnDestroy {
  private ngZone = inject(NgZone);
  readonly item = input<PortfolioItem | null>(null);
  readonly images = input<string[] | null>(null);
  readonly title = input<string>('');
  readonly initialIndex = input<number>(0);
  readonly close = output<void>();

  readonly currentIndex = signal<number>(0);
  readonly isFullscreen = signal<boolean>(false);
  readonly slideDirection = signal<'forward' | 'backward'>('forward');

  // Interactive drag & swipe state
  readonly isDragging = signal<boolean>(false);
  readonly dragOffset = signal<number>(0);

  private autoplayTimer: any = null;
  private pointerStartX = 0;
  private pointerStartY = 0;
  private hasMoved = false;
  private lastWheelTime = 0;

  readonly isOpen = computed(() => {
    return !!this.item() || (!!this.images() && this.images()!.length > 0);
  });

  readonly imagesList = computed<string[]>(() => {
    if (this.images() && this.images()!.length > 0) {
      return this.images()!;
    }
    const itm = this.item();
    if (itm) {
      if (itm.images && itm.images.length > 0) return itm.images;
      if (itm.image) return [itm.image];
    }
    return [];
  });

  readonly displayTitle = computed<string>(() => {
    return this.item()?.title || this.title() || '';
  });

  readonly currentImage = computed<string>(() => {
    const list = this.imagesList();
    const idx = this.currentIndex();
    return list[idx] || '';
  });

  private prevOpen = false;

  constructor() {
    effect(() => {
      const open = this.isOpen();
      if (open && !this.prevOpen) {
        this.prevOpen = true;
        untracked(() => {
          const initIdx = this.initialIndex();
          this.currentIndex.set(initIdx >= 0 ? initIdx : 0);
          this.slideDirection.set('forward');
          this.dragOffset.set(0);
          this.isDragging.set(false);
          if (typeof document !== 'undefined') {
            document.body.style.overflow = 'hidden';
          }
          this.startAutoplay();
          this.preloadAdjacent();
        });
      } else if (!open && this.prevOpen) {
        this.prevOpen = false;
        untracked(() => {
          if (typeof document !== 'undefined') {
            document.body.style.overflow = '';
          }
          this.stopAutoplay();
        });
      }
    });

    effect(() => {
      // Whenever currentIndex changes, preload adjacent images
      this.currentIndex();
      untracked(() => {
        this.preloadAdjacent();
      });
    });
  }

  ngOnDestroy(): void {
    this.stopAutoplay();
    if (typeof document !== 'undefined') {
      document.body.style.overflow = '';
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  }

  pad(n: number): string {
    return n < 10 ? '0' + n : '' + n;
  }

  getTransformStyle(): string {
    const offset = this.dragOffset();
    if (this.isDragging() && offset !== 0) {
      const scale = Math.max(0.92, 1 - Math.abs(offset) * 0.0004);
      return `translateX(${offset}px) scale(${scale})`;
    }
    return 'translateX(0) scale(1)';
  }

  next(event?: Event): void {
    if (event) event.stopPropagation();
    this.slideNext('forward');
  }

  prev(event?: Event): void {
    if (event) event.stopPropagation();
    this.slidePrev('backward');
  }

  private slideNext(dir: 'forward' | 'backward' = 'forward'): void {
    const list = this.imagesList();
    if (list.length <= 1) return;
    this.slideDirection.set(dir);
    this.currentIndex.update(i => (i + 1) % list.length);
    this.resetAutoplay();
  }

  private slidePrev(dir: 'forward' | 'backward' = 'backward'): void {
    const list = this.imagesList();
    if (list.length <= 1) return;
    this.slideDirection.set(dir);
    this.currentIndex.update(i => (i - 1 + list.length) % list.length);
    this.resetAutoplay();
  }

  goTo(idx: number, event?: Event): void {
    if (event) event.stopPropagation();
    const cur = this.currentIndex();
    if (idx === cur) return;
    this.slideDirection.set(idx > cur ? 'forward' : 'backward');
    this.currentIndex.set(idx);
    this.resetAutoplay();
  }

  /* Mouse Wheel / Trackpad Scroll Navigation */
  @HostListener('wheel', ['$event'])
  onWheel(event: WheelEvent): void {
    if (!this.isOpen()) return;
    
    // Check if there are multiple images
    if (this.imagesList().length <= 1) return;

    // Prevent default background scroll
    event.preventDefault();
    event.stopPropagation();

    const now = Date.now();
    // 280ms debounce so each deliberate wheel notch moves exactly one slide
    if (now - this.lastWheelTime < 280) return;

    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) > 12) {
      this.lastWheelTime = now;
      if (delta > 0) {
        this.slideNext('forward');
      } else {
        this.slidePrev('backward');
      }
    }
  }

  /* Pointer / Touch / Mouse Drag Swiping */
  onPointerDown(e: PointerEvent): void {
    if (this.imagesList().length <= 1) return;
    if ((e.target as HTMLElement).closest('button')) return;
    this.pointerStartX = e.clientX;
    this.pointerStartY = e.clientY;
    this.hasMoved = false;
    this.isDragging.set(true);
    this.dragOffset.set(0);
    this.stopAutoplay();

    // Capture pointer if available
    try {
      (e.target as HTMLElement)?.setPointerCapture?.(e.pointerId);
    } catch {}
  }

  onPointerMove(e: PointerEvent): void {
    if (!this.isDragging()) return;
    const deltaX = e.clientX - this.pointerStartX;
    const deltaY = e.clientY - this.pointerStartY;

    if (Math.abs(deltaX) > 6 || Math.abs(deltaY) > 6) {
      this.hasMoved = true;
    }

    // Set horizontal drag offset with slight resistance
    this.dragOffset.set(deltaX * 0.85);
  }

  onPointerUp(e: PointerEvent): void {
    if (!this.isDragging()) return;
    const offset = this.dragOffset();
    this.isDragging.set(false);
    this.dragOffset.set(0);

    const SWIPE_THRESHOLD = 38;
    if (offset < -SWIPE_THRESHOLD) {
      // Swiped left -> advance forward
      this.slideNext('forward');
    } else if (offset > SWIPE_THRESHOLD) {
      // Swiped right -> advance backward
      this.slidePrev('backward');
    } else {
      // Click without drag -> backdrop or stage close check handled separately
      if (!this.hasMoved) {
        if ((e.target as HTMLElement).classList.contains('lightbox-stage')) {
          this.closeModal(e);
        }
      }
      this.resetAutoplay();
    }
  }

  onPointerCancel(e: PointerEvent): void {
    this.isDragging.set(false);
    this.dragOffset.set(0);
    this.resetAutoplay();
  }

  toggleFullscreen(event?: Event): void {
    if (event) event.stopPropagation();
    if (typeof document === 'undefined') return;

    if (!document.fullscreenElement) {
      const el = document.documentElement;
      if (el.requestFullscreen) {
        el.requestFullscreen().then(() => this.isFullscreen.set(true)).catch(() => {});
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().then(() => this.isFullscreen.set(false)).catch(() => {});
      }
    }
  }

  closeModal(event?: Event): void {
    if (event) event.stopPropagation();
    this.close.emit();
  }

  onBackdropClick(event: Event): void {
    if ((event.target as HTMLElement).classList.contains('lightbox-backdrop')) {
      this.closeModal(event);
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboard(event: KeyboardEvent): void {
    if (!this.isOpen()) return;
    if (event.key === 'Escape') {
      this.closeModal();
    } else if (event.key === 'ArrowRight' || event.key === ' ') {
      event.preventDefault();
      this.slideNext('forward');
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.slidePrev('backward');
    } else if (event.key === 'f' || event.key === 'F') {
      this.toggleFullscreen();
    }
  }

  @HostListener('document:fullscreenchange')
  onFullscreenChange(): void {
    if (typeof document !== 'undefined') {
      this.isFullscreen.set(!!document.fullscreenElement);
    }
  }

  private startAutoplay(): void {
    this.stopAutoplay();
    if (this.imagesList().length <= 1) return;

    this.ngZone.runOutsideAngular(() => {
      this.autoplayTimer = setInterval(() => {
        if (!this.isDragging() && typeof document !== 'undefined' && !document.hidden) {
          const list = this.imagesList();
          if (list.length > 1) {
            this.ngZone.run(() => {
              this.slideDirection.set('forward');
              this.currentIndex.update(i => (i + 1) % list.length);
            });
          }
        }
      }, 3200);
    });
  }

  private stopAutoplay(): void {
    if (this.autoplayTimer) {
      clearInterval(this.autoplayTimer);
      this.autoplayTimer = null;
    }
  }

  private resetAutoplay(): void {
    this.stopAutoplay();
    this.startAutoplay();
  }

  private preloadAdjacent(): void {
    if (typeof Image === 'undefined') return;
    const list = this.imagesList();
    if (list.length <= 1) return;
    const cur = this.currentIndex();
    const nextIdx = (cur + 1) % list.length;
    const prevIdx = (cur - 1 + list.length) % list.length;

    [list[nextIdx], list[prevIdx]].forEach(src => {
      if (src) {
        const img = new Image();
        img.src = src;
      }
    });
  }
}
