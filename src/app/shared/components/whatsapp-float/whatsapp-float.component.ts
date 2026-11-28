import { Component, ChangeDetectionStrategy } from '@angular/core';
import { IconComponent } from '../icon/icon.component';
import { MagneticDirective } from '../../directives/magnetic.directive';

@Component({
  selector: 'app-whatsapp-float',
  standalone: true,
  imports: [IconComponent, MagneticDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      href="https://wa.me/918320233869"
      target="_blank"
      rel="noopener"
      class="whatsapp-float"
      appMagnetic
      aria-label="Chat with Infynex on WhatsApp"
    >
      <span class="wa-tip">Chat with us!</span>
      <span class="wa-ping-ring" aria-hidden="true"></span>
      <app-icon name="whatsapp" style="color: white; width: 26px; height: 26px; position: relative; z-index: 2;" />
    </a>
  `,
  styles: [`
    .wa-ping-ring {
      position: absolute;
      inset: -4px;
      border-radius: 50%;
      border: 2px solid rgba(37, 211, 102, 0.6);
      animation: waPing 2.4s cubic-bezier(0, 0, 0.2, 1) infinite;
      pointer-events: none;
    }
    @keyframes waPing {
      0% { transform: scale(0.95); opacity: 0.8; }
      70%, 100% { transform: scale(1.4); opacity: 0; }
    }
  `]
})
export class WhatsAppFloatComponent {}
