import { useEffect, useState, useMemo } from 'react'
import Plot from 'react-plotly.js'
import './App.css'

interface TVShow {
  id: number
  name: string
  original_name: string
  overview: string | null
  genres: number[]
  countries: string[]
  original_language: string
  first_air_date: string
  year: number | null
  decade: number | null
  vote_average: number
  vote_count: number
  popularity: number
  rating_tier: string | null
  popularity_tier: string | null
  poster_path: string | null
  backdrop_path: string | null
}

const GENRE_MAP: Record<number, string> = {
  18: 'Drama',
  35: 'Comedy',
  16: 'Animation',
  10759: 'Action & Adventure',
  10765: 'Sci-Fi & Fantasy',
  80: 'Crime',
  10751: 'Family',
  9648: 'Mystery',
  10762: 'Kids',
  10764: 'Reality',
  10766: 'Soap',
  10767: 'Talk',
  99: 'Documentary',
  10768: 'War & Politics',
  10763: 'News',
  37: 'Western',
  10749: 'Romance',
  36: 'History'
}

// Bauhaus color palette
const COLORS = {
  accent: '#C33D2D',
  yellow: '#F1C44F',
  blue: '#2C6189',
  green: '#165830',
  bgMain: '#F9F3DB',
  bgWhite: '#FBF8ED',
  bgAccent: '#F5F0DE',
  textPrimary: '#1A1A1A',
  textSecondary: '#3D3D3D',
  textLight: '#757575',
  border: '#E8E0C8',
  borderLight: '#F2EDD9'
}

// Create color sequences for charts
const COLOR_SEQUENCE = [
  COLORS.accent,
  COLORS.blue,
  COLORS.yellow,
  COLORS.green,
  '#E88B7C',  // Light red
  '#5A8AAF',  // Light blue
  '#F4D584',  // Light yellow
  '#4A7C59',  // Light green
]

const PLOTLY_THEME = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: COLORS.bgWhite,
  font: {
    color: COLORS.textPrimary,
    family: 'JetBrains Mono, monospace',
    size: 12
  },
  colorway: COLOR_SEQUENCE,
  xaxis: {
    gridcolor: COLORS.borderLight,
    linecolor: COLORS.border,
    tickfont: { size: 10 },
    zerolinecolor: COLORS.border
  },
  yaxis: {
    gridcolor: COLORS.borderLight,
    linecolor: COLORS.border,
    tickfont: { size: 10 },
    zerolinecolor: COLORS.border
  }
}

