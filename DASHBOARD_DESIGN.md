# TV Shows Analytics Dashboard - UI/UX Design

## Dashboard Layout Structure

### Header (Fixed, 80px height)
```
┌─────────────────────────────────────────────────────────────────┐
│ 📺 TV SHOWS ANALYTICS    [Search Bar]    [Filters] [Theme] [Export]│
└─────────────────────────────────────────────────────────────────┘
```

### Navigation Tabs (60px height)
```
┌─────────────────────────────────────────────────────────────────┐
│  Overview  |  Timeline  |  Geography  |  Genres  |  Performance  │
└─────────────────────────────────────────────────────────────────┘
```

### Main Content (Scrollable)
Responsive grid layout with sections

---

## Page 1: Overview Dashboard

### Layout Grid
```
┌──────────────────────────────────────────────────────────┐
│  KPI Row (4 cards - 25% each)                            │
│  ┌──────┐  ┌──────┐  ┌──────┐  ┌──────┐               │
│  │ 10K  │  │ 6.55 │  │ 86   │  │1944- │               │
│  │Shows │  │Rating│  │Ctry  │  │2025  │               │
│  └──────┘  └──────┘  └──────┘  └──────┘               │
├──────────────────────────────────────────────────────────┤
│  Top Shows & Distribution Row (50% + 50%)                │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Top 10 Shows     │  │ Rating           │           │
│  │ (Horizontal Bar) │  │ Distribution     │           │
│  │                  │  │ (Histogram)      │           │
│  │                  │  │                  │           │
│  └──────────────────┘  └──────────────────┘           │
├──────────────────────────────────────────────────────────┤
│  Main Scatter Plot (Full width)                         │
│  ┌──────────────────────────────────────────┐          │
│  │ Vote Count vs Rating                     │          │
│  │ (Interactive scatter with zoom/filter)   │          │
│  │                                           │          │
│  │                                           │          │
│  └──────────────────────────────────────────┘          │
└──────────────────────────────────────────────────────────┘
```

### Components Detail

#### KPI Cards (4 cards)
```
┌─────────────────┐
│ 📊 TOTAL SHOWS │
│                 │
│    10,000       │
│                 │
│ ↗ +2.3K (2024) │
└─────────────────┘
```
**Design:**
- Background: Gradient (dark_bg → card_bg)
- Border: 1px solid rgba(59, 130, 246, 0.2)
- Border-radius: 12px
- Padding: 24px
- Shadow: 0 4px 6px rgba(0, 0, 0, 0.1)

**Metrics:**
1. Total Shows (10,000)
2. Avg Rating (6.55/10)
3. Countries (86)
4. Year Range (1944-2025)

#### Top 10 Shows - Horizontal Bar
- Height: 400px
- Bars: Show names with popularity scores
- Color: Rating gradient
- Hover: Full details (name, rating, votes, year, genre)
- Animation: Slide in from left (500ms)

#### Rating Distribution - Histogram
- Height: 400px
- Bins: 20 (0-10 range)
- Color: Gradient from red (low) to purple (high)
- Overlay: Normal distribution curve
- Annotation: Mean & Median lines

#### Vote Count vs Rating - Scatter
- Height: 600px
- Points: 10,000 shows
- X-axis: Log scale (vote count)
- Y-axis: Rating (0-10)
- Size: Popularity
- Color: Decade
- Interactive: Lasso select, box zoom

---

## Page 2: Timeline Dashboard

### Layout Grid
```
┌──────────────────────────────────────────────────────────┐
│  Main Timeline (Full width)                              │
│  ┌──────────────────────────────────────────┐          │
│  │ Shows Over Time (Area Chart)             │          │
│  │                                           │          │
│  └──────────────────────────────────────────┘          │
├──────────────────────────────────────────────────────────┤
│  Decade Analysis Row (50% + 50%)                        │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Decade Grouped   │  │ Avg Rating by    │           │
│  │ Bar Chart        │  │ Year (Line)      │           │
│  └──────────────────┘  └──────────────────┘           │
├──────────────────────────────────────────────────────────┤
│  Heatmap & Timeline Row (60% + 40%)                     │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Monthly Premiere │  │ Show Lifespans   │           │
│  │ Heatmap          │  │ (Gantt)          │           │
│  └──────────────────┘  └──────────────────┘           │
└──────────────────────────────────────────────────────────┘
```

