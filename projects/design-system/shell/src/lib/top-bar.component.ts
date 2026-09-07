import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import {
  IonBadge, IonButton, IonContent, IonIcon, IonItem, IonLabel, IonList, IonPopover,
} from '@ionic/angular/standalone';
import { McReasonBadgeComponent } from '@rachidpeaqock/design-system';
import type { ActivityItem, ActivityKind, AppLink } from './activity.model';

const KIND_VERB: Record<ActivityKind, string> = {
  slipped: 'slipped', recovered: 'recovered', done: 'marked done', updated: 'updated',
  missed: 'missed', atrisk: 'flagged at risk', created: 'added', deleted: 'deleted',
  rebaselined: 're-baselined',
};

const KIND_ICON: Record<ActivityKind, string> = {
  slipped: 'alert-circle-outline', recovered: 'checkmark', done: 'checkmark',
  updated: 'create-outline', missed: 'flag-outline', atrisk: 'alert-circle-outline',
  created: 'add', deleted: 'close', rebaselined: 'calendar-outline',
};

/** Hue per activity kind, for the row icon tint. */
const KIND_HUE: Record<ActivityKind, number> = {
  slipped: 27, missed: 27, deleted: 27,
  recovered: 240, done: 152, created: 152,
  updated: 256, atrisk: 73, rebaselined: 280,
};

/**
 * Shared application chrome: brand, app switcher, notification bell,
 * and the live-update toast.
 *
 * **Presentational by design.** It injects nothing, fetches nothing, and
 * navigates nowhere — the host owns state and routing and passes what to
 * draw. That is what lets three apps on three release cadences (and a
 * native app with no Angular Router) share one header.
 *
 * Lives in the `/shell` entry point so consumers that only want tokens and
 * primitives — the mobile app, for one — never pull in this component or
 * its Ionic dependency.
 */
