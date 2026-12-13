/*
 * Public API — @rachidpeaqock/design-system/shell
 *
 * Desktop application chrome. Kept out of the primary entry point so a
 * consumer that only wants tokens and primitives — the native mobile app,
 * for one — never pulls in this component or its Ionic dependency.
 *
 * Requires `@ionic/angular` as a peer dependency.
 */

export * from './lib/activity.model';
export * from './lib/top-bar.component';
export * from './lib/side-nav.component';
