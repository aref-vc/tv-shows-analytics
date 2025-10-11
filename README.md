# TV Shows Analytics Dashboard 📺

A comprehensive interactive analytics dashboard for exploring 10,000 popular TV shows from 1944-2025. Built with React, TypeScript, and Plotly.js, featuring 24+ interactive visualizations with a distinctive Bauhaus Bold design aesthetic.

![Dashboard Overview](https://img.shields.io/badge/Shows-10%2C000-red)
![Years](https://img.shields.io/badge/Years-1944--2025-yellow)
![Countries](https://img.shields.io/badge/Countries-86-blue)
![Languages](https://img.shields.io/badge/Languages-60-green)
![Genres](https://img.shields.io/badge/Genres-18-purple)

## 🎯 Features

### 📊 24 Interactive Visualizations
- **Overview Analytics**: Top shows, rating distributions, genre popularity
- **Geographic Analysis**: Country production volumes, language distribution
- **Time Series**: Production trends, rating evolution over decades
- **Advanced Analytics**: Popularity correlations, vote distributions
- **Genre Deep Dive**: Co-occurrence networks, cross-genre patterns
- **3D Visualization**: Multi-dimensional rating/popularity/vote analysis

### 🎨 Bauhaus Bold Design System
- **Color Palette**: Red (#C33D2D), Yellow (#F1C44F), Blue (#2C6189), Green (#165830)
- **Typography**: JetBrains Mono font family
- **Layout**: Responsive 2x2 grid system with full-width support
- **Icons**: Google Material Icons integration
- **Theme**: Clean, modernist interface with transparent chart backgrounds

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/[your-username]/tv-shows-analytics.git
cd tv-shows-analytics
```

2. Install dependencies:
```bash
cd tv-shows-dashboard
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser at:
```
http://localhost:3036
```

## 📁 Project Structure

```
tv-shows-analytics/
├── Dataset/
│   └── 10k_Poplar_Tv_Shows.csv     # Original dataset
├── tv-shows-dashboard/              # React application
│   ├── src/
│   │   ├── App.tsx                  # Main dashboard component
│   │   ├── App.css                  # Component styles
│   │   ├── index.css                # Global styles & theme
│   │   └── react-plotly.d.ts        # TypeScript declarations
│   ├── public/
│   │   └── data.json                # Processed dataset
│   └── package.json
├── Documentation/
│   ├── ANALYTICS_PLAN.md            # 25+ visualization specifications
│   ├── DASHBOARD_DESIGN.md          # UI/UX design system
│   ├── IMPLEMENTATION_PLAN.md       # Development roadmap
│   └── PROJECT_SUMMARY.md           # Executive overview
└── fix_data_json.py                  # Data processing script
```

## 📈 Data Overview

### Dataset Statistics
- **Total Shows**: 10,000
- **Time Period**: 1944-2025
- **Countries**: 86 unique countries
- **Languages**: 60 different languages
- **Genres**: 18 categories
- **Average Rating**: 7.34/10

### Data Processing
The dataset undergoes processing to add:
- Decade classification
- Rating tiers (Poor, Below Average, Average, Good, Excellent)
- Popularity tiers (Low, Medium, High, Very High)
- Clean JSON format with null handling

## 🛠 Tech Stack

- **Frontend Framework**: React 18
- **Language**: TypeScript
- **Build Tool**: Vite
- **Visualization**: Plotly.js / react-plotly.js
- **Styling**: Tailwind CSS
- **State Management**: React hooks (useState, useMemo)
- **Data Format**: JSON (processed from CSV)
- **Font**: JetBrains Mono
- **Icons**: Google Material Icons

## 📊 Visualization Categories

### 1. Overview (4 charts)
- Top 10 Most Popular Shows
- Rating Distribution Histogram
- Top Genres Bar Chart
- Shows by Decade Pie Chart

### 2. Geographic Distribution (4 charts)
- Top 15 Countries Bar Chart
- Language Distribution Sunburst
- Rating by Country Box Plots
- Production Volume Heatmap

### 3. Time Analysis (4 charts)
- Shows per Year Line Chart
- Average Rating Trend
- Genre Evolution Over Decades
- Rating Tier Distribution Donut

### 4. Advanced Analytics (4 charts)
- Popularity vs Rating Scatter Plot
- Genre Performance Bubble Chart
- Vote Count Distribution
- Rating Quality Matrix

### 5. Genre Deep Dive (4 charts)
- Genre Co-occurrence Network
- Rating Distribution by Genre (Violin)
- Decade-Genre Heatmap
- Genre Popularity Trends

### 6. Comprehensive View
- Multi-dimensional 3D Scatter Plot

## 🎨 Design Features

- **Responsive Layout**: Adapts from mobile to ultra-wide displays
- **Interactive Charts**: Hover tooltips, zoom, pan capabilities
- **Color Coding**: Consistent Bauhaus palette throughout
- **Typography**: Uppercase headers, monospace font
- **Accessibility**: High contrast, clear labels
- **Performance**: Optimized with React.memo and useMemo

## 📝 Development

### Available Scripts

```bash
npm run dev       # Start development server
npm run build     # Build for production
npm run preview   # Preview production build
npm run lint      # Run ESLint
```

### Data Processing

To regenerate the data.json file:
```bash
python fix_data_json.py
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m '✨ feat: Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Dataset source: Popular TV Shows Dataset
- Design inspiration: Bauhaus design movement
- Built with React, TypeScript, and Plotly.js

## 📧 Contact

For questions or feedback, please open an issue on GitHub.

---

**Live Demo**: [Coming Soon]

🤖 Generated with [Claude Code](https://claude.com/claude-code)