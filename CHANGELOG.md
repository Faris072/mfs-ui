# Changelog

All notable changes to this project will be documented in this file.

## [1.7.0] - 2026-12-11

### Added
- Modular ESM tree-shaking (`preserveModules: true`, `cssCodeSplit: true`) with dual-pass UMD build (`vite.lib.umd.config.ts`, `src/lib/full.ts`), per-theme CSS exports (`@mfs-atomic/ui/themes/*.css`), subpath exports (`./components/*`, `./composables/*`, `./directives/*`, `./resolver`), `MfsUiResolver` (`src/lib/resolver.ts`), and opt-in `loadTheme()` in `useTheme.ts`.

### Changed
- Wrapped `base.css`, `utilities.css`, `index.css`, and all 21 theme stylesheets in CSS `@layer` (`mfs-base`, `mfs-theme`, `mfs-utilities`, `mfs-components`) for cascade safety; added `"sideEffects": ["*.css"]` in `package.json`.

## [1.6.0] - 2026-12-11

### Added
- Cursor pagination support (`mode="cursor"`, `hasPrev`, `hasMore`, `prevLabel`/`nextLabel`, `#prev`/`#next` slots, `prev`/`next`/`cursor-change`/`update:rowsPerPage` events) on `Pagination` and `DataTable` (`paginationMode="cursor"` without row slicing).
- Exported `PaginationMode`, `PaginationCursorDirection`, and `PaginationCursorChangePayload` types.
- Vitest unit tests (`CursorPagination.spec.ts`) and cursor pagination demos.

### Changed
- Updated default `rowsPerPageOptions` / `perPageOptions` to `[10, 25, 50, 100]` on `DataTable` and `Pagination`.
- Replaced native `<select>` in `Pagination` with themed `<Select>` component and centered `.pagination__input`.

### Fixed
- Dynamic overlay `z-index` stacking (`10001..10039`) across `Drawer`, `Modal`, and `Image` preview so nested modals/previews stack above `Drawer`.

## [1.5.0] - 2026-12-07

### Added
- `Loader` component with 17 CSS-only multi-theme shapes (`dots`, `bars`, `pulse`, `ring`, `dual-ring`, `bounce`, `wave`, `orbit`, `grid`, `ripple`, `square-spin`, `cube`, `dots-circle`, `newton`, `dash`, `diamond`, `hourglass`), `size`/`variant`/`label` props, and `prefers-reduced-motion` support.
- Library export (`Loader`, `LoaderType`), documentation entries, and interactive demo.

### Fixed
- Active, checked, and filled state background and text contrast clashes in `liquid-glass`, `y2k-chrome`, and `3d-glassmorphism` across `src/lib/themes/utilities.css` (`.mfs-bg-*` using `background:` shorthand) and 12 components (`Pagination`, `ToggleButton`, `Checkbox`, `RadioButton`, `Steps`, `Tabs`, `Navbar`, `ProgressBar`, `Switch`, `MeterGroup`, `Password`, `Splitter`).
- `Popover` / `useFloatingOverlay` placement positioning (`top`, `bottom`, `left`, `right`) with overflow flipping and viewport clamping.
