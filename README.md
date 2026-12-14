# @rachidpeaqock/design-system

The shared visual layer of the **Milestone Command** platform: design tokens, UI primitives, and application chrome. Consumed by every front end — the Dashboards and Templates web apps, the native Field app, and anything added later.

> Part of the platform described in [`platform-architecture.md`](https://github.com/rachidpeaqock/mc-design-system). Built in Sprint 1 of the [sprint plan](https://github.com/rachidpeaqock/mc-design-system).

---

## Install

```bash
npm install @rachidpeaqock/design-system
```

GitHub Packages needs a scope mapping — add to the consumer's `.npmrc`:

```
@rachidpeaqock:registry=https://npm.pkg.github.com
```

**Peer dependencies:** `@angular/core` and `@angular/common` (^20). The `/shell` entry point additionally requires `@ionic/angular` (^8).

---

## Usage

### Tokens

Import once, in the consumer's global stylesheet:

```scss
@use '@rachidpeaqock/design-system/styles/tokens';
@use '@rachidpeaqock/design-system/styles/ionic';  // only if you use Ionic components
```

Tokens ship as **source `.scss`**, not compiled CSS, so a consumer can override values at build time rather than fighting specificity at runtime.

Fonts are not bundled. Load Archivo (with its width axis) and, for Arabic, IBM Plex Sans Arabic yourself:

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,300..800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">
```

Arabic letters come from Plex Sans Arabic glyph by glyph; Latin letters and digits stay Archivo. Put `.ltr` on anything that must read left to right inside an Arabic page: plates, ticket numbers, codes.

### Primitives

```ts
import {
  McStatusChipComponent,
  McRagBeadComponent,
  McVarianceComponent,
  McReasonBadgeComponent,
} from '@rachidpeaqock/design-system';
```

```html
<mc-status-chip status="atrisk" />
<mc-rag-bead level="amber" [showLabel]="true" />
<mc-variance [value]="10" [showText]="true" />
<mc-reason-badge [reason]="{ label: 'Weather', hue: 210 }" />
```

### Languages (fr, ar, en)

`McI18n` holds the language a person chose, kept on the device (`localStorage`, `mc.lang`), and sets `lang` and `dir` on `<html>`. Each app registers its own JSON catalogues; the design system's own words (`mc.*`) are already in. Catalogues are imported, not fetched, so a phone switches language offline.

```ts
import en from './i18n/en.json';
import fr from './i18n/fr.json';
import ar from './i18n/ar.json';
import { provideMcI18n } from '@rachidpeaqock/design-system';

bootstrapApplication(App, { providers: [provideMcI18n({ en, fr, ar })] });
```

```html
{{ 'trucks.start' | t }}
{{ 'trucks.as' | t: { name: person.name } }}
{{ 'people.locked' | tn: count }}   <!-- picks people.locked.one / .two / .few / .many / .other -->
<mc-lang-picker tone="dark" />        <!-- the side nav already carries one -->
```

In code, `inject(McI18n).t('key')` reads a signal, so a `computed` that calls it follows a switch. A key missing in the current language falls back to English, then to the key itself. `fmtDate`, `fmtShort` and `fmtVar` follow the language too; Arabic keeps Latin digits.

### Shell (desktop web apps only)

```ts
import { McTopBarComponent, type ActivityItem, type AppLink } from '@rachidpeaqock/design-system/shell';
```

> ⚠️ **Register the Ionicons the top bar uses, or they render as blank space.**
> Ionicons resolves by name at runtime, so a missing registration fails silently —
> no error, no warning, just gaps where the icons should be.
>
> ```ts
> import { addIcons } from 'ionicons';
> import {
>   notificationsOutline, chevronDown, phonePortraitOutline, alertCircleOutline,
>   checkmark, createOutline, flagOutline, add, close, calendarOutline,
> } from 'ionicons/icons';
>
> addIcons({
>   'notifications-outline': notificationsOutline,
>   'chevron-down': chevronDown,
>   'phone-portrait-outline': phonePortraitOutline,
>   'alert-circle-outline': alertCircleOutline,
>   'checkmark': checkmark,
>   'create-outline': createOutline,
>   'flag-outline': flagOutline,
>   'add': add,
>   'close': close,
>   'calendar-outline': calendarOutline,
> });
> ```
>
> Plus any icon named in your own `AppLink[]` for the app switcher.

```html
<mc-top-bar
  app="dashboards"
  sub="Dashboards"
  [apps]="apps"
  [unreadCount]="unread()"
  [events]="activity()"
  [pulse]="pulse()"
  (appSelected)="router.navigate(['/', $event])"
  (notificationsOpened)="markSeen()"
  (pulseCleared)="clearPulse()" />
```

---

## Design rules

These are why the package looks the way it does. Breaking them re-couples the apps that were deliberately split apart.

**1. Presentation only — no domain.** No entities, no business rules, no API types. `mc-reason-badge` takes `label` + `hue`, not a reason *key*, because reason categories are configurable API data: adding one must stay a database row, never a package release.

**2. Own visual vocabulary.** `RagLevel` and `StatusKind` describe *how something looks*. Their domain counterparts arrive through the generated API client. A new domain status is an API change, and only touches this package if it needs a new visual treatment.

**3. `bizDays` and `ragOf` live server-side.** They are deliberately absent here. Both depend on a project's work calendar and thresholds, and a client copy would be a second source of truth for the numbers driving every RAG indicator on the platform. They would eventually disagree, silently.

**4. Chrome is presentational.** `mc-top-bar` injects nothing and navigates nowhere — the host owns state and routing. That is what lets three apps on three release cadences, including one with no Angular Router, share a header.

**5. Additive changes only.** Removing or renaming an export is a MAJOR bump. If a change forces every consumer to release together, it was the wrong change — see the platform architecture's §5.

---

## Development

```bash
npm install
npm run build     # ng-packagr → dist/design-system
npm run pack      # → .tgz for local consumption testing
```

Consume the local build from another project:

```bash
npm install ../mc-design-system/dist/design-system
```

## Releasing

Publishing is CI-only, on tag:

```bash
npm version minor      # or patch / major — semver is enforced by review, not tooling
git push --follow-tags
```

The `publish` workflow builds and pushes to GitHub Packages. Never publish from a laptop; the tag is the audit trail.
