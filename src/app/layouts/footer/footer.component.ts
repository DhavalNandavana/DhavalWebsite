import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { ScrollService } from '../../core/services/scroll.service';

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
  currentYear = new Date().getFullYear();
  activeModal = signal<'privacy' | 'terms' | null>(null);

  openModal(type: 'privacy' | 'terms') {
    this.activeModal.set(type);
  }

  closeModal() {
    this.activeModal.set(null);
  }

  onBackdropClick(event: Event) {
    if ((event.target as HTMLElement).classList.contains('modal-bg')) {
      this.closeModal();
    }
  }

  scrollToTop() {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  navigateTo(id: string, event: Event) {
    event.preventDefault();
    this.scrollService.scrollTo(id);
  }
}
