<p align="left">
  <img src="icons/sirna.svg" alt="sirna." width="132" />
</p>

# sirna. — storefront web application

A minimalist, zero-build e-commerce storefront for the independent clothing label **sirna.** Built with semantic HTML5, modular CSS3, and vanilla ES6+ JavaScript, engineered for crisp typographic hierarchy, fluid motion, and persistent client-side shopping workflows.

> *"sirna is a movement from pure dedication to fashion. we exist to erase the old version of yourself and rebuild anew—sharper, truer, better. sirna is not just clothing. it is the shift."*

![HTML5](https://img.shields.io/badge/HTML5-111111?style=flat-square&logo=html5&logoColor=FAFAFA)
![CSS3](https://img.shields.io/badge/CSS3-111111?style=flat-square&logo=css3&logoColor=FAFAFA)
![JavaScript](https://img.shields.io/badge/JavaScript_ES6+-111111?style=flat-square&logo=javascript&logoColor=FAFAFA)
![Lenis](https://img.shields.io/badge/Smooth_Scroll-Lenis-111111?style=flat-square)
![Architecture](https://img.shields.io/badge/Build-Zero_Dependency-111111?style=flat-square)

---

## Overview

This repository contains the complete multi-page frontend implementation of the **sirna.** storefront, designed around a `1440x1024` desktop reference with responsive tablet and mobile breakpoints. Rather than relying on heavy frontend frameworks or build pipelines, the codebase separates layout shells, page-specific stylesheets, domain data, state persistence, and motion controllers into clean, maintainable modules.

---

## Design System

The interface follows a strict monochrome editorial language:

| Token | Value | Usage |
| --- | --- | --- |
| `--bg` | `#FAFAFA` | Primary page canvas |
| `--surface` | `#FFFFFF` | Modals, slide-over drawers, search shell |
| `--card-bg` | `#EFEFEF` | Product cards and flat-lay image frames |
| `--text` | `#111111` | Primary ink, borders, solid CTAs |
| `--muted` | `#6B6B6B` | Secondary labels, shipping metadata, captions |
| Font Family | `Geist` | Loaded via Google Fonts (`300`–`600`) |
| Letter Spacing | `-0.04em` | Global tight editorial tracking |
| Geometry | `0px` radius, `none` shadow | Sharp architectural edges across all components |
| Casing | `lowercase` | Site-wide identity (standard casing preserved in Checkout) |

---

## Features

### Storefront & Discovery
- **Interactive Landing Intro (`index.html`)**: Smooth logo fade-in on load; hovering reveals staggered architectural guide lines anchored to the exact glyph boundaries of `sirna.svg`, transitioning the wordmark from solid to vector outline with subtle zoom.
- **Editorial Homepage (`home.html`)**: Full-viewport hero framed with scroll-down cue, edge-to-edge infinite marquee tagline (pauses on hover), and an 8-item responsive product catalog with staggered fade-in-up reveals.
- **Live Search Overlay**: Real-time catalog filtering by product name, description, or category, paired with inertia-smoothed horizontal scrolling (mouse wheel + click-and-drag momentum) and removable recent search tags.

### Product Experience (`product.html`)
- **Single Dynamic Route**: Renders all 8 catalog items via query parameters (`product.html?id=<slug>`), defaulting to `fana-shirt`.
- **Adaptive Sizing**: Supports letter sizing (`S`, `M`, `L`, `XL`) for tops and waist sizing (`30`, `32`, `34`, `36`) for bottoms, complete with fade-in-down size selector animation and dynamic measurement size-chart modal.
- **Sticky Editorial Layout**: Vertical flat-lay + lookbook gallery (`485px` width, `32px` gap) paired with a sticky purchase & specification column.

### Cart, Checkout & Account
- **Slide-Over Cart Drawer**: Synchronized navbar badge count, live line-item quantity stepper, item removal, and subtotal calculation with smooth slide-in/slide-out transitions.
- **Complete Checkout Flow (`checkout.html`)**: Floating-label shrink inputs, default-address auto-fill toggle, shipping method selector (`J&T - EZ`, `SiCepat - Regular`, `JNE - Regular`), payment selection (`PayPal`, `QRIS`, `Midtrans`), promo code support (`SIRNA10` / `SHIFT` for 10% off), and instant order persistence.
- **Authentication & Account Dashboard (`login.html`, `account.html`)**: Sign in, registration, forgot-password modal with animated arrow loading states and toast feedback, profile editing, password update, address book management, and order history tracking.
- **Live Support Widget**: Floating chat interface with quick automated responses for sizing and shipping inquiries.

### Motion & Micro-Interactions (`js/effects.js`)
- **Lenis Smooth Scroll** with automatic scroll locking when overlays/drawers are active.
- **GPU-Composited Custom Cursor Follower** (`mix-blend-mode: difference`) on desktop fine-pointer devices, hiding the native OS cursor cleanly and scaling over interactive targets.
- **IntersectionObserver Reveals** for masked text slide-ups and staggered grid entries, with `prefers-reduced-motion` support.

---

## Project Structure

```text
Sirna/
├── .gitignore
├── README.md
├── index.html          # Architectural landing intro
├── home.html           # Hero banner, marquee, and 8-item shop catalog
├── product.html        # Dynamic product detail page (?id=<slug>)
├── about.html          # Brand manifesto page
├── checkout.html       # Delivery, shipping, payment, and order summary
├── login.html          # Sign in, create account, and reset password flow
├── account.html        # Profile, order history, and address management
├── css/
│   ├── base.css        # Design tokens, reset, floating labels, buttons, modals, cursor
│   ├── layout.css      # Fixed blurred navbar, mobile drawer, search, cart drawer, live chat
│   ├── landing.css     # Landing page intro fade and hover wireframe guide lines
│   ├── home.css        # Hero framing, marquee band, catalog grid
│   ├── product.css     # 1440px desktop product layout, size dropdown, size chart table
│   ├── about.css       # About page layout and background framing
│   ├── checkout.css    # Two-column checkout layout and radio groups
│   └── account.css     # Auth views and two-column account dashboard
├── js/
│   ├── data.js         # Product catalog, size charts, shipping rates, defaults
│   ├── store.js        # localStorage state management and event broadcasting
│   ├── ui.js           # Shared navbar shell, cart drawer, search overlay, chat, toasts
│   ├── effects.js      # Lenis smooth scroll, custom cursor, scroll & text reveals
│   ├── landing.js      # Landing click transition and navbar slide-in trigger
│   ├── home.js         # Catalog grid renderer and scroll cue handler
│   ├── product.js      # Product detail binding, size selector, cart/checkout actions
│   ├── about.js        # About page shell mount
│   ├── checkout.js     # Delivery binding, shipping/discount calculation, order placement
│   ├── auth.js         # Login, registration, and password reset controller
│   └── account.js      # Account route guard, profile/address modals, order history view
├── icons/
│   ├── sirna.svg       # Brand wordmark
│   ├── arrow.svg       # Directional indicator
│   ├── arrow loading.svg # Button submission loading state
│   └── chat.svg        # Support chat trigger icon
└── images/
    ├── landingpage.png # Homepage hero visual
    ├── about.png       # About page background artwork
    ├── payment-*.svg   # Checkout payment provider badges (BNI, GoPay, PayPal, QRIS)
    └── *-flat.png / *-model-*.jpg # Transparent PNG flat-lays & editorial lookbook photos
```

---

## State Management

Application state is persisted client-side under `localStorage` key `sirna_web_state_v2` via [js/store.js](js/store.js) and synchronized across UI components using the custom `sirna:state-change` window event.

- **Clean Initial State**: Starts with an empty cart, logged-out session, empty address book, empty order history, and default product quantity of `1`.
- **Demo Discount Codes**: Enter `SIRNA10` or `SHIFT` at checkout to apply a 10% subtotal discount.
- **Resetting State**: Clear `sirna_web_state_v2` in browser DevTools (`Application > Local Storage`) to restore the fresh initial state.

---

## Getting Started

Because the project uses zero build tools, you can run it locally in seconds.

### 1. Clone the repository

```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd <your-repo-name>
```

### 2. Run locally

Option A — **VS Code Live Server** (recommended):
Open the folder in VS Code, right-click `index.html`, and select **Open with Live Server**.

Option B — **Python HTTP Server**:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

Option C — **Direct File Open**:
Open `index.html` directly in any modern Chromium, Firefox, or Safari browser.

---

## Deployment

This project is static-host ready and can be deployed directly from the repository root with zero configuration:

- **GitHub Pages**: `Settings` → `Pages` → Source: `Deploy from a branch` → Branch: `main` (`/ (root)`).
- **Vercel / Netlify**: Import the repository and leave Build Command empty with Output Directory set to `.` (root).

> **Note:** Asset paths (`images/` and `icons/`) are lowercase and case-sensitive for Linux-based static hosting environments.

---

## Browser Support

Tested for modern evergreen browsers supporting CSS Grid, `backdrop-filter`, `scrollbar-gutter`, `IntersectionObserver`, and ES6+ (`Chrome`, `Edge`, `Firefox`, `Safari`). Custom cursor effects automatically disable on touch devices via `@media (hover: hover) and (pointer: fine)`.

---

## Image Credits

Product stock & lookbook photography used for concept demonstration is credited to their respective original brands:

- **reude** — `tee white`, `tee black`, `longsleeve white`, `longsleeve black`, `nirwana pleated pants`
- **amigos de nimes** — `senja wide jeans`
- **roomforair** — `fana shirt`, `relik shirt`

---

## License

`sirna © 2026. all right reserved.`
