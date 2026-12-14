import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { ReasonDisplay } from '../model/visual-tokens';

/**
 * Delay-reason category as a hue-tinted badge.
 *
 * Takes `label` and `hue` rather than a reason *key*, and that is a
 * deliberate boundary: reason categories are configurable data served by
 * the API, not a fixed enum. If this component owned the catalogue, adding
 * a category would mean publishing a new package version and upgrading
 * every consumer — instead of inserting a database row.
 *
 * The three OKLCH lightness/chroma pairs below are fixed; only the hue
 * varies, so any category the API defines lands at a consistent contrast
 * against the surface without per-category design work.
 */
@Component({
  selector: 'mc-reason-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (reason(); as r) {
      <span
        class="rb"
        [class.rb--sm]="small()"
        [style.color]="text()"
        [style.background]="background()"
        [style.borderColor]="borderColor()">
        <span class="rb-dot" [style.background]="dot()" aria-hidden="true"></span>{{ r.label }}
      </span>
    }
  `,
  styles: [`
    .rb {
      display: inline-flex; align-items: center; gap: 6px;
      font-size: 12px; font-weight: 600;
      border: 1px solid transparent; border-radius: var(--r-pill);
      padding: 2px 10px; white-space: nowrap;
    }
    .rb--sm { font-size: var(--text-xs); padding: 1px 8px; }
    .rb-dot { width: 6px; height: 6px; border-radius: 50%; flex: none; }
  `],
})
export class McReasonBadgeComponent {
  /** Label and hue, as served by the API's reason-code catalogue. */
  readonly reason = input<ReasonDisplay | null>(null);
  readonly small = input<boolean>(false);

  private readonly hue = computed(() => this.reason()?.hue ?? 0);

  protected readonly text = computed(() => `oklch(0.45 0.10 ${this.hue()})`);
  protected readonly background = computed(() => `oklch(0.96 0.03 ${this.hue()})`);
  protected readonly borderColor = computed(() => `oklch(0.88 0.06 ${this.hue()})`);
  protected readonly dot = computed(() => `oklch(0.6 0.14 ${this.hue()})`);
}
