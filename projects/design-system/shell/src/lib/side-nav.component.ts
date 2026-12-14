import { ChangeDetectionStrategy, Component, inject, input, output, signal } from '@angular/core';
import {
  McI18n, McLangPickerComponent, McLogoComponent, THEMES, applyTheme, currentTheme, type ThemeName,
} from '@rachidpeaqock/design-system';
import type { NavItem } from './activity.model';

/**
 * The left menu: logo, the places a person can go, and the theme picker.
 *
 * **Presentational for navigation.** It emits the chosen key and the host
 * decides what that means (a route here, a full page load to another app).
 * The one thing it does itself is apply the theme, since the theme is a
 * document-wide setting with nothing for the host to decide.
 *
 * Place it first inside `.mc-layout` (see tokens.scss). Below 860px wide it
 * becomes a horizontal strip above the page.
 */
@Component({
  selector: 'mc-side-nav',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [McLogoComponent, McLangPickerComponent],
  template: `
    <nav class="side" [attr.aria-label]="i18n.t('mc.nav.main')">
      <button type="button" class="brand" (click)="brandActivated.emit()">
        <mc-logo [size]="28" tone="dark" />
        <span class="brand-name">{{ brand() }}</span>
      </button>

      <ul class="items">
        @for (i of items(); track i.key) {
          <li>
            <button type="button" class="item" [class.on]="i.key === active()"
                    [attr.aria-current]="i.key === active() ? 'page' : null"
                    (click)="selected.emit(i.key)">
              <span class="dia" aria-hidden="true"></span>
              <span class="lbl">{{ i.label }}</span>
              @if (i.count !== undefined && i.count !== null && i.count !== '') {
                <span class="count">{{ i.count }}</span>
              }
            </button>
          </li>
        }
      </ul>

      <div class="nav-spacer"></div>
      <ng-content></ng-content>

      <div class="themes">
        <span class="themes-lbl">{{ i18n.t('mc.lang.label') }}</span>
        <mc-lang-picker tone="dark" />
      </div>

      <div class="themes" role="group" [attr.aria-label]="i18n.t('mc.theme.label')">
        <span class="themes-lbl">{{ i18n.t('mc.theme.label') }}</span>
        <div class="swatches">
          @for (t of themes; track t.name) {
            <button type="button" class="sw" [class.sw-on]="t.name === theme()"
                    [attr.aria-pressed]="t.name === theme()" [attr.aria-label]="i18n.t('mc.theme.' + t.name)" [title]="i18n.t('mc.theme.' + t.name)"
                    [style.background]="'linear-gradient(135deg,' + t.swatch[0] + ' 50%,' + t.swatch[1] + ' 50%)'"
                    (click)="pick(t.name)"></button>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [`
    :host { display: block; flex: none; width: 232px; background: var(--nav); color: var(--nav-ink); }
    /* No sticky: .mc-layout is a 100vh frame and the main column scrolls,
       so the menu simply fills the height. Only the top bar pins. */
    .side { height: 100%; box-sizing: border-box; padding: 16px 12px;
            display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
    .brand { display: flex; align-items: center; gap: 10px; padding: 4px 10px 18px; background: none; border: 0;
             color: var(--on-nav-strong); font: inherit; cursor: pointer; text-align: start; }
    .brand-name { font-size: var(--text-lg); font-weight: var(--w-heavy); font-stretch: 112%; letter-spacing: -0.01em; }
    .items { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
    .item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 0; border-radius: 6px;
            background: transparent; color: var(--nav-ink); font: inherit; font-size: var(--text-md); cursor: pointer; text-align: start;
            min-height: var(--control-h); transition: background-color var(--dur-micro) var(--ease-out); }
    .item:hover { background: color-mix(in srgb, var(--on-nav-strong) 7%, transparent); }
    .item.on { background: color-mix(in srgb, var(--on-nav-strong) 12%, transparent); color: var(--on-nav-strong); font-weight: var(--w-strong); }
    .dia { width: 7px; height: 7px; flex: none; transform: rotate(45deg); box-sizing: border-box; border: 1.5px solid var(--nav-dot); }
    .item.on .dia { border: 0; background: var(--spark); }
    .lbl { flex: 1; }
    .count { font-size: var(--text-xs); color: var(--nav-muted); font-variant-numeric: tabular-nums; }
    .nav-spacer { flex: 1; }
    .themes { padding: 10px 10px 4px; display: flex; flex-direction: column; gap: 8px; }
    .themes-lbl { font-size: var(--text-xs); color: var(--nav-muted); }
    .swatches { display: flex; gap: 10px; }
    .sw { width: 26px; height: 26px; border-radius: 50%; padding: 0; cursor: pointer; border: 2px solid color-mix(in srgb, var(--on-nav-strong) 25%, transparent); }
    .sw-on { border-color: var(--on-nav-strong); }
    button:focus-visible { outline: 2px solid var(--spark); outline-offset: 2px; }

    @media (max-width: 860px) {
      :host { width: auto; }
      .side { position: static; height: auto; flex-direction: row; flex-wrap: wrap; align-items: center; padding: 8px 12px; gap: 6px; }
      .brand { padding: 4px 8px; }
      .items { flex-direction: row; flex-wrap: wrap; }
      .nav-spacer { display: none; }
      .themes { flex-direction: row; align-items: center; padding: 4px 8px; }
    }
  `],
})
export class McSideNavComponent {
  /** Product name beside the logo. */
  readonly brand = input<string>('Driftpilot');
  /** Menu entries, in order. */
  readonly items = input<readonly NavItem[]>([]);
  /** Key of the entry for the current page. */
  readonly active = input<string>('');

  /** An entry was chosen; payload is its key. */
  readonly selected = output<string>();
  /** The logo was activated: the host decides what "home" means. */
  readonly brandActivated = output<void>();

  protected readonly i18n = inject(McI18n);
  protected readonly themes = THEMES;
  protected readonly theme = signal<ThemeName>(currentTheme());

  constructor() {
    applyTheme(this.theme());
  }

  protected pick(name: ThemeName): void {
    this.theme.set(name);
    applyTheme(name);
  }
}