@Component({
  selector: 'mc-top-bar',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    IonIcon, IonButton, IonBadge, IonPopover, IonContent, IonList, IonItem, IonLabel,
    McReasonBadgeComponent,
  ],
  template: `
    <header class="topbar">
      <button type="button" class="brand" (click)="brandActivated.emit()">
        <span class="mark">
          <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 2l10 10-10 10L2 12 12 2z" fill="var(--primary)" opacity="0.16" />
            <path d="M12 6.5l5.5 5.5L12 17.5 6.5 12 12 6.5z" fill="var(--primary)" />
          </svg>
        </span>
        <span class="brand-txt">
          <span class="brand-name">Milestone Command</span>
          @if (sub()) { <span class="brand-sub">{{ sub() }}</span> }
        </span>
      </button>

      <div class="sep"></div>

      @if (currentApp(); as cur) {
        <ion-button id="mc-app-switch" size="small" fill="outline">
          <ion-icon [name]="cur.icon" slot="start"></ion-icon>
          {{ cur.label }}
          <ion-icon name="chevron-down" slot="end"></ion-icon>
        </ion-button>
        <ion-popover trigger="mc-app-switch" [dismissOnSelect]="true" side="bottom" alignment="start">
          <ng-template>
            <ion-content class="switcher-pop">
              <ion-list lines="none">
                @for (a of apps(); track a.key) {
                  <ion-item button (click)="appSelected.emit(a.key)" [class.active]="a.key === app()">
                    <ion-icon [name]="a.icon" slot="start" [color]="a.key === app() ? 'primary' : 'medium'"></ion-icon>
                    <ion-label>
                      <h3>{{ a.label }}</h3>
                      <p>{{ a.who }}</p>
                    </ion-label>
                  </ion-item>
                }
              </ion-list>
            </ion-content>
          </ng-template>
        </ion-popover>
      }

      <div class="spacer"></div>
      <ng-content></ng-content>

      <ion-button id="mc-notif" size="small" fill="clear" class="notif-btn"
                  (click)="notificationsOpened.emit()"
                  [attr.aria-label]="notifLabel()">
        <ion-icon name="notifications-outline" slot="icon-only"></ion-icon>
        @if (unreadCount() > 0) {
          <ion-badge color="danger" class="notif-badge">{{ unreadCount() }}</ion-badge>
        }
      </ion-button>
      <ion-popover trigger="mc-notif" side="bottom" alignment="end">
        <ng-template>
          <ion-content class="notif-pop">
            <div class="notif-head">
              <span class="notif-title">Activity</span>
              <span class="eyebrow">Live · all apps</span>
            </div>
            @if (events().length === 0) {
              <div class="notif-empty">No activity recorded on this project yet.</div>
            }
            @for (e of events(); track e.id) {
              <div class="notif-row">
                <span class="notif-ic" [style.background]="tintBg(e.kind)" [style.color]="tintFg(e.kind)">
                  <ion-icon [name]="icon(e.kind)"></ion-icon>
                </span>
                <div class="notif-body">
                  <div class="notif-line">
                    <b>{{ e.title }}</b> {{ verb(e.kind) }}
                    @if (e.days) {
                      · <span class="num" [style.color]="e.days > 0 ? 'var(--red-text)' : 'var(--ahead)'">{{ signed(e.days) }}</span>
                    }
                  </div>
                  <div class="notif-meta">
                    @if (e.reason) { <mc-reason-badge [reason]="e.reason" [small]="true" /> }
                    <!-- ⚠️ The attribution is optional, and often absent.
                         A PM-sourced row has no display name until
                         identity-service exists, and this used to render
                         the separator anyway — a stray "· 12m ago" with
                         nothing in front of it. Whoever is unknown is
                         simply not named. -->
                    <span class="ago">
                      @if (attribution(e); as who) { {{ who }} · }{{ ago(e.at) }}
                    </span>
                  </div>
                </div>
              </div>
            }
          </ion-content>
        </ng-template>
      </ion-popover>
    </header>

    @if (pulse(); as p) {
      <button type="button" class="toast" (click)="pulseCleared.emit()">
        <span class="toast-ic"><ion-icon name="phone-portrait-outline"></ion-icon></span>
        <span class="toast-txt">
          <span class="toast-eyebrow">Live field update</span>
          <span class="toast-line">
            <b>{{ p.title }}</b> {{ verb(p.kind) }}
            @if (p.days) {
              <span class="num" [style.color]="p.days > 0 ? 'var(--red-text)' : 'var(--ahead)'">{{ signed(p.days) }}</span>
            }
          </span>
        </span>
      </button>
    }
  `,
  styles: [`
    .topbar {
      display: flex; align-items: center; gap: 16px; height: 56px; padding: 0 var(--s6);
      background: var(--surface); border-bottom: 1px solid var(--border);
      position: sticky; top: 0; z-index: 30;
    }
    .brand {
      display: flex; align-items: center; gap: 9px;
      background: none; border: 0; padding: 0; cursor: pointer; font: inherit; text-align: left;
    }
    .brand:focus-visible { outline: none; box-shadow: var(--ring); border-radius: var(--r-sm); }
    .mark { display: inline-flex; }
    .brand-txt { line-height: 1.05; }
    .brand-name { display: block; font-weight: 700; font-size: 14.5px; letter-spacing: -0.01em; color: var(--ink); white-space: nowrap; }
    .brand-sub { display: block; font-size: 11px; color: var(--ink-3); font-weight: 600; letter-spacing: 0.02em; }
    .sep { width: 1px; height: 26px; background: var(--border); }
    .spacer { flex: 1; }

    .notif-btn { position: relative; }
    .notif-badge { position: absolute; top: 2px; right: 2px; font-size: 10px; }

    .notif-pop { --width: 380px; }
    .notif-head { display: flex; align-items: baseline; justify-content: space-between; padding: 14px 16px 8px; }
    .notif-title { font-weight: 700; font-size: 14px; color: var(--ink); }
    .notif-empty { padding: 8px 16px 18px; font-size: 13px; color: var(--ink-3); line-height: 1.5; }
    .notif-row { display: flex; gap: 10px; padding: 10px 16px; border-top: 1px solid var(--border); }
    .notif-ic { width: 28px; height: 28px; border-radius: 8px; flex: none; display: flex; align-items: center; justify-content: center; }
    .notif-body { min-width: 0; }
    .notif-line { font-size: 13px; color: var(--ink); }
    .notif-meta { display: flex; align-items: center; gap: 8px; margin-top: 4px; flex-wrap: wrap; }
    .ago { font-size: 11.5px; color: var(--ink-3); }

    .switcher-pop { --width: 260px; }
    .active { --background: var(--primary-weak); }

    .toast {
      position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 200;
      display: flex; align-items: center; gap: 10px; padding: 10px 16px;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg);
      box-shadow: var(--sh-3); cursor: pointer; font: inherit; text-align: left;
      animation: mc-toast-up .3s cubic-bezier(.2,.8,.2,1);
    }
    .toast-ic {
      width: 30px; height: 30px; border-radius: 8px; flex: none; background: var(--primary-weak);
      color: var(--primary); display: flex; align-items: center; justify-content: center;
    }
    .toast-txt { display: block; }
    .toast-eyebrow { display: block; font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--primary); }
    .toast-line { display: block; font-size: 13px; margin-top: 1px; color: var(--ink); }

    @keyframes mc-toast-up {
      from { opacity: 0; transform: translateX(-50%) translateY(12px); }
      to   { opacity: 1; transform: translateX(-50%) translateY(0); }
    }
    @media (prefers-reduced-motion: reduce) {
      .toast { animation: none; }
    }
  `],
})
export class McTopBarComponent {
  /** Key of the app currently being viewed — highlights it in the switcher. */
  readonly app = input<string>('');
  /** Secondary line under the brand, e.g. "Dashboards". */
  readonly sub = input<string>('');
  /** Apps offered in the switcher. Empty hides the switcher entirely. */
  readonly apps = input<readonly AppLink[]>([]);
  /** Unread activity count for the bell badge. */
  readonly unreadCount = input<number>(0);
  /** Activity rows, newest first. */
  readonly events = input<readonly ActivityItem[]>([]);
  /** Set to show the live toast; clear it in response to `pulseCleared`. */
  readonly pulse = input<ActivityItem | null>(null);

