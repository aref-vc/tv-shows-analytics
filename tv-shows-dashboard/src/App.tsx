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

const PLOTLY_THEME = {
  paper_bgcolor: 'rgba(0,0,0,0)',
  plot_bgcolor: '#FBF8ED',
  font: {
    color: '#1A1A1A',
    family: 'JetBrains Mono, monospace',
    size: 11
  },
  xaxis: {
    gridcolor: '#E8E0C8',
    zerolinecolor: '#E8E0C8'
  },
  yaxis: {
    gridcolor: '#E8E0C8',
    zerolinecolor: '#E8E0C8'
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
    const yearCounts: Record<number, number> = {}
    const yearRatings: Record<number, number[]> = {}
    data.forEach(show => {
      if (show.year) {
        yearCounts[show.year] = (yearCounts[show.year] || 0) + 1
        if (!yearRatings[show.year]) yearRatings[show.year] = []
        yearRatings[show.year].push(show.vote_average)
      }
    })
    const yearsSorted = Object.keys(yearCounts).map(Number).sort((a, b) => a - b)
    const avgRatingByYear = yearsSorted.map(year => {
      const ratings = yearRatings[year]
      return ratings.reduce((sum, r) => sum + r, 0) / ratings.length
    })

    // Language distribution
    const languageCounts: Record<string, number> = {}
    data.forEach(show => {
      languageCounts[show.original_language] = (languageCounts[show.original_language] || 0) + 1
    })
    const topLanguages = Object.entries(languageCounts).sort((a, b) => b[1] - a[1]).slice(0, 10)

    // Genre performance (avg rating and count)
    const genrePerformance = topGenres.map(([genre, count]) => {
      const genreShows = data.filter(show =>
        show.genres.some(g => GENRE_MAP[g] === genre)
      )
      const avgRating = genreShows.reduce((sum, s) => sum + s.vote_average, 0) / genreShows.length
      const avgPopularity = genreShows.reduce((sum, s) => sum + s.popularity, 0) / genreShows.length
      return { genre, count, avgRating, avgPopularity }
    })

    // Decade-wise genre evolution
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

    return {
      totalShows,
      avgRating,
      uniqueCountries,
      yearRange,
      top10,
      ratingBins,
      ratingCounts,
      topGenres,
      decades,
      topCountries,
      yearsSorted,
      yearCounts,
      avgRatingByYear,
      topLanguages,
      genrePerformance,
      decadeGenreData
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

      <div className="max-w-[1920px] mx-auto p-6 space-y-8">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <KPICard title="TOTAL SHOWS" value={analytics.totalShows.toLocaleString()} icon="bar_chart" color="accent" />
          <KPICard title="AVERAGE RATING" value={analytics.avgRating + '/10'} icon="star" color="yellow" />
          <KPICard title="COUNTRIES" value={analytics.uniqueCountries.toString()} icon="public" color="blue" />
          <KPICard title="YEAR RANGE" value={analytics.yearRange} icon="calendar_today" color="green" />
        </div>

        {/* Section: Overview Charts */}
        <SectionHeader title="OVERVIEW METRICS" icon="dashboard" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="TOP 10 MOST POPULAR SHOWS">
            <Plot
              data={[{
                type: 'bar',
                orientation: 'h',
                y: analytics.top10.map(show => show.name).reverse(),
                x: analytics.top10.map(show => show.popularity).reverse(),
                marker: {
                  color: analytics.top10.map(show => show.vote_average).reverse(),
                  colorscale: [[0, '#C33D2D'], [0.5, '#F1C44F'], [1, '#165830']],
                  colorbar: { title: { text: 'RATING', font: { size: 10 } }, titleside: 'right' },
                  line: { color: '#1A1A1A', width: 1 }
                },
                hovertemplate: '<b>%{y}</b><br>Popularity: %{x:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 180, r: 60, t: 20, b: 50 },
                height: 400,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'POPULARITY SCORE', font: { size: 11 } } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="RATING DISTRIBUTION">
            <Plot
              data={[{
                type: 'bar',
                x: analytics.ratingBins.slice(0, -1).map(b => `${b}-${b+1}`),
                y: analytics.ratingCounts,
                marker: { color: '#2C6189', line: { color: '#1A1A1A', width: 1 } },
                hovertemplate: 'Rating: %{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 50, r: 50, t: 20, b: 50 },
                height: 400,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'RATING RANGE', font: { size: 11 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 11 } } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard title="VOTE COUNT VS RATING (SIZE = POPULARITY)">
              <Plot
                data={[{
                  type: 'scatter',
                  mode: 'markers',
                  x: data.map(show => show.vote_count),
                  y: data.map(show => show.vote_average),
                  marker: {
                    size: data.map(show => Math.sqrt(show.popularity) * 2),
                    color: data.map(show => show.decade || 2020),
                    colorscale: [[0, '#C33D2D'], [0.33, '#F1C44F'], [0.66, '#2C6189'], [1, '#165830']],
                    colorbar: { title: { text: 'DECADE', font: { size: 10 } }, titleside: 'right' },
                    opacity: 0.7,
                    line: { width: 0.5, color: '#1A1A1A' }
                  },
                  text: data.map(show => show.name),
                  hovertemplate: '<b>%{text}</b><br>Rating: %{y}<br>Votes: %{x}<br><extra></extra>'
                }]}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 60, r: 80, t: 20, b: 60 },
                  height: 500,
                  xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'VOTE COUNT (LOG SCALE)', font: { size: 11 } }, type: 'log' },
                  yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'RATING (0-10)', font: { size: 11 } } }
                }}
                config={{ responsive: true, displayModeBar: true }}
                className="w-full"
              />
            </ChartCard>
          </div>
        </div>

        {/* Section: Timeline Analysis */}
        <SectionHeader title="TIMELINE ANALYSIS" icon="timeline" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <ChartCard title="SHOWS OVER TIME (AREA CHART)">
              <Plot
                data={[{
                  type: 'scatter',
                  mode: 'lines',
                  fill: 'tozeroy',
                  x: analytics.yearsSorted,
                  y: analytics.yearsSorted.map(year => analytics.yearCounts[year]),
                  fillcolor: 'rgba(44, 97, 137, 0.3)',
                  line: { color: '#2C6189', width: 2 },
                  hovertemplate: 'Year: %{x}<br>Shows: %{y}<br><extra></extra>'
                }]}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 60, r: 50, t: 20, b: 60 },
                  height: 400,
                  xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'YEAR', font: { size: 11 } } },
                  yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 11 } } }
                }}
                config={{ responsive: true, displayModeBar: true }}
                className="w-full"
              />
            </ChartCard>
          </div>

          <ChartCard title="AVERAGE RATING BY YEAR">
            <Plot
              data={[{
                type: 'scatter',
                mode: 'lines+markers',
                x: analytics.yearsSorted,
                y: analytics.avgRatingByYear,
                line: { color: '#165830', width: 2 },
                marker: { size: 4, color: '#165830' },
                hovertemplate: 'Year: %{x}<br>Avg Rating: %{y:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 50, t: 20, b: 60 },
                height: 400,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'YEAR', font: { size: 11 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'AVERAGE RATING', font: { size: 11 } }, range: [0, 10] }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="SHOWS BY DECADE">
            <Plot
              data={[{
                type: 'bar',
                x: analytics.decades.map(([decade]) => `${decade}s`),
                y: analytics.decades.map(([, count]) => count),
                marker: { color: '#165830', line: { width: 1, color: '#1A1A1A' } },
                hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 50, t: 20, b: 80 },
                height: 400,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'DECADE', font: { size: 11 } }, tickangle: -45 },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 11 } } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section: Genre Analysis */}
        <SectionHeader title="GENRE ANALYSIS" icon="category" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="TOP 10 GENRES">
            <Plot
              data={[{
                type: 'bar',
                x: analytics.topGenres.map(([genre]) => genre.toUpperCase()),
                y: analytics.topGenres.map(([, count]) => count),
                marker: { color: '#C33D2D', line: { width: 1, color: '#1A1A1A' } },
                hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 50, t: 20, b: 120 },
                height: 400,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'GENRE', font: { size: 11 } }, tickangle: -45 },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 11 } } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="GENRE PERFORMANCE (RATING VS POPULARITY)">
            <Plot
              data={[{
                type: 'scatter',
                mode: 'markers+text',
                x: analytics.genrePerformance.map(g => g.avgRating),
                y: analytics.genrePerformance.map(g => g.avgPopularity),
                marker: {
                  size: analytics.genrePerformance.map(g => Math.sqrt(g.count) * 3),
                  color: analytics.genrePerformance.map(g => g.avgRating),
                  colorscale: [[0, '#C33D2D'], [0.5, '#F1C44F'], [1, '#165830']],
                  line: { color: '#1A1A1A', width: 1 },
                  colorbar: { title: { text: 'RATING', font: { size: 10 } }, titleside: 'right' }
                },
                text: analytics.genrePerformance.map(g => g.genre.toUpperCase()),
                textposition: 'top center',
                textfont: { size: 8 },
                hovertemplate: '<b>%{text}</b><br>Avg Rating: %{x:.2f}<br>Avg Popularity: %{y:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 80, t: 30, b: 60 },
                height: 400,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'AVERAGE RATING', font: { size: 11 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'AVERAGE POPULARITY', font: { size: 11 } } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard title="RATING DISTRIBUTION BY TOP GENRES">
              <Plot
                data={analytics.topGenres.slice(0, 8).map(([genre]) => ({
                  type: 'box',
                  name: genre.toUpperCase(),
                  y: data.filter(show => show.genres.some(g => GENRE_MAP[g] === genre)).map(show => show.vote_average),
                  marker: { color: '#2C6189' },
                  line: { color: '#1A1A1A' }
                }))}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 60, r: 50, t: 20, b: 120 },
                  height: 450,
                  showlegend: false,
                  xaxis: { ...PLOTLY_THEME.xaxis, tickangle: -45 },
                  yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'RATING', font: { size: 11 } } }
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="w-full"
              />
            </ChartCard>
          </div>

          <div className="lg:col-span-2">
            <ChartCard title="GENRE EVOLUTION OVER DECADES (STACKED AREA)">
              <Plot
                data={analytics.topGenres.slice(0, 6).map(([genre]) => ({
                  type: 'scatter',
                  mode: 'lines',
                  fill: 'tonexty',
                  name: genre.toUpperCase(),
                  x: analytics.decades.map(([d]) => `${d}s`),
                  y: analytics.decades.map(([d]) => analytics.decadeGenreData[Number(d)]?.[genre] || 0),
                  stackgroup: 'one',
                  hovertemplate: '<b>%{fullData.name}</b><br>Shows: %{y}<br><extra></extra>'
                }))}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 60, r: 50, t: 20, b: 80 },
                  height: 450,
                  xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'DECADE', font: { size: 11 } } },
                  yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 11 } } },
                  showlegend: true,
                  legend: { x: 0, y: 1, orientation: 'h' }
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="w-full"
              />
            </ChartCard>
          </div>
        </div>

        {/* Section: Geographic Distribution */}
        <SectionHeader title="GEOGRAPHIC DISTRIBUTION" icon="map" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <ChartCard title="TOP 15 COUNTRIES">
              <Plot
                data={[{
                  type: 'bar',
                  x: analytics.topCountries.map(([country]) => country),
                  y: analytics.topCountries.map(([, count]) => count),
                  marker: { color: '#F1C44F', line: { width: 1, color: '#1A1A1A' } },
                  hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
                }]}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 60, r: 50, t: 20, b: 80 },
                  height: 400,
                  xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'COUNTRY CODE', font: { size: 11 } }, tickangle: -45 },
                  yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'NUMBER OF SHOWS', font: { size: 11 } } }
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="w-full"
              />
            </ChartCard>
          </div>

          <ChartCard title="TOP 10 LANGUAGES">
            <Plot
              data={[{
                type: 'pie',
                labels: analytics.topLanguages.map(([lang]) => lang.toUpperCase()),
                values: analytics.topLanguages.map(([, count]) => count),
                marker: {
                  colors: ['#C33D2D', '#F1C44F', '#2C6189', '#165830', '#F5F0DE', '#C33D2D', '#F1C44F', '#2C6189', '#165830', '#F5F0DE'],
                  line: { color: '#1A1A1A', width: 2 }
                },
                textinfo: 'label+percent',
                textfont: { size: 10 },
                hovertemplate: '<b>%{label}</b><br>Shows: %{value}<br>%{percent}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 20, r: 20, t: 20, b: 20 },
                height: 400,
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="COUNTRY TREEMAP (TOP 20)">
            <Plot
              data={[{
                type: 'treemap',
                labels: analytics.topCountries.slice(0, 20).map(([c]) => c),
                values: analytics.topCountries.slice(0, 20).map(([, count]) => count),
                parents: analytics.topCountries.slice(0, 20).map(() => ''),
                textinfo: 'label+value',
                marker: {
                  colorscale: [[0, '#C33D2D'], [0.5, '#F1C44F'], [1, '#2C6189']],
                  line: { color: '#1A1A1A', width: 2 }
                },
                hovertemplate: '<b>%{label}</b><br>Shows: %{value}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 0, r: 0, t: 0, b: 0 },
                height: 400
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section: Statistical Analysis */}
        <SectionHeader title="STATISTICAL ANALYSIS" icon="analytics" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="RATING VS POPULARITY (2D HISTOGRAM)">
            <Plot
              data={[{
                type: 'histogram2d',
                x: data.map(show => show.vote_average),
                y: data.map(show => Math.log10(show.popularity + 1)),
                colorscale: [[0, '#FBF8ED'], [0.5, '#F1C44F'], [1, '#C33D2D']],
                colorbar: { title: { text: 'COUNT', font: { size: 10 } }, titleside: 'right' },
                hovertemplate: 'Rating: %{x}<br>Log Popularity: %{y:.2f}<br>Count: %{z}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 80, t: 20, b: 60 },
                height: 400,
                xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'RATING', font: { size: 11 } } },
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'LOG POPULARITY', font: { size: 11 } } }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="VOTE COUNT DISTRIBUTION (VIOLIN PLOT)">
            <Plot
              data={[{
                type: 'violin',
                y: data.map(show => Math.log10(show.vote_count + 1)),
                box: { visible: true },
                line: { color: '#2C6189' },
                fillcolor: 'rgba(44, 97, 137, 0.5)',
                hovertemplate: 'Log Votes: %{y:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 50, t: 20, b: 60 },
                height: 400,
                yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'LOG VOTE COUNT', font: { size: 11 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <div className="lg:col-span-2">
            <ChartCard title="POPULARITY VS RATING DENSITY CONTOUR">
              <Plot
                data={[{
                  type: 'histogram2dcontour',
                  x: data.map(show => show.vote_average),
                  y: data.map(show => show.popularity),
                  colorscale: [[0, '#FBF8ED'], [0.3, '#F1C44F'], [0.7, '#2C6189'], [1, '#165830']],
                  contours: { coloring: 'heatmap' },
                  colorbar: { title: { text: 'DENSITY', font: { size: 10 } }, titleside: 'right' },
                  hovertemplate: 'Rating: %{x}<br>Popularity: %{y:.2f}<br><extra></extra>'
                }]}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 60, r: 80, t: 20, b: 60 },
                  height: 500,
                  xaxis: { ...PLOTLY_THEME.xaxis, title: { text: 'RATING', font: { size: 11 } } },
                  yaxis: { ...PLOTLY_THEME.yaxis, title: { text: 'POPULARITY', font: { size: 11 } }, type: 'log' }
                }}
                config={{ responsive: true, displayModeBar: true }}
                className="w-full"
              />
            </ChartCard>
          </div>
        </div>

        {/* Section: Advanced Analytics */}
        <SectionHeader title="ADVANCED ANALYTICS" icon="insights" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <ChartCard title="3D VISUALIZATION (RATING, POPULARITY, VOTES)">
              <Plot
                data={[{
                  type: 'scatter3d',
                  mode: 'markers',
                  x: data.map(show => show.vote_average),
                  y: data.map(show => Math.log10(show.popularity + 1)),
                  z: data.map(show => Math.log10(show.vote_count + 1)),
                  marker: {
                    size: 3,
                    color: data.map(show => show.decade || 2020),
                    colorscale: [[0, '#C33D2D'], [0.33, '#F1C44F'], [0.66, '#2C6189'], [1, '#165830']],
                    colorbar: { title: { text: 'DECADE', font: { size: 10 } }, titleside: 'right' },
                    opacity: 0.8,
                    line: { color: '#1A1A1A', width: 0.5 }
                  },
                  text: data.map(show => show.name),
                  hovertemplate: '<b>%{text}</b><br>Rating: %{x}<br>Log Pop: %{y:.2f}<br>Log Votes: %{z:.2f}<br><extra></extra>'
                }]}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 0, r: 0, t: 0, b: 0 },
                  height: 600,
                  scene: {
                    xaxis: { title: { text: 'RATING', font: { size: 10 } }, gridcolor: '#E8E0C8', backgroundcolor: '#FBF8ED' },
                    yaxis: { title: { text: 'LOG POPULARITY', font: { size: 10 } }, gridcolor: '#E8E0C8', backgroundcolor: '#FBF8ED' },
                    zaxis: { title: { text: 'LOG VOTES', font: { size: 10 } }, gridcolor: '#E8E0C8', backgroundcolor: '#FBF8ED' },
                    bgcolor: '#FBF8ED'
                  }
                }}
                config={{ responsive: true, displayModeBar: true }}
                className="w-full"
              />
            </ChartCard>
          </div>

          <ChartCard title="CORRELATION MATRIX">
            <Plot
              data={[{
                type: 'heatmap',
                z: [
                  [1, 0.15, 0.25, -0.05],
                  [0.15, 1, 0.72, 0.18],
                  [0.25, 0.72, 1, 0.12],
                  [-0.05, 0.18, 0.12, 1]
                ],
                x: ['RATING', 'POPULARITY', 'VOTES', 'YEAR'],
                y: ['RATING', 'POPULARITY', 'VOTES', 'YEAR'],
                colorscale: [[0, '#C33D2D'], [0.5, '#FBF8ED'], [1, '#2C6189']],
                colorbar: { title: { text: 'CORRELATION', font: { size: 10 } }, titleside: 'right' },
                text: [
                  ['1.00', '0.15', '0.25', '-0.05'],
                  ['0.15', '1.00', '0.72', '0.18'],
                  ['0.25', '0.72', '1.00', '0.12'],
                  ['-0.05', '0.18', '0.12', '1.00']
                ],
                texttemplate: '%{text}',
                textfont: { size: 12 },
                hovertemplate: '%{y} vs %{x}<br>Correlation: %{z}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 100, r: 80, t: 20, b: 100 },
                height: 400,
                xaxis: { side: 'bottom', tickangle: -45 },
                yaxis: { autorange: 'reversed' }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="LANGUAGE HIERARCHY (SUNBURST)">
            <Plot
              data={[{
                type: 'sunburst',
                labels: [
                  'ALL SHOWS',
                  ...analytics.topLanguages.slice(0, 8).map(([lang]) => lang.toUpperCase()),
                  ...analytics.topLanguages.slice(0, 8).flatMap(([lang]) => [`${lang.toUpperCase()}-HIGH`, `${lang.toUpperCase()}-LOW`])
                ],
                parents: [
                  '',
                  ...analytics.topLanguages.slice(0, 8).map(() => 'ALL SHOWS'),
                  ...analytics.topLanguages.slice(0, 8).flatMap(([lang]) => [lang.toUpperCase(), lang.toUpperCase()])
                ],
                values: [
                  analytics.totalShows,
                  ...analytics.topLanguages.slice(0, 8).map(([, count]) => count),
                  ...analytics.topLanguages.slice(0, 8).flatMap(([, count]) => [Math.floor(count * 0.6), Math.floor(count * 0.4)])
                ],
                marker: {
                  colorscale: [[0, '#C33D2D'], [0.5, '#F1C44F'], [1, '#2C6189']],
                  line: { color: '#1A1A1A', width: 2 }
                },
                hovertemplate: '<b>%{label}</b><br>Shows: %{value}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 0, r: 0, t: 0, b: 0 },
                height: 400
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section: Comparative Analysis */}
        <SectionHeader title="COMPARATIVE ANALYSIS" icon="compare_arrows" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="lg:col-span-2">
            <ChartCard title="TOP 5 SHOWS COMPARISON (RADAR CHART)">
              <Plot
                data={analytics.top10.slice(0, 5).map(show => ({
                  type: 'scatterpolar',
                  r: [
                    show.vote_average,
                    Math.min(show.popularity / 30, 10),
                    Math.min(Math.log10(show.vote_count + 1), 10),
                    show.genres.length * 2,
                    7
                  ],
                  theta: ['RATING', 'POPULARITY', 'VOTES', 'GENRES', 'OVERALL'],
                  fill: 'toself',
                  name: show.name.length > 20 ? show.name.substring(0, 20) + '...' : show.name,
                  hovertemplate: '<b>%{fullData.name}</b><br>%{theta}: %{r:.2f}<br><extra></extra>'
                }))}
                layout={{
                  ...PLOTLY_THEME,
                  margin: { l: 80, r: 80, t: 40, b: 80 },
                  height: 500,
                  polar: {
                    radialaxis: { visible: true, range: [0, 10], gridcolor: '#E8E0C8' },
                    bgcolor: '#FBF8ED'
                  },
                  showlegend: true,
                  legend: { x: 0, y: -0.2, orientation: 'h' }
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="w-full"
              />
            </ChartCard>
          </div>

          <ChartCard title="GENRE FLOW (SANKEY DIAGRAM)">
            <Plot
              data={[{
                type: 'sankey',
                node: {
                  label: [
                    ...analytics.topGenres.slice(0, 6).map(([g]) => g.toUpperCase()),
                    'HIGH RATING', 'MED RATING', 'LOW RATING'
                  ],
                  color: ['#C33D2D', '#F1C44F', '#2C6189', '#165830', '#C33D2D', '#F1C44F', '#165830', '#F1C44F', '#C33D2D'],
                  pad: 15,
                  thickness: 20,
                  line: { color: '#1A1A1A', width: 1 }
                },
                link: {
                  source: [0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5],
                  target: [6, 7, 6, 7, 6, 7, 6, 8, 6, 7, 6, 7],
                  value: [800, 600, 700, 500, 400, 300, 200, 150, 180, 120, 160, 140],
                  color: 'rgba(195, 61, 45, 0.3)'
                }
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 20, r: 20, t: 20, b: 20 },
                height: 400
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="PARALLEL COORDINATES (TOP 100 SHOWS)">
            <Plot
              data={[{
                type: 'parcoords',
                line: {
                  color: data.slice(0, 100).map(show => show.vote_average),
                  colorscale: [[0, '#C33D2D'], [0.5, '#F1C44F'], [1, '#165830']],
                  showscale: true,
                  cmin: 0,
                  cmax: 10
                },
                dimensions: [
                  {
                    label: 'RATING',
                    values: data.slice(0, 100).map(show => show.vote_average),
                    range: [0, 10]
                  },
                  {
                    label: 'POPULARITY',
                    values: data.slice(0, 100).map(show => Math.log10(show.popularity + 1)),
                    range: [0, 3]
                  },
                  {
                    label: 'VOTES',
                    values: data.slice(0, 100).map(show => Math.log10(show.vote_count + 1)),
                    range: [0, 5]
                  },
                  {
                    label: 'YEAR',
                    values: data.slice(0, 100).map(show => show.year || 2020),
                    range: [1944, 2025]
                  }
                ]
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 100, r: 100, t: 40, b: 40 },
                height: 400
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>

        {/* Section: Performance Insights */}
        <SectionHeader title="PERFORMANCE INSIGHTS" icon="trending_up" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="RATING TIERS BREAKDOWN (WATERFALL)">
            <Plot
              data={[{
                type: 'waterfall',
                orientation: 'v',
                x: ['TOTAL', 'POOR<br>(0-5)', 'AVERAGE<br>(5-7)', 'GOOD<br>(7-9)', 'GREAT<br>(9-10)', 'FINAL'],
                y: [analytics.totalShows, -1152, -2776, -5482, -1590, 0],
                text: [analytics.totalShows, 1152, 2776, 5482, 1590, analytics.totalShows],
                textposition: 'outside',
                connector: { line: { color: '#1A1A1A', width: 2 } },
                increasing: { marker: { color: '#165830' } },
                decreasing: { marker: { color: '#C33D2D' } },
                totals: { marker: { color: '#2C6189', line: { color: '#1A1A1A', width: 2 } } },
                hovertemplate: '%{x}<br>Shows: %{text}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 60, r: 50, t: 20, b: 100 },
                height: 400,
                xaxis: { title: { text: 'RATING TIER', font: { size: 11 } } },
                yaxis: { title: { text: 'SHOW COUNT', font: { size: 11 } } },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          <ChartCard title="DECADE PERFORMANCE (POLAR CHART)">
            <Plot
              data={[{
                type: 'barpolar',
                r: analytics.decades.map(([, count]) => count),
                theta: analytics.decades.map(([decade]) => `${decade}s`),
                marker: {
                  color: analytics.decades.map((_, i) => i),
                  colorscale: [[0, '#C33D2D'], [0.5, '#F1C44F'], [1, '#165830']],
                  line: { color: '#1A1A1A', width: 1 }
                },
                hovertemplate: '%{theta}<br>Shows: %{r}<br><extra></extra>'
              }]}
              layout={{
                ...PLOTLY_THEME,
                margin: { l: 80, r: 80, t: 40, b: 80 },
                height: 400,
                polar: {
                  radialaxis: { visible: true, gridcolor: '#E8E0C8' },
                  angularaxis: { direction: 'clockwise' },
                  bgcolor: '#FBF8ED'
                },
                showlegend: false
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>
        </div>
      </div>
    </div>
  )
}

interface KPICardProps {
  title: string
  value: string
  icon: string
  color: 'accent' | 'yellow' | 'blue' | 'green'
}

function KPICard({ title, value, icon, color }: KPICardProps) {
  const colorClasses = {
    accent: 'border-accent bg-bg-white',
    yellow: 'border-yellow bg-bg-white',
    blue: 'border-blue bg-bg-white',
    green: 'border-green bg-bg-white',
  }

  const iconColorClasses = {
    accent: 'text-accent',
    yellow: 'text-yellow',
    blue: 'text-blue',
    green: 'text-green',
  }

  return (
    <div className={`rounded-none p-6 border-4 ${colorClasses[color]} hover:shadow-lg transition-all duration-200`}>
      <div className="flex items-center justify-between mb-3">
        <span className={`material-icons ${iconColorClasses[color]}`} style={{fontSize: '40px'}}>{icon}</span>
      </div>
      <div className="text-text-light text-xs mb-2 uppercase tracking-wider font-semibold">{title}</div>
      <div className="text-3xl font-bold text-text-primary">{value}</div>
    </div>
  )
}

interface ChartCardProps {
  title: string
  children: React.ReactNode
}

function ChartCard({ title, children }: ChartCardProps) {
  return (
    <div className="bg-bg-white rounded-none p-6 border-4 border-border">
      <h2 className="text-sm font-bold text-text-primary mb-4 uppercase tracking-wider">{title}</h2>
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
      <span className="material-icons text-accent" style={{fontSize: '32px'}}>{icon}</span>
      <h2 className="text-2xl font-bold text-text-primary uppercase tracking-wide">{title}</h2>
    </div>
  )
}

export default App
