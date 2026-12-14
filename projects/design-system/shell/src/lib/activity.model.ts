import type { ReasonDisplay } from '@rachidpeaqock/design-system';

/**
 * What the top bar needs to render one activity row.
 *
 * A presentational shape, not the platform's `ActivityEvent`. The consumer
 * maps its API response onto this — which is what keeps the design system
 * publishable independently of the event contract. If the API adds a field,
 * this package does not need a release.
 */
export interface ActivityItem {
  id: string;
  /** Epoch milliseconds — the component renders relative time itself. */
  at: number;
  kind: ActivityKind;
  /** Usually the milestone name. Rendered in bold. */
  title: string;
  /** Signed working days, if the event moved a date. */
  days?: number;
  /** Display name of whoever acted. */
  actor?: string;
  /** Which app the change came from; drives the "Field" attribution. */
  source?: 'pm' | 'field';
  /** Label + hue, already resolved by the consumer from the API catalogue. */
  reason?: ReasonDisplay | null;
}

export type ActivityKind =
  | 'slipped' | 'recovered' | 'done' | 'updated'
  | 'missed' | 'atrisk' | 'created' | 'deleted' | 'rebaselined'
  /** Something the office should look at: a production exception (Sprint 29). */
  | 'flagged';

/** One entry in the left menu. */
export interface NavItem {
  key: string;
  label: string;
  /** Optional count shown at the right, e.g. open milestones. */
  count?: string | number;
}

/** One entry in the app switcher. */
export interface AppLink {
  key: string;
  label: string;
  /** Who the app is for — the switcher's second line. */
  who: string;
  /** Ionicons name. */
  icon: string;
}
