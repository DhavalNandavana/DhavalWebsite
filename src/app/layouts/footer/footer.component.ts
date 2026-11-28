import { Component, signal, ChangeDetectionStrategy, inject } from '@angular/core';
import { ScrollService } from '../../core/services/scroll.service';
import { IconComponent } from '../../shared/components/icon/icon.component';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css',
})
export class FooterComponent {
  private scrollService = inject(ScrollService);

  readonly currentYear = new Date().getFullYear();
  readonly activeModal = signal<'privacy' | 'terms' | null>(null);

  navigateTo(id: string, event: Event): void {
    event.preventDefault();
    this.scrollService.scrollTo(id);
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  openModal(type: 'privacy' | 'terms'): void {
    this.activeModal.set(type);
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.activeModal.set(null);
    document.body.style.overflow = '';
  }

  onBackdropClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-bg')) {
      this.closeModal();
    }
  }
}
