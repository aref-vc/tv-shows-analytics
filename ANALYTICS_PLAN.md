# TV Shows Analytics Dashboard - Comprehensive Plan

## Dataset Overview
- **Name**: 10k Popular TV Shows
- **Records**: 10,000 shows
- **Time Span**: 1944-2025 (82 years)
- **Countries**: 86 countries
- **Languages**: 60 languages
- **Genres**: 18 unique genres

## Key Metrics
- **Ratings**: 0-10 scale (avg: 6.55, median: 7.2)
- **Popularity**: 1.42-318.78 (highly skewed)
- **Vote Count**: 0-25,527 votes
- **Top Country**: US (3,282 shows)
- **Top Language**: English (4,181 shows)
- **Peak Decade**: 2010s (3,129 shows)

---

## Analytics Design: 25 Visualizations

### Section 1: Overview & KPIs (4 visualizations)

#### 1. **Hero KPI Cards**
- **Type**: Indicator/Stats Cards
- **Metrics**: Total Shows | Avg Rating | Total Countries | Date Range
- **Design**: Large number displays with trend indicators
- **Insight**: Instant overview of dataset scope

#### 2. **Top 10 Shows - Horizontal Bar Chart**
- **Type**: Plotly Bar (horizontal)
- **X-axis**: Popularity Score
- **Y-axis**: Show Names
- **Color**: By rating (gradient)
- **Insight**: Most popular shows at a glance

#### 3. **Rating Distribution - Histogram**
- **Type**: Plotly Histogram
- **X-axis**: Rating bins (0-10)
- **Y-axis**: Number of shows
- **Color**: Gradient by rating quality
- **Insight**: Quality distribution of TV content

#### 4. **Vote Count vs Rating - Scatter Plot**
- **Type**: Plotly Scatter
- **X-axis**: Vote Count (log scale)
- **Y-axis**: Rating
- **Size**: Popularity
- **Color**: By decade
- **Hover**: Show name, year, genre
- **Insight**: Correlation between votes and quality

---

### Section 2: Temporal Analysis (5 visualizations)

#### 5. **Shows Over Time - Area Chart**
- **Type**: Plotly Area Chart
- **X-axis**: Years (1944-2025)
- **Y-axis**: Number of shows
- **Fill**: Gradient
- **Insight**: Growth of TV industry over 8 decades

#### 6. **Decade Comparison - Grouped Bar Chart**
- **Type**: Plotly Bar (grouped)
- **X-axis**: Decades
- **Y-axis**: Count
- **Groups**: Rating categories (0-5, 5-7, 7-9, 9-10)
- **Insight**: Quality evolution across decades

#### 7. **Average Rating by Year - Line Chart**
- **Type**: Plotly Line with confidence band
- **X-axis**: Years
- **Y-axis**: Avg Rating
- **Additional**: Rolling average (3-year window)
- **Insight**: Rating trends over time

#### 8. **Shows by Month - Heatmap**
- **Type**: Plotly Heatmap
- **X-axis**: Month
- **Y-axis**: Year
- **Color**: Number of show premieres
- **Insight**: Seasonal premiere patterns

#### 9. **Timeline - Interactive Gantt/Timeline**
- **Type**: Plotly Timeline
- **Shows**: Top 50 longest-running shows
- **Color**: By genre
- **Insight**: TV show lifespans and eras

---

### Section 3: Geographic Analysis (4 visualizations)

#### 10. **World Map - Choropleth**
- **Type**: Plotly Choropleth Map
- **Color**: Number of shows by country
- **Hover**: Show count, avg rating, top shows
- **Insight**: Global TV production landscape

#### 11. **Top 20 Countries - Treemap**
- **Type**: Plotly Treemap
- **Size**: Number of shows
- **Color**: Average rating
- **Hierarchy**: Continent > Country
- **Insight**: Production volume vs quality by region

#### 12. **Country Comparison - Parallel Categories**
- **Type**: Plotly Parallel Categories
- **Dimensions**: Country | Language | Top Genre | Rating Tier
- **Insight**: Flow between country, language, and content

