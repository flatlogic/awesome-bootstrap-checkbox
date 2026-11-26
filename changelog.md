# Changelog

## [3.0.0] - 26/11/2026

### Updated

- Unified the Bootstrap 3 checkbox and radio classes and the Bootstrap 4/5 ABC classes in one standalone stylesheet.
- Replaced the default icon font with CSS checkmarks. Added custom properties for accents, sizes and focus rings while retaining the Sass and Less entry points.
- Rebuilt the responsive playground with working controls, color previews, a mixed-selection example, and copyable markup. The historical demo address links to the new playground.
- Removed the checked-in jQuery 2.1.1 and Bootstrap 3.3.2 distributions and obsolete demo dependencies. Added a locked build and browser regression tests.

### Fixed

- Preserved visible checked and mixed states in forced-colors mode, keyboard focus, disabled fieldsets and native form behavior.
- Improved support for right-to-left layouts, label-free controls with accessible names, and reduced motion.

### Migration

- Use a current Chromium, Firefox or Safari browser. Themes that customized label pseudo-elements can switch to the wrapper's CSS custom properties. See the setup and migration examples in the README.
