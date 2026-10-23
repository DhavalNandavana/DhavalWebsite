import { Directive, ElementRef, HostListener, inject, OnInit } from '@angular/core';

@Directive({
  selector: '[appMagnetic]',
  standalone: true
})
export class MagneticDirective implements OnInit {
  private el = inject(ElementRef<HTMLElement>);

  ngOnInit(): void {
    this.el.nativeElement.style.transition = 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)';
  }

  @HostListener('mousemove', ['$event'])
  onMouseMove(e: MouseEvent): void {
    const el = this.el.nativeElement;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    el.style.transform = `translate3d(${x * 0.18}px, ${y * 0.18}px, 0)`;
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    const el = this.el.nativeElement;
    el.style.transform = '';
  }
}
