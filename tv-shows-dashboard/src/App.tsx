import { useEffect, useState } from 'react'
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

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-main flex items-center justify-center">
        <div className="text-2xl text-accent font-mono">LOADING TV SHOWS DATA...</div>
      </div>
    )
  }

  // Calculate stats
  const totalShows = data.length
  const avgRating = (data.reduce((sum, show) => sum + show.vote_average, 0) / data.length).toFixed(2)
  const uniqueCountries = new Set(data.flatMap(show => show.countries)).size
  const years = data.filter(show => show.year).map(show => show.year!)
  const yearRange = years.length > 0 ? `${Math.min(...years)}-${Math.max(...years)}` : 'N/A'

  // Top 10 shows by popularity
  const top10 = [...data]
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, 10)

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

  const topGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  // Decade distribution
  const decadeCounts: Record<number, number> = {}
  data.forEach(show => {
    if (show.decade) {
      decadeCounts[show.decade] = (decadeCounts[show.decade] || 0) + 1
    }
  })

  const decades = Object.entries(decadeCounts)
    .sort((a, b) => Number(a[0]) - Number(b[0]))

  // Country distribution
  const countryCounts: Record<string, number> = {}
  data.forEach(show => {
    show.countries.forEach(country => {
      countryCounts[country] = (countryCounts[country] || 0) + 1
    })
  })

  const topCountries = Object.entries(countryCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)

  // Plotly theme
  const plotlyLayout = {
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

      <div className="max-w-[1920px] mx-auto p-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="TOTAL SHOWS"
            value={totalShows.toLocaleString()}
            icon="bar_chart"
            color="accent"
          />
          <KPICard
            title="AVERAGE RATING"
            value={avgRating + '/10'}
            icon="star"
            color="yellow"
          />
          <KPICard
            title="COUNTRIES"
            value={uniqueCountries.toString()}
            icon="public"
            color="blue"
          />
          <KPICard
            title="YEAR RANGE"
            value={yearRange}
            icon="calendar_today"
            color="green"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 10 Shows */}
          <ChartCard title="TOP 10 MOST POPULAR SHOWS">
            <Plot
              data={[{
                type: 'bar',
                orientation: 'h',
                y: top10.map(show => show.name).reverse(),
                x: top10.map(show => show.popularity).reverse(),
                marker: {
                  color: top10.map(show => show.vote_average).reverse(),
                  colorscale: [
                    [0, '#C33D2D'],
                    [0.5, '#F1C44F'],
                    [1, '#165830']
                  ],
                  colorbar: {
                    title: { text: 'RATING', font: { size: 10 } },
                    titleside: 'right'
                  },
                  line: { color: '#1A1A1A', width: 1 }
                },
                hovertemplate: '<b>%{y}</b><br>Popularity: %{x:.2f}<br><extra></extra>'
              }]}
              layout={{
                ...plotlyLayout,
                margin: { l: 180, r: 60, t: 20, b: 50 },
                height: 400,
                xaxis: {
                  ...plotlyLayout.xaxis,
                  title: { text: 'POPULARITY SCORE', font: { size: 11 } }
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          {/* Rating Distribution */}
          <ChartCard title="RATING DISTRIBUTION">
            <Plot
              data={[{
                type: 'bar',
                x: ratingBins.slice(0, -1).map(b => `${b}-${b+1}`),
                y: ratingCounts,
                marker: {
                  color: '#2C6189',
                  line: { color: '#1A1A1A', width: 1 }
                },
                hovertemplate: 'Rating: %{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...plotlyLayout,
                margin: { l: 50, r: 50, t: 20, b: 50 },
                height: 400,
                xaxis: {
                  ...plotlyLayout.xaxis,
                  title: { text: 'RATING RANGE', font: { size: 11 } }
                },
                yaxis: {
                  ...plotlyLayout.yaxis,
                  title: { text: 'NUMBER OF SHOWS', font: { size: 11 } }
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          {/* Votes vs Rating Scatter - Full Width */}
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
                    colorscale: [
                      [0, '#C33D2D'],
                      [0.33, '#F1C44F'],
                      [0.66, '#2C6189'],
                      [1, '#165830']
                    ],
                    colorbar: {
                      title: { text: 'DECADE', font: { size: 10 } },
                      titleside: 'right'
                    },
                    opacity: 0.7,
                    line: { width: 0.5, color: '#1A1A1A' }
                  },
                  text: data.map(show => show.name),
                  hovertemplate: '<b>%{text}</b><br>Rating: %{y}<br>Votes: %{x}<br><extra></extra>'
                }]}
                layout={{
                  ...plotlyLayout,
                  margin: { l: 60, r: 80, t: 20, b: 60 },
                  height: 500,
                  xaxis: {
                    ...plotlyLayout.xaxis,
                    title: { text: 'VOTE COUNT (LOG SCALE)', font: { size: 11 } },
                    type: 'log'
                  },
                  yaxis: {
                    ...plotlyLayout.yaxis,
                    title: { text: 'RATING (0-10)', font: { size: 11 } }
                  }
                }}
                config={{ responsive: true, displayModeBar: true }}
                className="w-full"
              />
            </ChartCard>
          </div>

          {/* Top Genres */}
          <ChartCard title="TOP 10 GENRES">
            <Plot
              data={[{
                type: 'bar',
                x: topGenres.map(([genre]) => genre.toUpperCase()),
                y: topGenres.map(([, count]) => count),
                marker: {
                  color: '#C33D2D',
                  line: { width: 1, color: '#1A1A1A' }
                },
                hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...plotlyLayout,
                margin: { l: 60, r: 50, t: 20, b: 120 },
                height: 400,
                xaxis: {
                  ...plotlyLayout.xaxis,
                  title: { text: 'GENRE', font: { size: 11 } },
                  tickangle: -45
                },
                yaxis: {
                  ...plotlyLayout.yaxis,
                  title: { text: 'NUMBER OF SHOWS', font: { size: 11 } }
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          {/* Shows by Decade */}
          <ChartCard title="SHOWS BY DECADE">
            <Plot
              data={[{
                type: 'bar',
                x: decades.map(([decade]) => `${decade}s`),
                y: decades.map(([, count]) => count),
                marker: {
                  color: '#165830',
                  line: { width: 1, color: '#1A1A1A' }
                },
                hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                ...plotlyLayout,
                margin: { l: 60, r: 50, t: 20, b: 80 },
                height: 400,
                xaxis: {
                  ...plotlyLayout.xaxis,
                  title: { text: 'DECADE', font: { size: 11 } },
                  tickangle: -45
                },
                yaxis: {
                  ...plotlyLayout.yaxis,
                  title: { text: 'NUMBER OF SHOWS', font: { size: 11 } }
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </ChartCard>

          {/* Top Countries */}
          <div className="lg:col-span-2">
            <ChartCard title="TOP 15 COUNTRIES">
              <Plot
                data={[{
                  type: 'bar',
                  x: topCountries.map(([country]) => country),
                  y: topCountries.map(([, count]) => count),
                  marker: {
                    color: '#F1C44F',
                    line: { width: 1, color: '#1A1A1A' }
                  },
                  hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
                }]}
                layout={{
                  ...plotlyLayout,
                  margin: { l: 60, r: 50, t: 20, b: 80 },
                  height: 400,
                  xaxis: {
                    ...plotlyLayout.xaxis,
                    title: { text: 'COUNTRY CODE', font: { size: 11 } },
                    tickangle: -45
                  },
                  yaxis: {
                    ...plotlyLayout.yaxis,
                    title: { text: 'NUMBER OF SHOWS', font: { size: 11 } }
                  }
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="w-full"
              />
            </ChartCard>
          </div>

          {/* Genre vs Rating Box Plot */}
          <div className="lg:col-span-2">
            <ChartCard title="RATING DISTRIBUTION BY TOP GENRES">
              <Plot
                data={topGenres.slice(0, 8).map(([genre]) => ({
                  type: 'box',
                  name: genre.toUpperCase(),
                  y: data
                    .filter(show => show.genres.some(g => GENRE_MAP[g] === genre))
                    .map(show => show.vote_average),
                  marker: { color: '#2C6189' },
                  line: { color: '#1A1A1A' }
                }))}
                layout={{
                  ...plotlyLayout,
                  margin: { l: 60, r: 50, t: 20, b: 120 },
                  height: 450,
                  showlegend: false,
                  xaxis: {
                    ...plotlyLayout.xaxis,
                    tickangle: -45
                  },
                  yaxis: {
                    ...plotlyLayout.yaxis,
                    title: { text: 'RATING', font: { size: 11 } }
                  }
                }}
                config={{ responsive: true, displayModeBar: false }}
                className="w-full"
              />
            </ChartCard>
          </div>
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

export default App
