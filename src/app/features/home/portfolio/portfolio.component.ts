import {
  Component,
  signal,
  computed,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { RevealDirective } from '../../../shared/directives/reveal.directive';
import { MagneticDirective } from '../../../shared/directives/magnetic.directive';
import { IconComponent } from '../../../shared/components/icon/icon.component';
import { PortfolioModalComponent } from '../../../shared/components/portfolio-modal/portfolio-modal.component';
import { PORTFOLIO_DATA } from '../../../core/constants/portfolio.data';
import { PortfolioItem } from '../../../core/models/portfolio.model';
import { ScrollService } from '../../../core/services/scroll.service';

@Component({
  selector: 'app-portfolio',
  standalone: true,
  imports: [
    RevealDirective,
    MagneticDirective,
    IconComponent,
    PortfolioModalComponent,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css',
})
export class PortfolioComponent {
  private scrollService = inject(ScrollService);

  readonly allItems = PORTFOLIO_DATA;
  readonly activeFilter = signal<string>('all');
  readonly selectedItem = signal<PortfolioItem | null>(null);

  readonly categories = [
    'all',
    'Branding',
    'Packaging',
    'Social Media',
    'Logo Design',
    'Marketing',
  ];

  readonly filteredItems = computed<PortfolioItem[]>(() => {
    const filter = this.activeFilter();
    if (filter === 'all') return this.allItems;
    return this.allItems.filter((item) => item.category === filter);
  });

  setFilter(category: string): void {
    this.activeFilter.set(category);
  }

  openModal(item: PortfolioItem): void {
    this.selectedItem.set(item);
  }

  closeModal(): void {
    this.selectedItem.set(null);
  }

  getCardImage(item: PortfolioItem): string | null {
    if (item.images && item.images.length > 0) return item.images[0];
    if (item.image) return item.image;
    return null;
  }

  getImageCount(item: PortfolioItem): number {
    if (item.images && item.images.length > 0) return item.images.length;
    return item.image ? 1 : 0;
  }

  padIndex(index: number): string {
    return String(index + 1).padStart(2, '0');
  }

  scrollToContact(event: Event): void {
    event.preventDefault();
    this.scrollService.scrollTo('contact');
  }
}
