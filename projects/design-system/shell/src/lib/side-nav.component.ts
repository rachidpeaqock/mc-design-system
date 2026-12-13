import { ChangeDetectionStrategy, Component, input, output, signal } from '@angular/core';
import {
  McLogoComponent, THEMES, applyTheme, currentTheme, type ThemeName,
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
  imports: [McLogoComponent],
  template: `
    <nav class="side" aria-label="Main">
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

      <div class="themes" role="group" aria-label="Theme">
        <span class="themes-lbl">Theme</span>
        <div class="swatches">
          @for (t of themes; track t.name) {
            <button type="button" class="sw" [class.sw-on]="t.name === theme()"
                    [attr.aria-pressed]="t.name === theme()" [attr.aria-label]="t.label" [title]="t.label"
                    [style.background]="'linear-gradient(135deg,' + t.swatch[0] + ' 50%,' + t.swatch[1] + ' 50%)'"
                    (click)="pick(t.name)"></button>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [`
    :host { display: block; flex: none; width: 232px; background: var(--nav); color: var(--nav-ink); }
    .side { position: sticky; top: 0; height: 100vh; box-sizing: border-box; padding: 16px 12px;
            display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
    .brand { display: flex; align-items: center; gap: 10px; padding: 4px 10px 18px; background: none; border: 0;
             color: #fff; font: inherit; cursor: pointer; text-align: left; }
    .brand-name { font-size: 16px; font-weight: 700; font-stretch: 112%; letter-spacing: -0.01em; }
    .items { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
    .item { width: 100%; display: flex; align-items: center; gap: 10px; padding: 9px 10px; border: 0; border-radius: 6px;
            background: transparent; color: var(--nav-ink); font: inherit; font-size: 14px; cursor: pointer; text-align: left; }
    .item:hover { background: rgb(255 255 255 / 0.07); }
    .item.on { background: rgb(255 255 255 / 0.12); color: #fff; font-weight: 600; }
    .dia { width: 7px; height: 7px; flex: none; transform: rotate(45deg); box-sizing: border-box; border: 1.5px solid var(--nav-dot); }
    .item.on .dia { border: 0; background: var(--spark); }
    .lbl { flex: 1; }
    .count { font-size: 12px; color: var(--nav-muted); font-variant-numeric: tabular-nums; }
    .nav-spacer { flex: 1; }
    .themes { padding: 10px 10px 4px; display: flex; flex-direction: column; gap: 8px; }
    .themes-lbl { font-size: 12px; color: var(--nav-muted); }
    .swatches { display: flex; gap: 10px; }
    .sw { width: 26px; height: 26px; border-radius: 50%; padding: 0; cursor: pointer; border: 2px solid rgb(255 255 255 / 0.25); }
    .sw-on { border-color: #fff; }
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
