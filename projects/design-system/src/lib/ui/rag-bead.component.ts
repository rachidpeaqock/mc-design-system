import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { McI18n } from '../i18n/i18n';
import type { RagLevel } from '../model/visual-tokens';

const RAG_LABEL: Record<RagLevel, string> = {
  green: 'On plan',
  amber: 'Slipping',
  red: 'Critical',
};

/**
 * Project-health indicator: a haloed diamond, optionally labelled.
 *
 * When unlabelled the dot still carries its meaning via `title` and an
 * accessible label, so health is never colour-only information.
 */
@Component({
  selector: 'mc-rag-bead',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span class="rag rag--{{ level() }}" [title]="labelText()">
      <span class="bead" aria-hidden="true"></span>
      @if (showLabel()) {
        <span class="lbl">{{ labelText() }}</span>
      } @else {
        <span class="sr-only">{{ labelText() }}</span>
      }
    </span>
  `,
  styles: [`
    .rag { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; }
    /* A diamond: the product's mark for a milestone. */
    .bead {
      width: 9px; height: 9px; flex: none; margin: 0 2px;
      transform: rotate(45deg);
      box-shadow: 0 0 0 2px var(--halo, transparent);
    }
    .lbl { font-size: 12px; }

    .rag--green .bead { background: var(--green); --halo: var(--green-bg); }
    .rag--amber .bead { background: var(--amber); --halo: var(--amber-bg); }
    .rag--red   .bead { background: var(--red);   --halo: var(--red-bg); }

    .sr-only {
      position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
      overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
    }
  `],
})
export class McRagBeadComponent {
  readonly level = input<RagLevel>('green');
  readonly showLabel = input<boolean>(false);

  private readonly i18n = inject(McI18n);
  protected readonly labelText = computed(() => this.i18n.has('mc.rag.' + this.level()) ? this.i18n.t('mc.rag.' + this.level()) : RAG_LABEL[this.level()]);
}
