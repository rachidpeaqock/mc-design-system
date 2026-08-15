/**
 * Visual vocabulary for the design system.
 *
 * These describe *how something looks*, not what it means in the domain.
 * The domain equivalents (`Rag`, `MilestoneStatus`) belong to the API
 * contract and reach consumers through the generated API client — not
 * through this package.
 *
 * Keeping them separate is what lets the design system ship on its own
 * cadence: a new domain status is an API change, and only becomes a
 * design-system change if it needs a *new visual treatment*.
 */

/** Health levels a component can render. */
export type RagLevel = 'green' | 'amber' | 'red';

/** Milestone states with a distinct visual treatment. */
export type StatusKind = 'pending' | 'atrisk' | 'done' | 'missed';

/** Direction of a variance value, used to pick its colour. */
export type VarianceDirection = 'late' | 'ahead' | 'onplan';

/**
 * A reason category as the design system needs it: a label to display and
 * a hue to tint with.
 *
 * Deliberately *not* a domain enum. Reason categories are configurable
 * data served by the API, so freezing a fixed list into a published
 * package would mean a package release every time an admin adds one.
 */
export interface ReasonDisplay {
  label: string;
  /** OKLCH hue angle, 0–360. */
  hue: number;
}
