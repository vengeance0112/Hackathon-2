# Design Guidelines: Student Mental Health Risk Prediction Dashboard

## Design Approach
**System-Based with Healthcare Aesthetics**: This dashboard combines the clarity of Material Design with the calming, professional aesthetics of healthcare applications. The interface must balance serious medical/psychological content with approachability.

**Reference Inspiration**: Modern healthcare dashboards (e.g., patient portals), mental health apps (Calm, Headspace), and data analytics platforms (Tableau, Google Analytics).

## Core Design Principles

### Typography
- **Primary Font**: Inter or Poppins (Google Fonts via CDN)
- **Headers**: 600-700 weight, ranging from text-4xl (hero) to text-xl (section headers)
- **Body**: 400 weight, text-base (16px) for readability
- **Form Labels**: 500 weight, text-sm with subtle text-gray-700
- **Data/Numbers**: 700 weight, larger sizing for emphasis

### Layout System
- **Spacing Units**: Tailwind units of 2, 4, 6, 8, 12, 16, 20, 24 (focus on 4, 8, 16, 24 for consistency)
- **Container**: max-w-7xl for main content, max-w-4xl for form pages
- **Grid**: 12-column responsive grid for form organization
- **Card Padding**: p-6 on mobile, p-8 on desktop
- **Section Spacing**: py-12 on mobile, py-20 on desktop

## Page-Specific Layouts

### Page 1: Home/Overview
**Layout**: Single-page marketing/landing approach
- **Hero Section**: Full-width with calming gradient background, centered content
  - Large headline: "Student Mental Health Risk Prediction Dashboard"
  - Subtitle explaining the purpose (2-3 sentences)
  - Prominent CTA button: "Start Prediction"
  - Supporting statistics or trust indicators
  
- **What It Does Section**: 3-column grid on desktop, stacked on mobile
  - Feature cards with icons explaining model capabilities
  - Each card: icon + title + 2-3 line description
  
- **How It Works Section**: Horizontal step-by-step flow (timeline/process)
  - 4 steps showing ML pipeline visually
  - Step numbers, icons, short descriptions
  
- **Technical Details Section**: 2-column layout
  - Left: Input categories overview
  - Right: Model methodology brief

### Page 2: User Input Form & Prediction
**Layout**: Structured form wizard aesthetic

- **Progress Indicator**: Top of page showing form sections
  
- **Form Organization** (multi-section accordion or tabbed):
  1. **Numerical Inputs Section**: 2-column grid
     - Clear labels, number inputs with validation
     - Unit indicators (hours, years)
  
  2. **Categorical Sections**: Single column, grouped visually
     - Radio button groups with clear visual selection states
     - Gender, Academic Level, Talk To, Openness grouped separately
  
  3. **Rating Scales**: Slider or dropdown interface
     - 6 rating categories (1-5 scale)
     - Visual representation of selection (filled circles or progress bar)
     - Labels explaining low vs high values
  
- **Prediction Display**: Card-based results section
  - Large risk score display (Low/Medium/High with color coding)
  - Confidence meter or percentage
  - Contextual explanation paragraph
  - Visual indicator (gauge chart or progress ring)

### Page 3: Visual Analytics
**Layout**: Dashboard grid layout
- **4-column grid on desktop, 2 on tablet, 1 on mobile**
- Each visualization in elevated cards (shadow-md)
- Visualization types:
  - Feature importance horizontal bar chart
  - Radar chart (mental health profile)
  - Comparison bar chart (user vs population mean)
  - Feature weighting heatmap

## Component Library

### Navigation
- **Top navbar**: Sticky, shadow-sm, 3 navigation links (Home, Predict, Analytics)
- Logo/title left, nav center or right
- Mobile: Hamburger menu

### Buttons
- **Primary**: Rounded corners (rounded-lg), medium padding (px-8 py-3)
- **CTA**: Larger sizing, prominent placement
- Blurred backgrounds when over images (backdrop-blur-sm bg-white/30)

### Form Elements
- **Input Fields**: Rounded (rounded-md), border focus states with ring
- **Radio Buttons**: Custom styled with checkmarks, larger touch targets
- **Dropdowns**: Clean Material-style selects
- **Tooltips**: Small info icons (i) next to labels, hover reveals explanation

### Cards
- **Base**: Rounded-xl, shadow-md on hover shadow-lg transition
- **Padding**: p-6 to p-8
- **Border**: Subtle border or pure shadow elevation

### Data Visualization Cards
- **Full-width within grid columns**
- Title + subtitle in card header
- Visualization centered in card body
- Clean axes, readable labels, subtle gridlines

## Accessibility
- Form inputs with proper labels and ARIA attributes
- Keyboard navigation throughout
- Focus states clearly visible (ring-2 ring-blue-500)
- Error messages inline with red text/borders
- Sufficient contrast ratios (WCAG AA minimum)

## Images
**Hero Section**: Background gradient overlay or abstract geometric pattern representing mental health/wellness (calming waves, soft geometric shapes). No photographic image needed - pure gradient with subtle pattern overlay creates professional, calming effect.

**Icons**: Use Heroicons (outline style) via CDN for consistency - brain, chart-bar, user-group, shield-check, light-bulb for section markers.

This dashboard prioritizes clarity, trust, and usability for a sensitive subject matter while maintaining modern web standards.