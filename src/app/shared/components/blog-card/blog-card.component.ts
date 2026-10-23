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
          <img [src]="blog().image" [alt]="blog().title" class="blog-thumb-img" loading="lazy" />
        }
        <span class="blog-badge">{{ blog().badge }}</span>
      </div>
      <div class="blog-body">
        <h3>{{ blog().title }}</h3>
        @if (blog().excerpt) {
          <p class="blog-excerpt">{{ blog().excerpt }}</p>
        }
        <button type="button" class="blog-read" (click)="readMore.emit()" aria-label="Read full article">
          <span>Read Full Article</span>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </button>
      </div>
    </article>
  `
})
export class BlogCardComponent {
  readonly blog = input.required<Blog>();
  readonly readMore = output<void>();
}
