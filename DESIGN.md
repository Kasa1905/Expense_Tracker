# Design & Implementation Document

## 1. Overview
This Expense Tracker is built as a single-page application (SPA) without any client-side routing libraries. The state is managed centrally in JavaScript and synchronized with the DOM and `localStorage`.

## 2. Design Decisions

### UI/UX
- **Color Palette**: Chosen a "Slate & Indigo" theme for a clean, corporate financial look.
    - Green (`#10b981`) represents Income/Positive.
    - Red (`#ef4444`) represents Expense/Negative.
- **Card Layout**: Used a "Card" metaphor for the main sections (Summary, Input, List) to visually group related content on a light gray background.
- **Typography**: Inter font is used for its high legibility on screens.
- **Feedback**: Added a "Toast" notification system to acknowledge user actions (Add/Delete), which is a common pattern in professional apps.

### Code Architecture
- **State-Driven Rendering**: The `transactions` array is the single source of truth. The UI is re-rendered (`renderList()`, `updateValues()`) whenever this state changes. This mimics React-like behavior in vanilla JS.
- **Event Delegation**: While direct listeners are used for simplicity in this scope, the structure allows for easy refactoring to delegation for the list items.
- **Safety**: `escapeHtml` is a simple utility to prevent XSS when rendering user descriptions.

## 3. Data Persistence
- **LocalStorage**: We use `localStorage` with `JSON.stringify`/`JSON.parse`.
- **Validation**: We defensively parse the JSON to prevent the app from crashing if the data is corrupted.

## 4. Responsiveness
- **CSS Grid**: Used for the main content layout. On Desktop, it's a 2-column layout. On Mobile, it seamlessly stacks to a single column using a media query breakpoint at 768px.