#### 13. **Language Distribution - Sunburst Chart**
- **Type**: Plotly Sunburst
- **Hierarchy**: Language Family > Specific Language > Rating Tier
- **Size**: Show count
- **Insight**: Linguistic diversity and quality

---

### Section 4: Genre Analysis (5 visualizations)

#### 14. **Genre Network - Sankey Diagram**
- **Type**: Plotly Sankey
- **Flow**: Genre → Rating Tier → Popularity Tier
- **Insight**: Genre success patterns

#### 15. **Genre Popularity - Bubble Chart**
- **Type**: Plotly Scatter (bubble)
- **X-axis**: Average Rating
- **Y-axis**: Average Popularity
- **Size**: Show count
- **Color**: Genre
- **Insight**: Genre performance matrix

#### 16. **Multi-Genre Analysis - Upset Plot Style**
- **Type**: Plotly Bar (custom)
- **Shows**: Genre combinations
- **Insight**: Most common genre pairings

#### 17. **Genre Evolution - Stacked Area Chart**
- **Type**: Plotly Area (stacked)
- **X-axis**: Years
- **Y-axis**: Show count
- **Stacks**: Top 10 genres
- **Insight**: Genre trends over decades

#### 18. **Genre Rating Distribution - Box Plot**
- **Type**: Plotly Box Plot
- **X-axis**: Genres
- **Y-axis**: Ratings
- **Insight**: Quality variance by genre

---

### Section 5: Performance Metrics (4 visualizations)

#### 19. **Popularity vs Votes - Hexbin Density**
- **Type**: Plotly Density Heatmap
- **X-axis**: Popularity (log)
- **Y-axis**: Vote Count (log)
- **Insight**: Viewer engagement patterns

#### 20. **Rating Percentiles - Violin Plot**
- **Type**: Plotly Violin Plot
- **Groups**: By decade
- **Y-axis**: Rating distribution
- **Insight**: Rating distribution evolution

#### 21. **Top Performers Matrix - Heatmap**
- **Type**: Plotly Heatmap
- **Rows**: Top 30 shows
- **Columns**: Metrics (Rating, Popularity, Votes, Normalized Score)
- **Insight**: Multi-dimensional performance

#### 22. **Engagement Score - Waterfall Chart**
- **Type**: Plotly Waterfall
- **Components**: Base Rating + Vote Weight + Popularity Weight = Engagement Score
- **Insight**: Score composition breakdown

---

### Section 6: Advanced Insights (3 visualizations)

#### 23. **Content Clustering - 3D Scatter**
- **Type**: Plotly 3D Scatter
- **Axes**: Rating | Popularity | Vote Count
- **Color**: Clusters (k-means)
- **Insight**: Natural content groupings

#### 24. **Correlation Matrix - Heatmap**
- **Type**: Plotly Heatmap
- **Metrics**: Rating, Popularity, Votes, Year, Genre Count
- **Values**: Correlation coefficients
- **Insight**: Metric relationships

#### 25. **Radar Chart - Show Profiles**
- **Type**: Plotly Scatterpolar
- **Dimensions**: 6 metrics (normalized)
- **Shows**: Top 10 shows overlay
- **Insight**: Multi-dimensional show comparison

---

## Design System

### Color Palette
```python
PRIMARY_COLORS = {
    'dark_bg': '#0F172A',      # Deep navy
    'card_bg': '#1E293B',      # Slate gray
    'accent': '#3B82F6',       # Bright blue
    'success': '#10B981',      # Green
    'warning': '#F59E0B',      # Amber
    'danger': '#EF4444',       # Red
    'text': '#F1F5F9',         # Light gray
    'text_muted': '#94A3B8',   # Muted gray
}

RATING_GRADIENT = [
    '#EF4444',  # 0-3: Red (Poor)
    '#F59E0B',  # 3-5: Orange (Below Average)
    '#EAB308',  # 5-7: Yellow (Average)
    '#10B981',  # 7-8: Green (Good)
    '#3B82F6',  # 8-9: Blue (Great)
    '#8B5CF6',  # 9-10: Purple (Masterpiece)
]

GENRE_COLORS = {
    18: '#EF4444',     # Drama
    35: '#F59E0B',     # Comedy
    16: '#3B82F6',     # Animation
    10759: '#8B5CF6',  # Action & Adventure
    10765: '#EC4899',  # Sci-Fi & Fantasy
    # ... (all 18 genres)
}
```