### Components Detail

#### Shows Over Time - Area Chart
- Height: 500px
- X-axis: 1944-2025 (yearly)
- Y-axis: Show count
- Fill: Gradient (accent color, 30% opacity)
- Line: Bold accent color
- Annotations: Key events (streaming era, cable explosion)

#### Decade Comparison - Grouped Bar
- Height: 400px
- Groups: Rating tiers (Poor, Average, Good, Great)
- Colors: Rating gradient
- Legend: Interactive toggle

#### Average Rating by Year - Line
- Height: 400px
- Line: 3-year rolling average
- Confidence band: ±1 std dev
- Reference line: Overall average

#### Monthly Premiere Heatmap
- Height: 500px
- X-axis: 12 months
- Y-axis: Years (1944-2025)
- Color scale: Blue (low) to Red (high)
- Tooltip: Month, Year, Count, Top show

#### Timeline - Show Lifespans
- Height: 500px
- Shows: Top 50 longest-running
- Color: Genre
- Interactive: Zoom, pan

---

## Page 3: Geography Dashboard

### Layout Grid
```
┌──────────────────────────────────────────────────────────┐
│  World Map (Full width)                                  │
│  ┌──────────────────────────────────────────┐          │
│  │ Choropleth Map                           │          │
│  │                                           │          │
│  │                                           │          │
│  └──────────────────────────────────────────┘          │
├──────────────────────────────────────────────────────────┤
│  Country Analysis Row (50% + 50%)                       │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Top 20 Countries │  │ Country Flow     │           │
│  │ (Treemap)        │  │ (Parallel Cat)   │           │
│  └──────────────────┘  └──────────────────┘           │
├──────────────────────────────────────────────────────────┤
│  Language Distribution (Full width)                      │
│  ┌──────────────────────────────────────────┐          │
│  │ Sunburst Chart                           │          │
│  └──────────────────────────────────────────┘          │
└──────────────────────────────────────────────────────────┘
```

### Components Detail

#### World Map - Choropleth
- Height: 600px
- Projection: Natural Earth
- Color scale: Viridis (0 = light, max = dark blue)
- Hover: Country, Show count, Avg rating, Top 3 shows
- Zoom: Country-level detail

#### Top 20 Countries - Treemap
- Height: 500px
- Hierarchy: Continent → Country
- Size: Show count
- Color: Average rating
- Labels: Country code + count

#### Country Flow - Parallel Categories
- Height: 500px
- Dimensions: [Country, Language, Top Genre, Rating Tier]
- Ribbon thickness: Show count
- Color: By country

#### Language Sunburst
- Height: 600px
- Center: Total shows
- Ring 1: Language family
- Ring 2: Specific language
- Ring 3: Rating tier
- Interactive: Click to zoom

---

## Page 4: Genres Dashboard

### Layout Grid
```
┌──────────────────────────────────────────────────────────┐
│  Genre Network (Full width)                              │
│  ┌──────────────────────────────────────────┐          │
│  │ Sankey Diagram                           │          │
│  │ (Genre → Rating → Popularity)            │          │
│  └──────────────────────────────────────────┘          │
├──────────────────────────────────────────────────────────┤
│  Performance Analysis Row (50% + 50%)                    │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Genre Bubble     │  │ Multi-Genre      │           │
│  │ Chart            │  │ Combinations     │           │
│  └──────────────────┘  └──────────────────┘           │
├──────────────────────────────────────────────────────────┤
│  Evolution & Distribution Row (60% + 40%)                │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Genre Evolution  │  │ Rating Box Plot  │           │
│  │ (Stacked Area)   │  │                  │           │
│  └──────────────────┘  └──────────────────┘           │
└──────────────────────────────────────────────────────────┘
```

