# GitHub Copilot Instructions for SBOX: Games

## Project Overview

**SBOX: Games** is a React-based browser game hub featuring instant-play mini-games with no downloads or sign-ups required. Built with Vite, React Router, Framer Motion, and Tailwind CSS.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| **Framework** | React 18+ with JSX |
| **Build Tool** | Vite |
| **Routing** | React Router v6 (`BrowserRouter`) |
| **Styling** | Tailwind CSS + Custom CSS (`index.css`, `App.css`) |
| **Animation** | Framer Motion |
| **Icons** | Lucide React |
| **State** | React hooks + localStorage for persistence |
| **Code Splitting** | `React.lazy()` via `GameRegistry.jsx` |

---

## Project Structure

```
src/
├── components/           # Reusable UI components
│   ├── Confetti/        # Celebration effects
│   ├── GameCard/        # Game card with SVG decorations
│   ├── GameLoading/     # Game loading spinner
│   ├── LoadingScreen/   # Initial app loading
│   └── Navbar/          # Site navigation header
├── data/
│   └── games.json       # Game metadata (id, title, description, category, thumbnail)
├── games/               # Individual game implementations
│   ├── GameRegistry.jsx # Lazy-loaded game component mapping
│   └── Game[N]/         # Each game in its own folder
├── hooks/               # Custom React hooks
│   ├── useGameSearch.js # Search/filter logic
│   └── useLocalStorage.js # Persistent state
├── pages/               # Route pages
│   ├── LandingPage.jsx  # Hero landing (/)
│   ├── GameLibrary.jsx  # Game grid (/games)
│   ├── GameInfoPage.jsx # Game details (/game/:id)
│   ├── PlayPage.jsx     # Game player (/play/:id)
│   └── Leaderboard.jsx  # High scores (/leaderboard)
├── utils/               # Helper functions
│   ├── animations.js    # Animation utilities
│   ├── badges.js        # Achievement system
│   ├── localStorageHelpers.js
│   └── recentlyPlayed.js
├── App.jsx              # Root component with routes
├── App.css              # Component-specific styles
├── index.css            # Global styles, animations, utilities
└── main.jsx             # Entry point
```

---

## Design System

### Color Palette

```css
/* Primary Background */
--bg-primary: #0a0a0f        /* Deep dark */
--bg-secondary: #12121a      /* Card surfaces */
--bg-elevated: #1a1a24       /* Elevated elements */

/* Accent Colors */
--accent-primary: #6366f1    /* Indigo - primary actions */
--accent-secondary: #8b5cf6  /* Purple - secondary accent */
--accent-cyan: #06b6d4       /* Cyan - highlights */

/* Text */
--text-primary: #ffffff
--text-secondary: #a1a1aa    /* Muted text */
--text-tertiary: #71717a     /* Very muted */

/* Borders */
--border-subtle: rgba(255, 255, 255, 0.06)
--border-hover: rgba(255, 255, 255, 0.12)
```

### Typography

- **Font Family**: Inter (weights: 400, 500, 600, 700, 800)
- **Headings**: Bold (700-800), white
- **Body**: Regular (400-500), slightly muted
- **Small/Labels**: Medium (500), uppercase for tags

### Spacing Scale

```
4px, 8px, 12px, 16px, 24px, 32px, 48px, 64px
```

### Border Radius

```
--radius-sm: 6px   (buttons, tags)
--radius-md: 12px  (cards)
--radius-lg: 16px  (modals, large cards)
--radius-full: 9999px (pills)
```

---

## Coding Conventions

### React Components

```jsx
// Prefer functional components with hooks
const ComponentName = ({ prop1, prop2 }) => {
  const [state, setState] = useState(initialValue);
  
  // Effects at the top
  useEffect(() => {
    // ...
  }, [dependencies]);

  // Event handlers
  const handleClick = () => { /* ... */ };

  return (
    <div className="component-class">
      {/* JSX */}
    </div>
  );
};

export default ComponentName;
```

### Styling Approach

