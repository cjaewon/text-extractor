# Design System

Minimal, consistent UI components for form-based interfaces.

---

## Quick Start

```html
<link rel="stylesheet" href="styles.css" />
```

---

## Components

### Section

Collapsible content blocks with header.

```html
<div class="section">
  <div class="section__header">
    <h2 class="section__title">[0] 설정</h2>
    <span class="section__toggle">접기</span>
  </div>
  <div class="section__body">
    <!-- content -->
  </div>
</div>
```

---

### Input

```html
<!-- Basic -->
<input type="text" class="input" placeholder="Enter value" />

<!-- Number (right aligned) -->
<input type="number" class="input input--number" value="0.25" />

<!-- Masked (password style) -->
<input type="password" class="input input--masked" />

<!-- With label -->
<div class="group--field">
  <label class="group--field__label">API Key</label>
  <input type="text" class="input" />
</div>
```

---

### Textarea

```html
<textarea class="textarea" placeholder="Enter text..."></textarea>
```

---

### Button

```html
<!-- Default -->
<button class="btn">Click me</button>

<!-- Selected (dark with stripes) -->
<button class="btn btn--selected">Selected</button>

<!-- Primary (blue) -->
<button class="btn btn--primary">Save</button>

<!-- Small -->
<button class="btn btn--sm">Small</button>

<!-- With icon -->
<button class="btn">
  <span class="btn__icon">+</span>
  <span>Add</span>
</button>
```

---

### Button Group

Connected buttons for toggle groups.

```html
<div class="group group--connected">
  <button class="btn btn--selected">OpenAI</button>
  <button class="btn">Anthropic</button>
  <button class="btn">Gemini</button>
</div>
```

---

### Box

```html
<!-- Standard -->
<div class="box">
  <div class="box__header">
    <span class="box__title">Title</span>
  </div>
  Content here
</div>

<!-- Dotted (for nested content) -->
<div class="box box--dotted">Secondary content</div>

<!-- Dotted inner box inside section -->
<div class="box--dotted-inner">
  <div class="grid grid--2">
    <!-- form fields -->
  </div>
</div>
```

---

### Grid

```html
<!-- 2 columns -->
<div class="grid grid--2">
  <div>Column 1</div>
  <div>Column 2</div>
</div>

<!-- 3 columns -->
<div class="grid grid--3">...</div>

<!-- 4 columns -->
<div class="grid grid--4">...</div>
```

---

## Layout Patterns

### Form Layout

```html
<div class="section">
  <div class="section__header">
    <h2 class="section__title">Settings</h2>
  </div>
  <div class="section__body">
    <div class="stack stack--lg">
      <!-- Row of fields -->
      <div class="grid grid--2">
        <div class="group--field">
          <label class="group--field__label">Base URL</label>
          <input type="text" class="input" />
        </div>
        <div class="group--field">
          <label class="group--field__label">API Key</label>
          <input type="password" class="input input--masked" />
        </div>
      </div>

      <!-- Button row -->
      <div class="group group--connected">
        <button class="btn btn--selected">Option 1</button>
        <button class="btn">Option 2</button>
        <button class="btn">Option 3</button>
      </div>
    </div>
  </div>
</div>
```

### Nested Dotted Box

Use for grouping related inputs inside a section:

```html
<div class="section__body">
  <div class="box--dotted-inner">
    <div class="box__header">
      <span class="box__title">Model Pricing</span>
    </div>
    <div class="grid grid--2">
      <!-- inputs -->
    </div>
  </div>
</div>
```

---

## Helper Classes

```html
<span class="text-muted">Muted text</span>
<span class="text-secondary">Secondary text</span>
<code class="text-mono">Monospace</code>
<a href="#" class="link">Link</a>
<hr class="divider" />

<!-- Vertical spacing -->
<div class="stack">
  <!-- gap: 0.75rem -->
  <div class="stack--sm">
    <!-- gap: 0.5rem -->
    <div class="stack--lg"><!-- gap: 1rem --></div>
  </div>
</div>
```

---

## Common Patterns

### Toggle Button Group

Only one button should have `btn--selected`:

```html
<div class="group group--connected">
  <button class="btn btn--selected">English</button>
  <button class="btn">Korean</button>
  <button class="btn">Japanese</button>
</div>
```

### Action Row

```html
<div style="display: flex; justify-content: space-between;">
  <div class="group group--connected">
    <button class="btn">Option A</button>
    <button class="btn">Option B</button>
  </div>
  <button class="btn">Action</button>
</div>
```

---

## CSS Variables

Override in your CSS to customize:

```css
:root {
  --color-accent: #3b82f6;
  --color-selected-bg: #1f2937;
  --border-radius: 4px;
  --space-md: 0.75rem;
}
```