### Components Detail

#### Genre Sankey
- Height: 600px
- Nodes: Genres (left) → Rating tiers (center) → Popularity tiers (right)
- Links: Thickness = show count
- Color: Genre colors

#### Genre Bubble Chart
- Height: 500px
- X-axis: Avg Rating
- Y-axis: Avg Popularity
- Size: Show count
- Color: Genre (18 distinct colors)
- Quadrant lines: Median rating & median popularity

#### Multi-Genre Combinations
- Height: 500px
- Bar chart: Top 30 genre combinations
- Color: Primary genre
- Tooltip: Full genre list, show count, examples

#### Genre Evolution - Stacked Area
- Height: 500px
- X-axis: Years
- Y-axis: Show count
- Stacks: Top 10 genres
- Colors: Genre palette
- Legend: Interactive toggle

#### Genre Box Plot
- Height: 500px
- X-axis: 18 genres
- Y-axis: Rating distribution
- Box: IQR
- Whiskers: 1.5 * IQR
- Outliers: Individual points

---

## Page 5: Performance Dashboard

### Layout Grid
```
┌──────────────────────────────────────────────────────────┐
│  Engagement Analysis Row (50% + 50%)                     │
│  ┌──────────────────┐  ┌──────────────────┐           │
│  │ Popularity vs    │  │ Rating Percentile│           │
│  │ Votes (Hexbin)   │  │ (Violin Plot)    │           │
│  └──────────────────┘  └──────────────────┘           │
├──────────────────────────────────────────────────────────┤
│  Performance Matrix (Full width)                         │
│  ┌──────────────────────────────────────────┐          │
│  │ Top 30 Shows Heatmap                     │          │
│  │ (Rating, Popularity, Votes, Score)       │          │
│  └──────────────────────────────────────────┘          │
├──────────────────────────────────────────────────────────┤
│  Advanced Analysis Row (33% + 33% + 33%)                │
│  ┌──────┐  ┌──────┐  ┌──────────────────┐           │
│  │Waterf│  │Correl│  │ 3D Clustering    │           │
│  │Chart │  │Matrix│  │                  │           │
│  └──────┘  └──────┘  └──────────────────┘           │
├──────────────────────────────────────────────────────────┤
│  Show Comparison (Full width)                           │
│  ┌──────────────────────────────────────────┐          │
│  │ Radar Chart (Top 10 Shows)               │          │
│  └──────────────────────────────────────────┘          │
└──────────────────────────────────────────────────────────┘
```

### Components Detail

#### Popularity vs Votes - Hexbin
- Height: 500px
- X-axis: Popularity (log)
- Y-axis: Vote count (log)
- Hexagons: Density count
- Color scale: Plasma

#### Rating Violin Plot
- Height: 500px
- Groups: By decade
- Distribution: Full KDE
- Box plot: Inside violin
- Points: Outliers

#### Top Performers Heatmap
- Height: 600px
- Rows: Top 30 shows
- Columns: [Rating, Popularity, Votes, Engagement Score]
- Color: Normalized values (0-1)
- Annotations: Values

#### Waterfall Chart
- Height: 400px
- Components: Base + Vote Weight + Pop Weight = Total
- Color: Green (positive), Red (negative)

#### Correlation Matrix
- Height: 400px
- Size: 5x5 matrix
- Metrics: Rating, Popularity, Votes, Year, Genre Count
- Color: RdBu diverging (-1 to 1)
- Annotations: Correlation values

#### 3D Clustering Scatter
- Height: 600px
- Axes: Rating, Popularity, Vote Count
- Points: All shows
- Color: K-means clusters (k=5)
- Interactive: Rotate, zoom

#### Radar Chart
- Height: 500px
- Dimensions: [Rating, Popularity, Votes, Year, Genre Diversity, Engagement]
- Shows: Top 10 overlay
- Fill: Semi-transparent

---