1. **Prefer inline styles** for component-specific one-off styles
2. **Use Tailwind classes** for utility styling
3. **Use CSS classes** in `index.css` for reusable patterns
4. **Use CSS variables** for theming

```jsx
// Good: Inline for unique styles
<div style={{ background: 'rgba(10,10,15,0.95)', padding: 16 }}>

// Good: Tailwind for utilities
<div className="flex items-center gap-4">

// Good: Custom class for reusable patterns
<div className="game-card accent-glow">
```

### Animation Guidelines

- Use **Framer Motion** for complex animations
- Use **CSS keyframes** for simple looping animations
- Always respect `prefers-reduced-motion`
- Keep idle animations subtle (opacity, small transforms)
- Hover animations can be more dramatic

```jsx
// Framer Motion pattern
<motion.div
  initial={{ opacity: 0, y: 10 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.3 }}
  whileHover={{ scale: 1.02 }}
>
```

### localStorage Keys

```
highScore:{gameId}     - Game high scores
favorites              - Array of favorite game IDs
recentlyPlayed         - Recently played games
{gameId}State          - Saved game state
badges                 - Earned achievements
```

---

## Component Patterns

### GameCard Decorations

Each game has an SVG decoration in `GameCard.jsx`. Pattern:

```jsx
case 'game-id':
  return (
    <motion.svg viewBox="0 0 300 180">
      <motion.element
        animate={isHovered 
          ? { /* hover animation */ }
          : { /* idle animation */ }
        }
        transition={{ duration: isHovered ? 0.5 : 3, repeat: Infinity }}
      />
    </motion.svg>
  );
```

### Adding a New Game

1. Create folder `src/games/GameN/GameName.jsx`
2. Add entry to `src/data/games.json`
3. Add lazy import in `src/games/GameRegistry.jsx`
4. Add decoration case in `GameCard.jsx` (optional)

---

## File Naming

- Components: `PascalCase.jsx`
- Hooks: `camelCase.js` (prefix with `use`)
- Utils: `camelCase.js`
- CSS: `kebab-case.css` or `PascalCase.css` for component CSS

---

## Performance Guidelines

1. Use `React.lazy()` for game components
2. Optimize images (WebP preferred, max 200KB)
3. Keep bundle size minimal
4. Avoid heavy dependencies
5. Use CSS transforms over layout properties for animations

---

## Accessibility

1. All interactive elements must be keyboard accessible
2. Use semantic HTML (`<nav>`, `<main>`, `<button>`)
3. Provide `aria-label` for icon-only buttons
4. Ensure color contrast meets WCAG AA
5. Respect `prefers-reduced-motion`

---

## Common Tasks

### Adding a CSS animation

```css
/* In index.css */
@keyframes animation-name {
  0% { /* start */ }
  100% { /* end */ }
}

.element {
  animation: animation-name 2s ease-in-out infinite;
}

@media (prefers-reduced-motion: reduce) {
  .element { animation: none !important; }
}
```

### Creating a new page

```jsx
// 1. Create src/pages/NewPage.jsx
const NewPage = () => {
  return (
    <div className="container" style={{ padding: '32px 24px' }}>
      <h1>Page Title</h1>
    </div>
  );
};

export default NewPage;

// 2. Add route in App.jsx
<Route path="/new-path" element={<NewPage />} />
```

---

## Don'ts

- ❌ Don't use `class` components
- ❌ Don't modify game logic unless specifically asked
- ❌ Don't add heavy dependencies without discussion
- ❌ Don't use deprecated React patterns
- ❌ Don't hardcode colors - use CSS variables
- ❌ Don't forget to handle loading/error states

---

## Assets

- **Logo**: `/SBOXGAME.png` (use for branding)
- **Favicon**: `/SBOXGAME.png`
- **Game Thumbnails**: `src/assets/` or external URLs in games.json

---

## Testing Changes

```bash
npm run dev      # Development server
npm run build    # Production build
npm run preview  # Preview production build
```