### Typography
- **Headers**: Inter Bold, 24-32px
- **Body**: Inter Regular, 14-16px
- **Metrics**: Inter SemiBold, 18-24px
- **Captions**: Inter Regular, 12px

### Layout
- **Container**: Max-width 1920px, centered
- **Grid**: CSS Grid with 12 columns
- **Spacing**: 8px base unit (multiples: 16, 24, 32, 48)
- **Cards**: Border-radius 12px, subtle shadow
- **Responsive**: Mobile-first, breakpoints at 768px, 1024px, 1440px

---

## Interactive Features

### Global Filters
1. **Date Range Slider**: 1944-2025
2. **Rating Range**: 0-10
3. **Country Multi-Select**: Top 20 + Search
4. **Genre Multi-Select**: All 18 genres
5. **Language Dropdown**: Top 15 + Other
6. **Popularity Threshold**: Min popularity slider

### Chart Interactions
- **Hover**: Detailed tooltips with show info
- **Click**: Cross-filtering across all charts
- **Zoom**: Enabled on time-series and scatter plots
- **Pan**: On maps and large datasets
- **Download**: SVG/PNG export for each chart

### Advanced Features
- **Search Bar**: Fuzzy search for show names
- **Comparison Mode**: Select 2-5 shows for side-by-side
- **Theme Toggle**: Light/Dark mode
- **Export**: CSV data export with filters applied

---

## Technical Stack

### Frontend
- **Framework**: React 18+ with TypeScript
- **Charting**: Plotly.js (React-Plotly.js)
- **UI Components**: Tailwind CSS + shadcn/ui
- **State**: Zustand (lightweight state management)
- **Data Processing**: D3.js for transformations

### Backend (Optional - for filtering)
- **API**: FastAPI (Python 3.11+)
- **Data**: Pandas for processing
- **Caching**: Redis for filter results

### Development
- **Build**: Vite
- **Linting**: ESLint + Prettier
- **Testing**: Vitest + React Testing Library

---

## Performance Optimizations

1. **Data Loading**
   - Lazy load charts (Intersection Observer)
   - Virtual scrolling for large tables
   - Web Workers for heavy computations

2. **Rendering**
   - Memoize chart configurations
   - Debounce filter updates (300ms)
   - Progressive enhancement

3. **Caching**
   - Browser cache for processed data
   - Service Worker for offline access
   - CDN for static assets

---

## Accessibility

- **ARIA Labels**: All interactive elements
- **Keyboard Navigation**: Full support
- **Color Contrast**: WCAG AA compliance
- **Screen Readers**: Semantic HTML + announcements
- **Alternative Text**: For all charts

---

## Data Insights to Highlight

### Key Findings
1. **Golden Age**: 2010s saw 3,129 shows (31% of dataset)
2. **Quality Leaders**: Shows with 7-9 rating dominate (56%)
3. **US Dominance**: US produces 33% of all shows
4. **Asian Growth**: Japan (1,827) + Korea (671) = 25%
5. **Rating Inflation**: Average rating increased from 6.2 (1940s) to 6.8 (2020s)

### Anomalies
- 813 shows with 0 rating (need review)
- Game of Thrones: 25,527 votes (outlier)
- Wednesday: 318.78 popularity (3x higher than #2)

### Trends
- Streaming era (2015+): Higher vote counts
- Genre diversity: Multi-genre shows increasing
- International content: Non-English shows growing 40% since 2015

---

## Next Steps
See `IMPLEMENTATION_PLAN.md` for detailed development roadmap.
