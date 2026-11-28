import { Component, OnInit, signal, ChangeDetectionStrategy, inject, NgZone } from '@angular/core';

@Component({
  selector: 'app-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (!hidden()) {
      <div class="loader-overlay" [class.fade-out]="fading()">
        <div class="loader-container">
          <!-- 3D Orbit Rings -->
          <div class="loader-ring ring-1"></div>
          <div class="loader-ring ring-2"></div>
          <div class="loader-ring ring-3"></div>

          <!-- Central Brand Logo -->
          <div class="loader-emblem">
            <img src="assets/White.png" alt="Infynex" class="loader-logo" />
          </div>

          <!-- Loading Progress Bar -->
          <div class="loader-progress-track">
            <div class="loader-progress-bar"></div>
          </div>

          <span class="loader-text">INITIALIZING 3D ECOSYSTEM...</span>
        </div>
      </div>
    }
  `,
  styleUrl: './loader.component.css',
})
export class LoaderComponent implements OnInit {
  private ngZone = inject(NgZone);
  readonly fading = signal(false);
  readonly hidden = signal(false);

  ngOnInit(): void {
    if (typeof window === 'undefined') {
      this.hidden.set(true);
      return;
    }

    const dismissLoader = () => {
      this.ngZone.run(() => {
        this.fading.set(true);
        setTimeout(() => {
          this.hidden.set(true);
        }, 450);
      });
    };

    // Fast-path: Dismiss as soon as critical document and fonts are ready (max 350ms)
    if ('fonts' in document) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 350))
      ]).then(() => dismissLoader());
    } else {
      setTimeout(dismissLoader, 250);
    }
  }
}
