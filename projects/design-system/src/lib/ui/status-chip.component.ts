import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { McI18n } from '../i18n/i18n';
import type { StatusKind } from '../model/visual-tokens';

const STATUS_META: Record<StatusKind, { cls: string; label: string }> = {
  pending: { cls: 'pending', label: 'Pending' },
  atrisk: { cls: 'atrisk', label: 'At risk' },
  done: { cls: 'done', label: 'Done' },
  missed: { cls: 'missed', label: 'Missed' },
};

/**
 * Milestone status as a labelled chip.
 *
 * Status is encoded in colour *and* text — colour alone would fail anyone
 * with a colour-vision deficiency, and these chips sit in dense tables
 * where a misread state is a misread schedule.
 */
@Component({
  selector: 'mc-status-chip',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="chip chip--{{ meta().cls }}">
      <span class="dot" aria-hidden="true"></span>{{ i18n.t('mc.status.' + meta().cls) }}
    </span>
  `,
  styles: [`
    .chip {
      display: inline-flex; align-items: center; gap: 7px;
      height: 22px; padding: 0 8px; border-radius: var(--r-sm);
      font-size: 12px; font-weight: 600;
      white-space: nowrap; border: 1px solid transparent;
    }
    /* Diamond, not dot: the milestone mark used across the product. */
    .dot { width: 7px; height: 7px; flex: none; transform: rotate(45deg); }

    .chip--pending { background: var(--neutral-bg); color: var(--neutral-text); border-color: var(--neutral-border); }
    .chip--pending .dot { background: var(--neutral); }

    .chip--atrisk { background: var(--amber-bg); color: var(--amber-text); border-color: var(--amber-border); }
    .chip--atrisk .dot { background: var(--amber); }

    .chip--done { background: var(--green-bg); color: var(--green-text); border-color: var(--green-border); }
    .chip--done .dot { background: var(--green); }

    .chip--missed { background: var(--red-bg); color: var(--red-text); border-color: var(--red-border); }
    .chip--missed .dot { background: var(--red); }
  `],
})
export class McStatusChipComponent {
  protected readonly i18n = inject(McI18n);
  readonly status = input<StatusKind>('pending');

  protected readonly meta = computed(() => STATUS_META[this.status()]);
}