  /** The brand was activated — the host decides what "home" means. */
  readonly brandActivated = output<void>();
  /** An app was chosen in the switcher; payload is its `key`. */
  readonly appSelected = output<string>();
  /** The bell was opened — the host typically marks activity as seen. */
  readonly notificationsOpened = output<void>();
  /** The toast was dismissed. */
  readonly pulseCleared = output<void>();

  /**
   * Who to name on a row, or null.
   *
   * <p>`Field` is provenance the platform always knows; a person's name is
   * not, and will not be until identity-service lands. Returning null
   * rather than an id keeps the row honest — a raw UUID beside "slipped 10
   * days" is worse than no attribution, and a made-up name is worse still.
   */
  protected attribution(e: ActivityItem): string | null {
    return e.source === 'field' ? 'Field' : (e.actor ?? null);
  }

  protected readonly currentApp = computed(
    () => this.apps().find((a) => a.key === this.app()) ?? this.apps()[0] ?? null,
  );

  protected readonly notifLabel = computed(() => {
    const n = this.unreadCount();
    return n > 0 ? `Activity, ${n} unread` : 'Activity';
  });

  protected verb(kind: ActivityKind): string { return KIND_VERB[kind]; }
  protected icon(kind: ActivityKind): string { return KIND_ICON[kind]; }
  protected tintBg(kind: ActivityKind): string { return `oklch(0.95 0.04 ${KIND_HUE[kind]})`; }
  protected tintFg(kind: ActivityKind): string { return `oklch(0.45 0.12 ${KIND_HUE[kind]})`; }

  protected signed(days: number): string {
    return `${days > 0 ? '+' : '−'}${Math.abs(days)}d`;
  }

  /** Relative time, coarse on purpose — an activity feed is scanned, not audited. */
  protected ago(at: number): string {
    const secs = Math.max(0, Math.floor((Date.now() - at) / 1000));
    if (secs < 60) return 'just now';
    const mins = Math.floor(secs / 60);
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  }
}
