import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Pilot's sign: three sparkles. Marks anything the AI made or is doing
 * (the Ask Pilot button, a forecast label, the thinking state), so people
 * can always tell AI output from a person's.
 *
 * Decorative by default; the label next to it carries the meaning.
 * `thinking` makes the big sparkle pulse and the small ones twinkle.
 */
@Component({
  selector: 'mc-spark',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" viewBox="0 0 24 24" aria-hidden="true"
         [class.think]="thinking()" [class.on-dark]="onDark()">
      <path class="big" d="M10 6 Q11 13 18 14 Q11 15 10 22 Q9 15 2 14 Q9 13 10 6Z" />
      <path class="med" d="M19 1 Q19.5 4.5 23 5 Q19.5 5.5 19 9 Q18.5 5.5 15 5 Q18.5 4.5 19 1Z" />
      <path class="sml" d="M20 15 Q20.3 16.7 22 17 Q20.3 17.3 20 19 Q19.7 17.3 18 17 Q19.7 16.7 20 15Z" />
    </svg>
  `,
  styles: [`
    :host { display: inline-flex; flex: none; }
    path { fill: var(--spark-ink); }
    .on-dark path { fill: var(--spark); }
    .think path { transform-box: fill-box; transform-origin: center; }
    .think .big { animation: mc-breathe 1.2s ease-in-out infinite; }
    .think .med { animation: mc-twinkle 1.2s .3s ease-in-out infinite; }
    .think .sml { animation: mc-twinkle 1.2s .7s ease-in-out infinite; }
    @keyframes mc-breathe { 0%, 100% { transform: scale(.8) rotate(0); } 50% { transform: scale(1.08) rotate(45deg); } }
    @keyframes mc-twinkle { 0%, 100% { opacity: .2; transform: scale(.4); } 50% { opacity: 1; transform: scale(1); } }
    @media (prefers-reduced-motion: reduce) { .think path { animation: none; } }
  `],
})
export class McSparkComponent {
  readonly size = input<number>(16);
  readonly thinking = input<boolean>(false);
  readonly onDark = input<boolean>(false);
}
