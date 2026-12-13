import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { RagLevel } from '../model/visual-tokens';

/**
 * The slip line: an outline diamond where something was planned, a filled
 * diamond where it really lands, and the bar between them is the slip.
 * Used for dates (planned → real) and for money (budget → forecast).
 *
 * Positions are percentages of the track (0–100), so the caller owns the
 * scale. `level` colours the bar and the filled diamond; with no slip the
 * filled diamond takes the action colour.
 *
 * Decorative: always pair it with the figures in text.
 */
@Component({
  selector: 'mc-slip-line',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="track" aria-hidden="true">
      <span class="base"></span>
      @if (width() > 0.5) {
        <span class="bar" [style.left.%]="lo()" [style.width.%]="width()" [style.background]="colour()"></span>
      }
      <span class="plan" [style.left]="'calc(' + planned() + '% - 5px)'"></span>
      <span class="real" [style.left]="'calc(' + real() + '% - 6px)'" [style.background]="colour()"></span>
    </span>
  `,
  styles: [`
    :host { display: block; }
    .track { position: relative; display: block; height: 18px; }
    .base { position: absolute; left: 0; right: 0; top: 8px; height: 1px; background: var(--border); }
    .bar { position: absolute; top: 6px; height: 5px; }
    .plan {
      position: absolute; top: 4px; width: 8px; height: 8px; box-sizing: border-box;
      border: 1.5px solid var(--ink-3); background: var(--surface); transform: rotate(45deg);
    }
    .real {
      position: absolute; top: 3px; width: 11px; height: 11px;
      transform: rotate(45deg); box-shadow: 0 0 0 2px var(--surface);
    }
  `],
})
export class McSlipLineComponent {
  /** Planned position, 0–100. */
  readonly planned = input<number>(0);
  /** Real or forecast position, 0–100. */
  readonly real = input<number>(0);
  /** Severity of the slip; null means none worth colouring. */
  readonly level = input<RagLevel | null>(null);

  protected readonly lo = computed(() => Math.min(this.planned(), this.real()));
  protected readonly width = computed(() => Math.abs(this.real() - this.planned()));
  protected readonly colour = computed(() => {
    const l = this.level();
    return l === 'red' ? 'var(--red)' : l === 'amber' ? 'var(--amber)' : l === 'green' ? 'var(--green)' : 'var(--primary)';
  });
}
