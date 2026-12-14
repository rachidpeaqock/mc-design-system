/*
 * Public API — @rachidpeaqock/design-system
 *
 * Everything exported here is a contract. Removing or renaming an export
 * is a MAJOR version bump; adding one is a MINOR. Consumers pin a caret
 * range, so additive changes reach them automatically and breaking ones
 * never do by surprise.
 *
 * Desktop shell pieces live in the `/shell` secondary entry point so the
 * mobile app can take tokens and primitives without them.
 */

export * from './lib/model/visual-tokens';
export * from './lib/format/format';

export * from './lib/ui/status-chip.component';
export * from './lib/ui/rag-bead.component';
export * from './lib/ui/variance.component';
export * from './lib/ui/reason-badge.component';

export * from './lib/theme/theme';
export * from './lib/i18n/i18n';
export * from './lib/ui/logo.component';
export * from './lib/ui/spark.component';
export * from './lib/ui/slip-line.component';
