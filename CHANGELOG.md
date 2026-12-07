# Changelog

All notable changes to this project will be documented in this file.

## [1.5.0] - 2026-12-07

### Added
- `Loader` component with 17 CSS-only multi-theme shapes (`dots`, `bars`, `pulse`, `ring`, `dual-ring`, `bounce`, `wave`, `orbit`, `grid`, `ripple`, `square-spin`, `cube`, `dots-circle`, `newton`, `dash`, `diamond`, `hourglass`), `size`/`variant`/`label` props, and `prefers-reduced-motion` support.
- Library export (`Loader`, `LoaderType`), documentation entries, and interactive demo.

### Fixed
- Active, checked, and filled state background and text contrast clashes in `liquid-glass`, `y2k-chrome`, and `3d-glassmorphism` across `src/lib/themes/utilities.css` (`.mfs-bg-*` using `background:` shorthand) and 12 components (`Pagination`, `ToggleButton`, `Checkbox`, `RadioButton`, `Steps`, `Tabs`, `Navbar`, `ProgressBar`, `Switch`, `MeterGroup`, `Password`, `Splitter`).
- `Popover` / `useFloatingOverlay` placement positioning (`top`, `bottom`, `left`, `right`) with overflow flipping and viewport clamping.
