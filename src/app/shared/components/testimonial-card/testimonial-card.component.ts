import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';
import { Testimonial } from '../../../core/models/testimonial.model';

@Component({
  selector: 'app-testimonial-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="custom-testi-card" [class.is-center]="isCenter()">
      <!-- White Top Area with Centered Profile Avatar -->
      <div class="card-avatar-wrapper">
        <div class="avatar-ring" [attr.aria-label]="testimonial().name + ' avatar'">
          <svg viewBox="0 0 100 100" class="avatar-svg" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <!-- Avatar background -->
            <circle cx="50" cy="50" r="50" fill="#cbd5e1"/>
            <!-- Silhouette Head -->
            <circle cx="50" cy="38" r="18" fill="#1e293b"/>
            <!-- Silhouette Torso -->
            <path d="M20 84 C20 64 33 58 50 58 C67 58 80 64 80 84 Z" fill="#1e293b"/>
          </svg>
        </div>
      </div>

      <!-- Green Card Body with Scoop and Bottom Notch -->
      <div class="card-green-body">
        <!-- Top-left Quote Mark -->
        <div class="quote-mark quote-top" aria-hidden="true">&ldquo;</div>

        <!-- Testimonial Quote Text -->
        <p class="quote-text">{{ testimonial().quote }}</p>

        <!-- Bottom-right Quote Mark -->
        <div class="quote-mark quote-bottom" aria-hidden="true">&rdquo;</div>

        <!-- Author Name & Role -->
        <div class="author-info">
          <h3 class="author-name">{{ testimonial().name }}</h3>
          <span class="author-role">{{ testimonial().role }}</span>
        </div>

        <!-- Bottom Tab Notch -->
        <div class="bottom-notch" aria-hidden="true"></div>
      </div>
    </div>
  `,
  styleUrl: './testimonial-card.component.css'
})
export class TestimonialCardComponent {
  readonly testimonial = input.required<Testimonial>();
  readonly isCenter = input<boolean>(false);

  readonly initials = computed(() => {
    const name = this.testimonial().name;
    const parts = name.split(' ');
    return parts.length >= 2
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : name.substring(0, 2).toUpperCase();
  });
}
