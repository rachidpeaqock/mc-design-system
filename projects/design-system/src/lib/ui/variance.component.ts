import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { fmtVar, varClass } from '../format/format';
import { McI18n } from '../i18n/i18n';

/**
 * Working-day variance against the scheduled date.
 *
 * Always mono with tabular figures so values line up down a column —
 * variance is scanned vertically far more often than it is read.
 * Positive is late, negative is ahead, zero is on plan.
 */
@Component({
  selector: 'mc-variance',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="var var--{{ cls() }}" [style.fontSize.px]="size()">{{ text() }}{{ suffix() }}</span>`,
  styles: [`
    .var {
      font-family: var(--font-mono);
      font-variant-numeric: tabular-nums;
      font-weight: 600;
      white-space: nowrap;
    }
    .var--late   { color: var(--late); }
    .var--ahead  { color: var(--ahead); }
    .var--onplan { color: var(--onplan); }
  `],
})
export class McVarianceComponent {
  /** Signed working days: positive is late. */
    private readonly i18n = inject(McI18n);
  readonly value = input<number>(0);
  readonly size = input<number>(13.5);
  /** Append "late" / "ahead" for contexts without a column header. */
  readonly showText = input<boolean>(false);

  protected readonly cls = computed(() => varClass(this.value()));
  protected readonly text = computed(() => fmtVar(this.value()));
  protected readonly suffix = computed(() => {
    if (!this.showText()) return '';
    const v = this.value();
        return v > 0 ? ' ' + this.i18n.t('mc.var.late') : v < 0 ? ' ' + this.i18n.t('mc.var.ahead') : '';
  });
}
