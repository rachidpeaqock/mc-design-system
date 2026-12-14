import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * The Driftpilot mark: an outline diamond (the planned date), the slip bar,
 * and a cluster of three sparkles (Pilot's forecast).
 *
 * `tone` picks colours for the surface it sits on: `dark` for the menu and
 * splash, `light` for white. Below 20px the bar and the small sparkles are
 * dropped so the mark stays crisp. `animate` plays the splash sequence once
 * (planned, slip, sparkle), and is skipped for reduced motion.
 */
@Component({
  selector: 'mc-logo',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 64 64"
         [class.an]="animate()" [class]="'tone-' + tone()"
         role="img" [attr.aria-label]="label()">
      @if (mini()) {
        <polygon class="plan" points="16,20 28,32 16,44 4,32" stroke-width="8" stroke-linejoin="round" />
        <path class="spark" d="M46 12 Q49 29 64 32 Q49 35 46 52 Q43 35 28 32 Q43 29 46 12Z" />
      } @else {
        <rect class="bar" x="16" y="29" width="30" height="6" />
        <polygon class="plan" points="16,21 27,32 16,43 5,32" stroke-width="5" stroke-linejoin="round" />
        <path class="spark" d="M45 18 Q47 30 59 32 Q47 34 45 46 Q43 34 31 32 Q43 30 45 18Z" />
        <path class="spark mini" d="M56.5 4 Q57.4 10.1 63.5 11 Q57.4 11.9 56.5 18 Q55.6 11.9 49.5 11 Q55.6 10.1 56.5 4Z" />
        <path class="spark mini2" d="M58 44 Q58.6 48.4 63 49 Q58.6 49.6 58 54 Q57.4 49.6 53 49 Q57.4 48.4 58 44Z" />
      }
    </svg>
  `,
  styles: [`
    :host { display: inline-flex; flex: none; }
    .tone-dark .bar { fill: var(--bar); }
    .tone-dark .plan { fill: var(--nav); stroke: var(--nav-ink); }
    .tone-dark .spark { fill: var(--spark); }
    .tone-light .bar { fill: var(--primary); }
    .tone-light .plan { fill: var(--surface); stroke: var(--primary); }
    .tone-light .spark { fill: var(--spark-ink); }

    .an * { transform-box: fill-box; }
    .an .plan { animation: mc-pop .35s ease-out both; }
    .an .bar { transform-origin: left center; animation: mc-grow .6s .3s cubic-bezier(.3,.7,.2,1) both; }
    .an .spark { transform-origin: center; animation: mc-spark .55s .85s cubic-bezier(.2,1.6,.4,1) both; }
    .an .mini { animation: mc-twinkle 1.8s 1.2s ease-in-out infinite both; }
    .an .mini2 { animation: mc-twinkle 1.8s 1.7s ease-in-out infinite both; }
    @keyframes mc-pop { from { opacity: 0; transform: scale(.6); } to { opacity: 1; transform: scale(1); } }
    @keyframes mc-grow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
    @keyframes mc-spark { from { opacity: 0; transform: scale(0) rotate(-90deg); } to { opacity: 1; transform: scale(1) rotate(0); } }
    @keyframes mc-twinkle { 0%, 100% { opacity: 0; transform: scale(.3); } 50% { opacity: 1; transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) {
      .an * { animation: none !important; opacity: 1 !important; transform: none !important; }
    }
  `],
})
export class McLogoComponent {
  readonly size = input<number>(28);
  readonly tone = input<'dark' | 'light'>('light');
  readonly animate = input<boolean>(false);
  readonly label = input<string>('Driftpilot');

  protected readonly mini = computed(() => this.size() < 20);
}