function App() {
  const [data, setData] = useState<TVShow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/data.json')
      .then(res => res.json())
      .then(jsonData => {
        setData(jsonData)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error loading data:', err)
        setLoading(false)
      })
  }, [])

  const analytics = useMemo(() => {
    if (data.length === 0) return null

    // Basic stats
    const totalShows = data.length
    const avgRating = (data.reduce((sum, show) => sum + show.vote_average, 0) / data.length).toFixed(2)
    const uniqueCountries = new Set(data.flatMap(show => show.countries)).size
    const years = data.filter(show => show.year).map(show => show.year!)
    const yearRange = years.length > 0 ? `${Math.min(...years)}-${Math.max(...years)}` : 'N/A'

    // Top shows
    const top10 = [...data].sort((a, b) => b.popularity - a.popularity).slice(0, 10)

    // Rating distribution
    const ratingBins = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
    const ratingCounts = ratingBins.map((bin, i) => {
      if (i === ratingBins.length - 1) return 0
      return data.filter(show => show.vote_average >= bin && show.vote_average < ratingBins[i + 1]).length
    }).slice(0, -1)

    // Genre distribution
    const genreCounts: Record<string, number> = {}
    data.forEach(show => {
      show.genres.forEach(genreId => {
        const genreName = GENRE_MAP[genreId] || `Genre ${genreId}`
        genreCounts[genreName] = (genreCounts[genreName] || 0) + 1
      })
    })
    const topGenres = Object.entries(genreCounts).sort((a, b) => b[1] - a[1]).slice(0, 10)

    // Decade distribution
    const decadeCounts: Record<number, number> = {}
    data.forEach(show => {
      if (show.decade) {
        decadeCounts[show.decade] = (decadeCounts[show.decade] || 0) + 1
      }
    })
    const decades = Object.entries(decadeCounts).sort((a, b) => Number(a[0]) - Number(b[0]))

    // Country distribution
    const countryCounts: Record<string, number> = {}
    data.forEach(show => {
      show.countries.forEach(country => {
        countryCounts[country] = (countryCounts[country] || 0) + 1
      })
    })
    const topCountries = Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).slice(0, 15)

    // Year-based time series
    const yearCounts: Record<number, { count: number, avgRating: number, ratings: number[] }> = {}
    data.forEach(show => {
      if (show.year && show.year >= 1990) {
        if (!yearCounts[show.year]) {
          yearCounts[show.year] = { count: 0, avgRating: 0, ratings: [] }
        }
        yearCounts[show.year].count++
        yearCounts[show.year].ratings.push(show.vote_average)
      }
    })
    Object.keys(yearCounts).forEach(year => {
      const yearNum = Number(year)
      const ratings = yearCounts[yearNum].ratings
      yearCounts[yearNum].avgRating = ratings.reduce((a, b) => a + b, 0) / ratings.length
    })
    const yearTimeSeries = Object.entries(yearCounts).sort((a, b) => Number(a[0]) - Number(b[0]))

    // Genre performance
    const genrePerformance = Object.keys(genreCounts).map(genre => {
      const genreShows = data.filter(show =>
        show.genres.some(g => GENRE_MAP[g] === genre)
      )
      return {
        genre,
        count: genreShows.length,
        avgRating: genreShows.reduce((sum, show) => sum + show.vote_average, 0) / genreShows.length,
        avgPopularity: genreShows.reduce((sum, show) => sum + show.popularity, 0) / genreShows.length
      }
    }).filter(g => g.count >= 50).sort((a, b) => b.avgRating - a.avgRating)

    // Rating tiers
    const ratingTiers: Record<string, number> = {}
    data.forEach(show => {
      if (show.rating_tier) {
        ratingTiers[show.rating_tier] = (ratingTiers[show.rating_tier] || 0) + 1
      }
    })

    // Language distribution
    const languageCounts: Record<string, number> = {}
    data.forEach(show => {
      languageCounts[show.original_language] = (languageCounts[show.original_language] || 0) + 1
    })
    const topLanguages = Object.entries(languageCounts).sort((a, b) => b[1] - a[1]).slice(0, 10)

    // Vote distribution
    const voteRanges = [
      { label: '0-100', min: 0, max: 100 },
      { label: '100-500', min: 100, max: 500 },
      { label: '500-1K', min: 500, max: 1000 },
      { label: '1K-5K', min: 1000, max: 5000 },
      { label: '5K+', min: 5000, max: Infinity }
    ]
    const voteDistribution = voteRanges.map(range => ({
      ...range,
      count: data.filter(show => show.vote_count >= range.min && show.vote_count < range.max).length
    }))

    // Decade-Genre heatmap
    const decadeGenreData: Record<number, Record<string, number>> = {}
    data.forEach(show => {
      if (show.decade) {
        const decade = show.decade
        if (!decadeGenreData[decade]) decadeGenreData[decade] = {}
        show.genres.forEach(genreId => {
          const genreName = GENRE_MAP[genreId] || `Genre ${genreId}`
          decadeGenreData[decade][genreName] = (decadeGenreData[decade][genreName] || 0) + 1
        })
      }
    })

    // Popularity vs Rating
    const popularityRatingData = data.map(show => ({
      rating: show.vote_average,
      popularity: show.popularity,
      votes: show.vote_count,
      name: show.name
    }))

    return {
      totalShows,
      avgRating,
      uniqueCountries,
      yearRange,
      top10,
      ratingCounts,
      topGenres,
      decades,
      topCountries,
      yearTimeSeries,
      genrePerformance,
      ratingTiers,
      topLanguages,
      voteDistribution,
      decadeGenreData,
      popularityRatingData
    }
  }, [data])

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="text-2xl text-accent font-mono">LOADING TV SHOWS DATA...</div>
      </div>
    )
  }

  if (!analytics) return null

  return (
    <div className="min-h-screen bg-bg-main font-mono">
      {/* Header */}
      <header className="bg-bg-white border-b-4 border-border px-6 py-6">
        <div className="max-w-[1920px] mx-auto">
          <h1 className="text-3xl font-bold text-text-primary flex items-center gap-3">
            <span className="material-icons text-accent" style={{fontSize: '36px'}}>tv</span>
            TV SHOWS ANALYTICS DASHBOARD
          </h1>
          <p className="text-text-secondary mt-2 uppercase text-sm tracking-wide">
            Exploring 10,000 Popular TV Shows (1944-2025)
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1920px] mx-auto p-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <KPICard title="TOTAL SHOWS" value={analytics.totalShows.toLocaleString()} icon="movie" color="accent" />
          <KPICard title="AVG RATING" value={analytics.avgRating} icon="star" color="yellow" />
          <KPICard title="COUNTRIES" value={analytics.uniqueCountries} icon="public" color="blue" />
          <KPICard title="YEAR RANGE" value={analytics.yearRange} icon="calendar_today" color="green" />
        </div>

        {/* Section 1: Overview - 2x2 Grid */}
        <SectionHeader title="OVERVIEW" icon="dashboard" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <ChartCard title="TOP 10 MOST POPULAR SHOWS">
            <Plot
              data={[{
                type: 'bar',
                orientation: 'h',
                y: analytics.top10.map(show => show.name.toUpperCase()).reverse(),
                x: analytics.top10.map(show => show.popularity).reverse(),
                marker: {
                  color: analytics.top10.map((show, i) => COLOR_SEQUENCE[i % COLOR_SEQUENCE.length]).reverse(),
                  cornerradius: 4
                },
                hovertemplate: '%{y}<br>Popularity: %{x:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 200, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'POPULARITY SCORE', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, tickfont: { size: 8 } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="RATING DISTRIBUTION">
            <Plot
              data={[{
                type: 'bar',
                x: ['0-1', '1-2', '2-3', '3-4', '4-5', '5-6', '6-7', '7-8', '8-9', '9-10'],
                y: analytics.ratingCounts,
                marker: {
                  color: analytics.ratingCounts.map((_, i) => {
                    const gradient = i / analytics.ratingCounts.length
                    return gradient < 0.3 ? COLORS.accent : gradient < 0.7 ? COLORS.yellow : COLORS.green
                  }),
                  cornerradius: 4
                },
                hovertemplate: 'Rating: %{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 60 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'RATING RANGE', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="TOP GENRES">
            <Plot
              data={[{
                type: 'bar',
                x: analytics.topGenres.map(([genre]) => genre.toUpperCase()),
                y: analytics.topGenres.map(([, count]) => count),
                marker: {
                  color: COLOR_SEQUENCE,
                  cornerradius: 4
                },
                hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 100 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'GENRE', font: { size: 10 } }, tickangle: -45 },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="SHOWS BY DECADE">
            <Plot
              data={[{
                type: 'pie',
                labels: analytics.decades.map(([decade]) => `${decade}s`),
                values: analytics.decades.map(([, count]) => count),
                marker: {
                  colors: COLOR_SEQUENCE,
                  line: { width: 0 }
                },
                textposition: 'inside',
                textinfo: 'label+percent',
                hovertemplate: '%{label}<br>Shows: %{value}<br>%{percent}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 0, r: 0, t: 0, b: 0 },
                height: 350,
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section 2: Geographic Distribution - 2x2 Grid */}
        <SectionHeader title="GEOGRAPHIC DISTRIBUTION" icon="language" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <ChartCard title="TOP 15 COUNTRIES">
            <Plot
              data={[{
                type: 'bar',
                orientation: 'h',
                y: analytics.topCountries.map(([country]) => country).reverse(),
                x: analytics.topCountries.map(([, count]) => count).reverse(),
                marker: {
                  color: COLORS.blue,
                  cornerradius: 4
                },
                hovertemplate: '%{y}<br>Shows: %{x}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, tickfont: { size: 9 } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="LANGUAGE DISTRIBUTION">
            <Plot
              data={[{
                type: 'sunburst',
                labels: ['ALL', ...analytics.topLanguages.map(([lang]) => lang.toUpperCase())],
                parents: ['', ...analytics.topLanguages.map(() => 'ALL')],
                values: [data.length, ...analytics.topLanguages.map(([, count]) => count)],
                marker: {
                  colors: [COLORS.bgAccent, ...COLOR_SEQUENCE],
                  line: { width: 0 }
                },
                textinfo: 'label+percent',
                hovertemplate: '%{label}<br>Shows: %{value}<br>%{percentParent}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 0, r: 0, t: 0, b: 0 },
                height: 350
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="RATING BY COUNTRY (TOP 10)">
            <Plot
              data={[{
                type: 'box',
                y: analytics.topCountries.slice(0, 10).map(([country]) => country),
                x: analytics.topCountries.slice(0, 10).map(([country]) =>
                  data.filter(show => show.countries.includes(country)).map(show => show.vote_average)
                ).flat(),
                orientation: 'h',
                marker: { color: COLORS.green },
                line: { width: 0 },
                fillcolor: COLORS.bgAccent,
                hovertemplate: '%{y}<br>Rating: %{x}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'RATING', font: { size: 10 } }, range: [0, 10] },
                yaxis: { ...PLOTLY_THEME.yaxis, tickfont: { size: 9 } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="PRODUCTION VOLUME HEATMAP">
            <Plot
              data={[{
                type: 'heatmap',
                z: analytics.topCountries.slice(0, 8).map(([country]) =>
                  analytics.decades.map(([decade]) =>
                    data.filter(show =>
                      show.countries.includes(country) && show.decade === Number(decade)
                    ).length
                  )
                ),
                x: analytics.decades.map(([decade]) => `${decade}s`),
                y: analytics.topCountries.slice(0, 8).map(([country]) => country),
                colorscale: [[0, COLORS.bgWhite], [0.5, COLORS.yellow], [1, COLORS.accent]],
                hovertemplate: 'Country: %{y}<br>Decade: %{x}<br>Shows: %{z}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, tickfont: { size: 9 } },
                yaxis: { ...PLOTLY_THEME.yaxis, tickfont: { size: 9 } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section 3: Time Analysis - 2x2 Grid */}
        <SectionHeader title="TIME ANALYSIS" icon="timeline" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <ChartCard title="SHOWS PER YEAR (1990-2025)">
            <Plot
              data={[{
                type: 'scatter',
                mode: 'lines',
                x: analytics.yearTimeSeries.map(([year]) => Number(year)),
                y: analytics.yearTimeSeries.map(([, data]) => data.count),
                line: { color: COLORS.blue, width: 2 },
                fill: 'tozeroy',
                fillcolor: 'rgba(44, 97, 137, 0.1)',
                hovertemplate: 'Year: %{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'YEAR', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="AVERAGE RATING TREND (1990-2025)">
            <Plot
              data={[{
                type: 'scatter',
                mode: 'lines+markers',
                x: analytics.yearTimeSeries.map(([year]) => Number(year)),
                y: analytics.yearTimeSeries.map(([, data]) => data.avgRating),
                line: { color: COLORS.green, width: 2 },
                marker: { size: 4, color: COLORS.green },
                hovertemplate: 'Year: %{x}<br>Avg Rating: %{y:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'YEAR', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'AVERAGE RATING', font: { size: 10 } }, range: [5, 9] },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="GENRE EVOLUTION OVER DECADES">
            <Plot
              data={Object.keys(GENRE_MAP).slice(0, 6).map((genreId, i) => ({
                type: 'scatter',
                mode: 'lines',
                name: GENRE_MAP[Number(genreId)].toUpperCase(),
                x: analytics.decades.map(([decade]) => `${decade}s`),
                y: analytics.decades.map(([decade]) => {
                  const decadeData = analytics.decadeGenreData[Number(decade)]
                  return decadeData ? (decadeData[GENRE_MAP[Number(genreId)]] || 0) : 0
                }),
                line: { color: COLOR_SEQUENCE[i], width: 2 },
                hovertemplate: '%{fullData.name}<br>%{x}: %{y} shows<br><extra></extra>'
              }))}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'DECADE', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 10 } } },
                showlegend: true,
                legend: { x: 0, y: 1, font: { size: 8 } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="RATING TIER DISTRIBUTION">
            <Plot
              data={[{
                type: 'pie',
                labels: Object.keys(analytics.ratingTiers),
                values: Object.values(analytics.ratingTiers),
                marker: {
                  colors: [COLORS.accent, COLORS.yellow, COLORS.bgAccent, COLORS.blue, COLORS.green],
                  line: { width: 0 }
                },
                textposition: 'inside',
                textinfo: 'label+percent',
                hole: 0.4,
                hovertemplate: '%{label}<br>Shows: %{value}<br>%{percent}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 0, r: 0, t: 0, b: 0 },
                height: 350,
                showlegend: false,
                annotations: [{
                  text: 'RATING<br>TIERS',
                  showarrow: false,
                  font: { size: 14, color: COLORS.textPrimary }
                }]
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section 4: Advanced Analytics - 2x2 Grid */}
        <SectionHeader title="ADVANCED ANALYTICS" icon="analytics" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <ChartCard title="POPULARITY VS RATING CORRELATION">
            <Plot
              data={[{
                type: 'scattergl',
                mode: 'markers',
                x: analytics.popularityRatingData.map(d => d.rating),
                y: analytics.popularityRatingData.map(d => Math.log10(d.popularity + 1)),
                marker: {
                  size: 3,
                  color: analytics.popularityRatingData.map(d => d.rating),
                  colorscale: [[0, COLORS.accent], [0.5, COLORS.yellow], [1, COLORS.green]],
                  opacity: 0.6,
                  colorbar: { title: { text: 'RATING', font: { size: 10 } }, titleside: 'right', len: 0.5 }
                },
                hovertemplate: 'Rating: %{x:.1f}<br>Log Popularity: %{y:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 60, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'RATING', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'LOG POPULARITY', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="GENRE PERFORMANCE BUBBLE CHART">
            <Plot
              data={[{
                type: 'scatter',
                mode: 'markers+text',
                x: analytics.genrePerformance.map(g => g.avgRating),
                y: analytics.genrePerformance.map(g => g.avgPopularity),
                marker: {
                  size: analytics.genrePerformance.map(g => Math.sqrt(g.count) * 3),
                  color: analytics.genrePerformance.map((_, i) => COLOR_SEQUENCE[i % COLOR_SEQUENCE.length]),
                  opacity: 0.7
                },
                text: analytics.genrePerformance.map(g => g.genre.toUpperCase()),
                textposition: 'middle center',
                textfont: { size: 7, color: COLORS.textPrimary },
                hovertemplate: '<b>%{text}</b><br>Avg Rating: %{x:.2f}<br>Avg Popularity: %{y:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'AVERAGE RATING', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'AVERAGE POPULARITY', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="VOTE COUNT DISTRIBUTION">
            <Plot
              data={[{
                type: 'bar',
                x: analytics.voteDistribution.map(v => v.label),
                y: analytics.voteDistribution.map(v => v.count),
                marker: {
                  color: analytics.voteDistribution.map((_, i) => {
                    const colors = [COLORS.accent, COLORS.yellow, COLORS.bgAccent, COLORS.blue, COLORS.green]
                    return colors[i]
                  }),
                  cornerradius: 4
                },
                hovertemplate: 'Votes: %{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'VOTE COUNT RANGE', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="RATING QUALITY MATRIX">
            <Plot
              data={[{
                type: 'scatter',
                mode: 'markers',
                x: data.map(show => show.vote_count),
                y: data.map(show => show.vote_average),
                marker: {
                  size: 2,
                  color: data.map(show => show.vote_count),
                  colorscale: [[0, COLORS.bgAccent], [0.5, COLORS.yellow], [1, COLORS.accent]],
                  opacity: 0.4,
                  colorbar: { title: { text: 'VOTES', font: { size: 10 } }, titleside: 'right', len: 0.5 }
                },
                hovertemplate: 'Votes: %{x}<br>Rating: %{y:.1f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 60, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'VOTE COUNT (LOG SCALE)', font: { size: 10 } }, type: 'log' },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'RATING', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section 5: Genre Deep Dive - 2x2 Grid */}
        <SectionHeader title="GENRE DEEP DIVE" icon="category" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
          <ChartCard title="GENRE CO-OCCURRENCE NETWORK">
            <Plot
              data={[{
                type: 'sankey',
                node: {
                  label: analytics.topGenres.slice(0, 8).map(([genre]) => genre.toUpperCase()),
                  color: COLOR_SEQUENCE.slice(0, 8),
                  thickness: 20
                },
                link: (() => {
                  const links: { source: number, target: number, value: number }[] = []
                  const genres = analytics.topGenres.slice(0, 8).map(([genre]) => genre)

                  genres.forEach((genre1, i) => {
                    genres.forEach((genre2, j) => {
                      if (i < j) {
                        const count = data.filter(show => {
                          const hasGenre1 = show.genres.some(g => GENRE_MAP[g] === genre1)
                          const hasGenre2 = show.genres.some(g => GENRE_MAP[g] === genre2)
                          return hasGenre1 && hasGenre2
                        }).length
                        if (count > 50) {
                          links.push({ source: i, target: j, value: count })
                        }
                      }
                    })
                  })
                  return links
                })()
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 20, r: 20, t: 20, b: 20 },
                height: 350
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="RATING DISTRIBUTION BY GENRE">
            <Plot
              data={analytics.topGenres.slice(0, 6).map(([genre], i) => ({
                type: 'violin',
                name: genre.toUpperCase(),
                y: data.filter(show =>
                  show.genres.some(g => GENRE_MAP[g] === genre)
                ).map(show => show.vote_average),
                box: { visible: true },
                meanline: { visible: true },
                fillcolor: COLOR_SEQUENCE[i],
                line: { width: 0 },
                opacity: 0.6,
                hovertemplate: '%{fullData.name}<br>Rating: %{y:.2f}<br><extra></extra>'
              }))}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 60 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, tickfont: { size: 9 } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'RATING', font: { size: 10 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="DECADE-GENRE HEATMAP">
            <Plot
              data={[{
                type: 'heatmap',
                z: analytics.topGenres.slice(0, 8).map(([genre]) =>
                  analytics.decades.map(([decade]) => {
                    const decadeData = analytics.decadeGenreData[Number(decade)]
                    return decadeData ? (decadeData[genre] || 0) : 0
                  })
                ),
                x: analytics.decades.map(([decade]) => `${decade}s`),
                y: analytics.topGenres.slice(0, 8).map(([genre]) => genre.toUpperCase()),
                colorscale: [[0, COLORS.bgWhite], [0.5, COLORS.yellow], [1, COLORS.accent]],
                hovertemplate: 'Genre: %{y}<br>Decade: %{x}<br>Shows: %{z}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 100, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, tickfont: { size: 9 } },
                yaxis: { ...PLOTLY_THEME.yaxis, tickfont: { size: 9 } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="GENRE POPULARITY TRENDS">
            <Plot
              data={analytics.topGenres.slice(0, 5).map(([genre], i) => ({
                type: 'scatter',
                mode: 'lines',
                name: genre.toUpperCase(),
                x: analytics.yearTimeSeries.filter(([year]) => Number(year) >= 2010).map(([year]) => Number(year)),
                y: analytics.yearTimeSeries.filter(([year]) => Number(year) >= 2010).map(([year]) => {
                  const yearNum = Number(year)
                  const genreShows = data.filter(show =>
                    show.year === yearNum && show.genres.some(g => GENRE_MAP[g] === genre)
                  )
                  return genreShows.length
                }),
                line: { color: COLOR_SEQUENCE[i], width: 2 },
                hovertemplate: '%{fullData.name}<br>Year: %{x}<br>Shows: %{y}<br><extra></extra>'
              }))}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 20, t: 20, b: 40 },
                height: 350,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'YEAR', font: { size: 10 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 10 } } },
                showlegend: true,
                legend: { x: 0, y: 1, font: { size: 8 } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section 6: Final Insights - Full Width */}
        <SectionHeader title="COMPREHENSIVE VIEW" icon="insights" />
        <div className="grid grid-cols-1 gap-4">
          <ChartCard title="MULTI-DIMENSIONAL ANALYSIS">
            <Plot
              data={[{
                type: 'scatter3d',
                mode: 'markers',
                x: data.slice(0, 1000).map(show => show.vote_average),
                y: data.slice(0, 1000).map(show => Math.log10(show.popularity + 1)),
                z: data.slice(0, 1000).map(show => Math.log10(show.vote_count + 1)),
                marker: {
                  size: 2,
                  color: data.slice(0, 1000).map(show => show.vote_average),
                  colorscale: [[0, COLORS.accent], [0.5, COLORS.yellow], [1, COLORS.green]],
                  opacity: 0.8,
                  colorbar: { title: { text: 'RATING', font: { size: 10 } }, titleside: 'right' }
                },
                hovertemplate: 'Rating: %{x:.1f}<br>Log Popularity: %{y:.2f}<br>Log Votes: %{z:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 0, r: 0, t: 0, b: 0 },
                height: 400,
                scene: {
                  xaxis: { title: 'RATING', titlefont: { size: 10 } },
                  yaxis: { title: 'LOG POPULARITY', titlefont: { size: 10 } },
                  zaxis: { title: 'LOG VOTE COUNT', titlefont: { size: 10 } },
                  camera: { eye: { x: 1.5, y: 1.5, z: 1.5 } }
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>
      </main>
    </div>
  )
}

// Component definitions
interface KPICardProps {
  title: string
  value: string
  icon: string
  color: 'accent' | 'yellow' | 'blue' | 'green'
}

function KPICard({ title, value, icon, color }: KPICardProps) {
  const colorClasses = {
    accent: 'border-accent bg-accent/5',
    yellow: 'border-yellow bg-yellow/5',
    blue: 'border-blue bg-blue/5',
    green: 'border-green bg-green/5'
  }

  const iconColorClasses = {
    accent: 'text-accent',
    yellow: 'text-yellow',
    blue: 'text-blue',
    green: 'text-green'
  }

  return (
    <div className={`rounded-lg p-6 border-2 ${colorClasses[color]} hover:shadow-md transition-all duration-200`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`material-icons ${iconColorClasses[color]}`} style={{fontSize: '32px'}}>{icon}</span>
      </div>
      <div className="text-text-light text-xs mb-2 uppercase tracking-wider font-semibold">{title}</div>
      <div className="text-2xl font-bold text-text-primary">{value}</div>
    </div>
  )
}

interface ChartCardProps {
  title: string
  children: React.ReactNode
}

function ChartCard({ title, children }: ChartCardProps) {
  return (
    <div className="bg-bg-white rounded-lg p-4 border-2 border-border hover:shadow-md transition-all duration-200">
      <h2 className="text-xs font-bold text-text-primary mb-3 uppercase tracking-wider">{title}</h2>
      {children}
    </div>
  )
}

interface SectionHeaderProps {
  title: string
  icon: string
}

function SectionHeader({ title, icon }: SectionHeaderProps) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="material-icons text-accent" style={{fontSize: '28px'}}>{icon}</span>
      <h2 className="text-xl font-bold text-text-primary uppercase tracking-wide">{title}</h2>
    </div>
  )
}

export default App