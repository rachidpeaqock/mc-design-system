import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import {
  IonBadge, IonButton, IonContent, IonIcon, IonPopover,
} from '@ionic/angular/standalone';
import { McI18n, McReasonBadgeComponent } from '@rachidpeaqock/design-system';
import type { ActivityItem, ActivityKind, AppLink } from './activity.model';

const KIND_VERB: Record<ActivityKind, string> = {
  slipped: 'slipped', recovered: 'recovered', done: 'marked done', updated: 'updated',
  missed: 'missed', atrisk: 'flagged at risk', created: 'added', deleted: 'deleted',
  rebaselined: 're-baselined', flagged: 'needs a look',
};

// flagged reuses flag-outline, which every host already registers for
// `missed`: a new icon name would need each host to register it first.
const KIND_ICON: Record<ActivityKind, string> = {
  slipped: 'alert-circle-outline', recovered: 'checkmark', done: 'checkmark',
  updated: 'create-outline', missed: 'flag-outline', atrisk: 'alert-circle-outline',
  created: 'add', deleted: 'close', rebaselined: 'calendar-outline', flagged: 'flag-outline',
};

/** Hue per activity kind, for the row icon tint. */
const KIND_HUE: Record<ActivityKind, number> = {
  slipped: 27, missed: 27, deleted: 27,
  recovered: 240, done: 152, created: 152,
  updated: 256, atrisk: 73, rebaselined: 280, flagged: 55,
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
    IonIcon, IonButton, IonBadge, IonPopover, IonContent,
    McReasonBadgeComponent,
  ],
  template: `
    <header class="topbar">
      <!-- The brand and app switching moved to the left menu (mc-side-nav).
           The top bar now names the page and holds its actions. -->
      @if (sub()) { <h1 class="title">{{ sub() }}</h1> }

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
              <span class="notif-title">{{ i18n.t('mc.activity.title') }}</span>
              <span class="eyebrow">{{ i18n.t('mc.activity.sub') }}</span>
            </div>
            @if (events().length === 0) {
              <div class="notif-empty">{{ i18n.t('mc.activity.empty') }}</div>
            }
            @for (e of events(); track e.id) {
              <div class="notif-row">
                <span class="notif-ic" [style.background]="tintBg(e.kind)" [style.color]="tintFg(e.kind)">
                  <ion-icon [name]="icon(e.kind)"></ion-icon>
                </span>
                <div class="notif-body">
                  <div class="notif-line">
                    <span><b>{{ e.title }}</b> {{ verb(e.kind) }}</span>
                    @if (e.days) {
                      <span class="num" [style.color]="e.days > 0 ? 'var(--red-text)' : 'var(--ahead)'">{{ signed(e.days) }}</span>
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
                    @if (attribution(e); as who) { <span class="who">{{ who }}</span> }
                    <span class="ago">{{ ago(e.at) }}</span>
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
          <span class="toast-eyebrow">{{ i18n.t('mc.activity.toast') }}</span>
          <span class="toast-line">
            <span><b>{{ p.title }}</b> {{ verb(p.kind) }}</span>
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
      display: flex; align-items: center; gap: 12px; min-height: 54px; padding: 8px var(--s6);
      background: var(--surface); border-bottom: 1px solid var(--border); flex-wrap: wrap;
      position: sticky; top: 0; z-index: 30; box-sizing: border-box;
    }
    .title { margin: 0; font-size: var(--text-xl); font-weight: var(--w-strong); color: var(--ink); white-space: nowrap; }
    .spacer { flex: 1; }

    .notif-btn { position: relative; --color: var(--ink-2); --padding-start: 6px; --padding-end: 6px; margin: 0;
                 min-height: var(--control-h); min-width: var(--control-h); }
    .notif-btn ion-icon { font-size: 22px; }
    /* Ionic draws the button inside a shadow root: the ring goes on its native part. */
    .notif-btn::part(native):focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; }
    /* Focus lands inside Ionic's shadow root; the host carries ion-focused
       (keyboard only), so the ring is drawn there as well. */
    .notif-btn.ion-focused, .notif-btn:focus-visible { outline: 2px solid var(--color-focus); outline-offset: 2px; border-radius: var(--r); }
    .notif-badge { position: absolute; top: -3px; inset-inline-end: -5px; font-size: 10px; min-width: 18px; border-radius: 9px;
                   box-shadow: 0 0 0 2px var(--surface); }

    .notif-pop { --width: 380px; }
    .notif-head { display: flex; align-items: baseline; justify-content: space-between; padding: 14px 16px 8px; }
    .notif-title { font-weight: var(--w-strong); font-size: var(--text-md); color: var(--ink); }
    .notif-empty { padding: 8px 16px 18px; font-size: 13px; color: var(--ink-3); line-height: 1.5; }
    .notif-row { display: flex; gap: 10px; padding: 10px 16px; border-top: 1px solid var(--border); }
    .notif-ic { width: 28px; height: 28px; border-radius: 8px; flex: none; display: flex; align-items: center; justify-content: center; }
    .notif-body { min-width: 0; }
    .notif-line { display: flex; flex-wrap: wrap; gap: 4px 8px; font-size: var(--text-sm); color: var(--ink); }
    .notif-meta { display: flex; align-items: center; gap: 8px; margin-top: 4px; flex-wrap: wrap; }
    .who { font-size: var(--text-xs); color: var(--ink-2); }
    .ago { font-size: var(--text-xs); color: var(--ink-3); }

    .switcher-pop { --width: 260px; }
    .active { --background: var(--primary-weak); }

    .toast {
      position: fixed; bottom: 22px; left: 50%; transform: translateX(-50%); z-index: 200;
      display: flex; align-items: center; gap: 10px; padding: 10px 16px;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--r-lg);
      box-shadow: var(--sh-3); cursor: pointer; font: inherit; text-align: start;
      animation: mc-toast-up var(--dur-short) var(--ease-out);
    }
    .toast-ic {
      width: 30px; height: 30px; border-radius: 8px; flex: none; background: var(--primary-weak);
      color: var(--primary); display: flex; align-items: center; justify-content: center;
    }
    .toast-txt { display: block; }
    .toast-eyebrow { display: block; font-size: var(--text-xs); font-weight: var(--w-strong); color: var(--primary); }
    .toast-line { display: flex; flex-wrap: wrap; gap: 4px 8px; font-size: var(--text-sm); margin-top: 1px; color: var(--ink); }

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
  protected readonly i18n = inject(McI18n);
  /** @deprecated Since 0.2 the app switcher lives in mc-side-nav; kept so hosts still compile. */
  readonly app = input<string>('');
  /** Page title shown at the left of the bar, e.g. "Portfolio". */
  readonly sub = input<string>('');
  /** @deprecated Since 0.2, see mc-side-nav. */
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
    return e.source === 'field' ? this.i18n.t('mc.activity.field') : (e.actor ?? null);
  }

  protected readonly notifLabel = computed(() => {
    const n = this.unreadCount();
    return n > 0 ? this.i18n.t('mc.activity.unread', { n }) : this.i18n.t('mc.activity.title');
  });

  protected verb(kind: ActivityKind): string { return this.i18n.has('mc.verb.' + kind) ? this.i18n.t('mc.verb.' + kind) : KIND_VERB[kind]; }
  protected icon(kind: ActivityKind): string { return KIND_ICON[kind]; }
  protected tintBg(kind: ActivityKind): string { return `oklch(0.95 0.04 ${KIND_HUE[kind]})`; }
  protected tintFg(kind: ActivityKind): string { return `oklch(0.45 0.12 ${KIND_HUE[kind]})`; }

  protected signed(days: number): string {
    return `${days > 0 ? '+' : '−'}${this.i18n.t('mc.days', { n: Math.abs(days) }).replace(' ', '')}`;
  }

  /** Relative time, coarse on purpose — an activity feed is scanned, not audited. */
  protected ago(at: number): string {
    const secs = Math.max(0, Math.floor((Date.now() - at) / 1000));
    if (secs < 60) return this.i18n.t('mc.ago.now');
    const mins = Math.floor(secs / 60);
    if (mins < 60) return this.i18n.t('mc.ago.m', { n: mins });
    const hours = Math.floor(mins / 60);
    if (hours < 24) return this.i18n.t('mc.ago.h', { n: hours });
    return this.i18n.t('mc.ago.d', { n: Math.floor(hours / 24) });
  }
}
