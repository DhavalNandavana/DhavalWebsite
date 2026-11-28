import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';
import { Blog } from '../../../core/models/blog.model';

@Component({
  selector: 'app-blog-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './blog-card.component.css',
  template: `
    <article class="blog-card glass">
      <div class="blog-thumb" [style.background]="blog().image ? 'var(--ink-2)' : blog().gradient">
        @if (blog().image) {
          <img [src]="blog().image" [alt]="blog().title" class="blog-thumb-img" loading="lazy" decoding="async" />
        }
        <div class="thumb-glass-overlay" aria-hidden="true"></div>
        <span class="blog-badge">{{ blog().badge }}</span>
      </div>
      <div class="blog-body">
        <h3>{{ blog().title }}</h3>
        @if (blog().excerpt) {
          <p class="blog-excerpt">{{ blog().excerpt }}</p>
        }
        <button type="button" class="blog-read" (click)="readMore.emit()" aria-label="Read full article">
          <span>Read Full Article</span>
          <svg class="blog-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>
      </div>
    </article>
  `,
})
export class BlogCardComponent {
  readonly blog = input.required<Blog>();
  readonly readMore = output<void>();
}
