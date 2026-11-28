import {
  Component,
  input,
  ChangeDetectionStrategy,
  ElementRef,
  viewChild,
  AfterViewInit,
  OnDestroy,
  inject,
  NgZone
} from '@angular/core';
import { Service } from '../../../core/models/service.model';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-service-card',
  standalone: true,
  imports: [IconComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './service-card.component.css',
  template: `
    <div class="s-card glass" #cardRef>
      <!-- Specular 3D Light Sweep Reflection -->
      <div class="specular-sweep" aria-hidden="true"></div>

      <span class="s-num">{{ padIndex() }}</span>

      <div class="s-icon">
        <app-icon [name]="service().icon" />
      </div>

      <h3>{{ service().title }}</h3>
      <p>{{ service().description }}</p>

      <div class="s-card-footer"></div>
    </div>
  `,
})
export class ServiceCardComponent implements AfterViewInit, OnDestroy {
  readonly service = input.required<Service>();
  readonly index = input.required<number>();
  private cardRef = viewChild<ElementRef<HTMLElement>>('cardRef');
  private ngZone = inject(NgZone);

  private moveHandler?: (e: MouseEvent) => void;
  private leaveHandler?: () => void;

  padIndex(): string {
    return String(this.index() + 1).padStart(2, '0');
  }

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    const card = this.cardRef()?.nativeElement;
    if (!card) return;

    this.moveHandler = (e: MouseEvent) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -10;
      const rotateY = ((x - centerX) / centerX) * 10;

      const px = (x / rect.width) * 100;
      const py = (y / rect.height) * 100;

      card.style.setProperty('--mx', `${px.toFixed(1)}%`);
      card.style.setProperty('--my', `${py.toFixed(1)}%`);
      card.style.transform = `perspective(1000px) translateY(-10px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`;
    };

    this.leaveHandler = () => {
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
      card.style.transform = 'perspective(1000px) translateY(0) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    };

    // Run mouse tracking outside Angular zone for high-performance 60fps tilt without CD cycles
    this.ngZone.runOutsideAngular(() => {
      card.addEventListener('mousemove', this.moveHandler!, { passive: true });
      card.addEventListener('mouseleave', this.leaveHandler!, { passive: true });
    });
  }

  ngOnDestroy(): void {
    const card = this.cardRef()?.nativeElement;
    if (card) {
      if (this.moveHandler) card.removeEventListener('mousemove', this.moveHandler);
      if (this.leaveHandler) card.removeEventListener('mouseleave', this.leaveHandler);
    }
  }
}