## Interactive Elements

### Global Filter Panel (Collapsible Right Sidebar, 320px)
```
┌────────────────────────┐
│ FILTERS               ×│
├────────────────────────┤
│ Date Range            │
│ [1944 ═══════════2025]│
│                        │
│ Rating Range          │
│ [0 ═══════════════ 10]│
│                        │
│ Countries (Multi)     │
│ [  ] US (3,282)       │
│ [  ] Japan (1,827)    │
│ [  ] UK (732)         │
│ ... + 83 more         │
│                        │
│ Genres (Multi)        │
│ [  ] Drama (5,097)    │
│ [  ] Comedy (3,427)   │
│ ... + 16 more         │
│                        │
│ Language              │
│ [ All ▼ ]             │
│                        │
│ Popularity Min        │
│ [1.42 ═══════ 318.78] │
│                        │
│ [Apply] [Reset]       │
└────────────────────────┘
```

### Search Bar (Top Header)
```
┌─────────────────────────────────────┐
│ 🔍 Search shows...                  │
└─────────────────────────────────────┘
```
- Autocomplete with fuzzy matching
- Show thumbnail + basic info
- Enter to filter dashboard

### Comparison Mode
- Floating button: "Compare Shows"
- Click to enable multi-select (max 5)
- Side panel with radar chart comparison

### Export Options
```
┌─────────────────┐
│ Export ▼        │
├─────────────────┤
│ 📊 Current View │
│ 📈 All Charts   │
│ 📄 Data (CSV)   │
│ 📋 Report (PDF) │
└─────────────────┘
```

---

## Responsive Design

### Desktop (1440px+)
- Full 12-column grid
- All visualizations full size
- Sidebar filters visible

### Tablet (768px - 1439px)
- 8-column grid
- Charts stack 50/50
- Collapsible filters

### Mobile (< 768px)
- Single column
- Charts full width
- Bottom sheet filters
- Simplified visualizations

---

## Animation & Transitions

### Page Load
1. Fade in header (200ms)
2. KPI cards slide up (300ms, staggered 100ms)
3. Charts fade in (400ms, staggered 150ms)

### Filter Application
1. Dim charts (100ms)
2. Update data (smooth transition, 500ms)
3. Restore brightness (100ms)

### Chart Interactions
- Hover: Scale 1.02, shadow increase (200ms)
- Click: Pulse effect (300ms)
- Cross-filter: Highlight related (200ms)

---

## Accessibility Features

### Keyboard Navigation
- Tab through all interactive elements
- Arrow keys for chart navigation
- Enter/Space to activate
- Escape to close modals

### Screen Reader Support
- ARIA labels on all charts
- Live regions for filter updates
- Descriptive alt text
- Semantic HTML structure

### Color Blindness
- High contrast mode
- Pattern overlays option
- Colorblind-safe palettes (Viridis, Plasma)

### Font Sizing
- Base: 16px
- Scalable with browser zoom
- Minimum 12px for labels

---

## Performance Targets

- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **Chart Render**: < 500ms each
- **Filter Update**: < 300ms
- **Smooth Scrolling**: 60 FPS

---

## Dark Theme (Default)

### Color System
```css
--bg-primary: #0F172A;
--bg-secondary: #1E293B;
--bg-tertiary: #334155;
--border: rgba(59, 130, 246, 0.2);
--text-primary: #F1F5F9;
--text-secondary: #94A3B8;
--accent: #3B82F6;
--success: #10B981;
--warning: #F59E0B;
--danger: #EF4444;
```

### Light Theme (Optional)

```css
--bg-primary: #FFFFFF;
--bg-secondary: #F8FAFC;
--bg-tertiary: #E2E8F0;
--border: rgba(15, 23, 42, 0.1);
--text-primary: #0F172A;
--text-secondary: #475569;
--accent: #2563EB;
--success: #059669;
--warning: #D97706;
--danger: #DC2626;
```

---

## Next Steps
See `IMPLEMENTATION_PLAN.md` for development roadmap.
