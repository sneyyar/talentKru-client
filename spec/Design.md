---
name: TalentKru Intelligence
colors:
  surface: '#fbf9f9'
  surface-dim: '#dcd9da'
  surface-bright: '#fbf9f9'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3f4'
  surface-container: '#f0edee'
  surface-container-high: '#eae7e8'
  surface-container-highest: '#e4e2e3'
  on-surface: '#1b1b1c'
  on-surface-variant: '#45464c'
  inverse-surface: '#303031'
  inverse-on-surface: '#f3f0f1'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#545c72'
  on-primary: '#ffffff'
  primary-container: '#6c748b'
  on-primary-container: '#fefcff'
  inverse-primary: '#bec6e0'
  secondary: '#5b5e68'
  on-secondary: '#ffffff'
  secondary-container: '#dddfea'
  on-secondary-container: '#5f626c'
  tertiary: '#6e5938'
  on-tertiary: '#ffffff'
  tertiary-container: '#88714f'
  on-tertiary-container: '#fffbff'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fc'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3e465b'
  secondary-fixed: '#e0e2ed'
  secondary-fixed-dim: '#c4c6d1'
  on-secondary-fixed: '#181c24'
  on-secondary-fixed-variant: '#434750'
  tertiary-fixed: '#fcdeb5'
  tertiary-fixed-dim: '#dec29a'
  on-tertiary-fixed: '#271901'
  on-tertiary-fixed-variant: '#574425'
  background: '#fbf9f9'
  on-background: '#1b1b1c'
  surface-variant: '#e4e2e3'
typography:
  display-lg:
    fontFamily: Manrope
    fontSize: 32px
    fontWeight: '800'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Manrope
    fontSize: 24px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Manrope
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  body-lg:
    fontFamily: Manrope
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Manrope
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-md:
    fontFamily: Manrope
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
  label-sm:
    fontFamily: Manrope
    fontSize: 11px
    fontWeight: '500'
    lineHeight: 14px
  display-lg-mobile:
    fontFamily: Manrope
    fontSize: 28px
    fontWeight: '800'
    lineHeight: 34px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  gutter: 16px
  margin-mobile: 16px
  margin-desktop: 48px
---

## Brand & Style
The design system is engineered for high-stakes B2B recruitment, where clarity and speed are paramount. The personality is authoritative, intelligent, and unobtrusive—positioning the AI as a precision tool rather than a novelty.

The aesthetic follows a **Minimalist** approach with **High-Contrast** accents. By utilizing heavy whitespace and a strict adherence to a grid, the interface reduces the cognitive load associated with dense candidate data. The emotional response is one of total control and reliability, ensuring that recruiters feel confident in the AI-driven decisions surfaced by the platform.

## Colors
The palette is anchored by a **Muted Steel Blue (#6F778E)** to establish immediate professional trust and a sophisticated, contemporary presence.

- **Primary (Steel Blue):** Used for global navigation, primary actions, and high-level headings.
- **Secondary (Cool Grey):** Used for supporting elements and distinguishing manual data states from automated insights.
- **Tertiary (Obsidian):** A high-contrast deep tone used for "MatchScores" and critical success metrics.
- **Neutral (Slate Grey):** A range of greys used for secondary text, borders, and UI scaffolding to maintain a clean, "paper" feel.

## Typography
**Manrope** is used across all levels to leverage its modern, geometric construction which excels in data-heavy environments.

The system utilizes a tight hierarchy:
- **Headlines:** Use Bold (700) and ExtraBold (800) weights with slight negative letter-spacing to create a "locked-in" professional look.
- **Data Labels:** Small, semi-bold, and uppercase labels are used for table headers and metadata to ensure they are distinguishable from candidate content.
- **Body:** Regular (400) weight is used for descriptions and notes, prioritizing legibility and horizontal scanning.

## Layout & Spacing
This design system employs a **Fluid Grid** with a mobile-first philosophy.

- **Mobile:** A 4-column grid with 16px margins. Components are largely stacked vertically to optimize for one-handed scrolling through talent feeds.
- **Desktop:** A 12-column grid. The layout shifts to a "Master-Detail" view, where a list of candidates sits on the left (4 columns) and the AI deep-analysis profile occupies the right (8 columns).
- **Spacing Rhythm:** All dimensions follow a 4px baseline. Use 16px (md) for standard padding within cards and 24px (lg) for section vertical spacing.

## Elevation & Depth
To maintain the minimalist B2B aesthetic, this system avoids heavy shadows. Instead, it uses **Tonal Layers** and **Low-contrast Outlines**.

- **Surface Level 0:** The main application background.
- **Surface Level 1:** Cards and containers use a 1px solid border (#787778).
- **Surface Level 2 (Active):** Only when an element is "Active" or "Focused" is a soft shadow applied to suggest a slight lift.
- **AI Tonal Layer:** AI-generated insight panels use a very subtle secondary tint as a background fill to visually separate them from manual user inputs.

## Shapes
The design system uses a **Soft (1)** roundedness profile. This 4px (0.25rem) radius provides a modern touch without appearing overly "consumer-grade" or playful.

- **Buttons & Inputs:** 4px radius.
- **Cards & Modals:** 8px (rounded-lg) for a more structured container feel.
- **MatchScore Badges:** These are the exception, utilizing a "Pill" shape to distinguish them as high-priority data points.

## Components
- **Buttons:** Primary buttons are Solid Steel Blue (#6F778E). Secondary buttons use a Slate border with no fill.
- **Cards:** White background, 1px Neutral border, 8px corner radius. No shadow unless hovered.
- **MatchScore Indicator:** A circular or pill-shaped component using the Tertiary Obsidian color. The text must be Bold for instant recognition.
- **AI Processing States:** Use a pulsing Secondary "shimmer" effect on text skeletons to indicate the AI is generating insights.
- **Input Fields:** Minimalist design with a 1px border. On focus, the border thickens to 2px Primary Steel Blue.
- **Progress Indicators:** Slim, 4px tall bars. Regular progress uses Primary; AI-analysis progress uses the Secondary grey tone.
- **Chips:** Small, 4px rounded tags for skills and keywords, using a light Neutral background with dark Slate text.
