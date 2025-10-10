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
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="text-2xl text-accent">Loading TV Shows Data...</div>
      </div>
    )
  }

  // Calculate stats
  const totalShows = data.length
  const avgRating = (data.reduce((sum, show) => sum + show.vote_average, 0) / data.length).toFixed(2)
  const uniqueCountries = new Set(data.flatMap(show => show.countries)).size
  const years = data.filter(show => show.year).map(show => show.year!)
  const yearRange = years.length > 0 ? `${Math.min(...years)} - ${Math.max(...years)}` : 'N/A'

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
  const genreMap: Record<number, string> = {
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

  const genreCounts: Record<string, number> = {}
  data.forEach(show => {
    show.genres.forEach(genreId => {
      const genreName = genreMap[genreId] || `Genre ${genreId}`
      genreCounts[genreName] = (genreCounts[genreName] || 0) + 1
    })
  })

  const topGenres = Object.entries(genreCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <header className="bg-card-bg border-b border-accent/20 px-6 py-4">
        <h1 className="text-3xl font-bold text-white flex items-center gap-3">
          <span className="text-4xl">📺</span>
          TV Shows Analytics Dashboard
        </h1>
        <p className="text-gray-400 mt-1">Exploring 10,000 Popular TV Shows (1944-2025)</p>
      </header>

      <div className="max-w-[1920px] mx-auto p-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Total Shows"
            value={totalShows.toLocaleString()}
            icon="📊"
            color="accent"
          />
          <KPICard
            title="Average Rating"
            value={avgRating + '/10'}
            icon="⭐"
            color="warning"
          />
          <KPICard
            title="Countries"
            value={uniqueCountries.toString()}
            icon="🌍"
            color="success"
          />
          <KPICard
            title="Year Range"
            value={yearRange}
            icon="📅"
            color="accent"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top 10 Shows */}
          <div className="bg-card-bg rounded-xl p-6 border border-accent/20">
            <h2 className="text-xl font-bold text-white mb-4">Top 10 Most Popular Shows</h2>
            <Plot
              data={[{
                type: 'bar',
                orientation: 'h',
                y: top10.map(show => show.name).reverse(),
                x: top10.map(show => show.popularity).reverse(),
                marker: {
                  color: top10.map(show => show.vote_average).reverse(),
                  colorscale: [
                    [0, '#EF4444'],
                    [0.5, '#EAB308'],
                    [0.7, '#10B981'],
                    [1, '#8B5CF6']
                  ],
                  colorbar: {
                    title: 'Rating',
                    titleside: 'right'
                  }
                },
                hovertemplate: '<b>%{y}</b><br>Popularity: %{x:.2f}<br><extra></extra>'
              }]}
              layout={{
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: 'rgba(0,0,0,0)',
                font: { color: '#F1F5F9' },
                margin: { l: 200, r: 50, t: 20, b: 50 },
                height: 400,
                xaxis: {
                  title: 'Popularity Score',
                  gridcolor: '#334155'
                },
                yaxis: {
                  gridcolor: '#334155'
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </div>

          {/* Rating Distribution */}
          <div className="bg-card-bg rounded-xl p-6 border border-accent/20">
            <h2 className="text-xl font-bold text-white mb-4">Rating Distribution</h2>
            <Plot
              data={[{
                type: 'bar',
                x: ratingBins.slice(0, -1).map(b => `${b}-${b+1}`),
                y: ratingCounts,
                marker: {
                  color: ratingBins.slice(0, -1),
                  colorscale: [
                    [0, '#EF4444'],
                    [0.5, '#EAB308'],
                    [0.7, '#10B981'],
                    [1, '#8B5CF6']
                  ]
                },
                hovertemplate: 'Rating: %{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: 'rgba(0,0,0,0)',
                font: { color: '#F1F5F9' },
                margin: { l: 50, r: 50, t: 20, b: 50 },
                height: 400,
                xaxis: {
                  title: 'Rating Range',
                  gridcolor: '#334155'
                },
                yaxis: {
                  title: 'Number of Shows',
                  gridcolor: '#334155'
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
          </div>

          {/* Votes vs Rating Scatter */}
          <div className="bg-card-bg rounded-xl p-6 border border-accent/20 lg:col-span-2">
            <h2 className="text-xl font-bold text-white mb-4">Vote Count vs Rating (Size = Popularity)</h2>
            <Plot
              data={[{
                type: 'scatter',
                mode: 'markers',
                x: data.map(show => show.vote_count),
                y: data.map(show => show.vote_average),
                marker: {
                  size: data.map(show => Math.sqrt(show.popularity) * 2),
                  color: data.map(show => show.decade || 2020),
                  colorscale: 'Viridis',
                  colorbar: {
                    title: 'Decade',
                    titleside: 'right'
                  },
                  opacity: 0.6,
                  line: { width: 0.5, color: '#fff' }
                },
                text: data.map(show => show.name),
                hovertemplate: '<b>%{text}</b><br>Rating: %{y}<br>Votes: %{x}<br><extra></extra>'
              }]}
              layout={{
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: 'rgba(0,0,0,0)',
                font: { color: '#F1F5F9' },
                margin: { l: 60, r: 50, t: 20, b: 60 },
                height: 500,
                xaxis: {
                  title: 'Vote Count',
                  type: 'log',
                  gridcolor: '#334155'
                },
                yaxis: {
                  title: 'Rating (0-10)',
                  gridcolor: '#334155'
                }
              }}
              config={{ responsive: true, displayModeBar: true }}
              className="w-full"
            />
          </div>

          {/* Top Genres */}
          <div className="bg-card-bg rounded-xl p-6 border border-accent/20 lg:col-span-2">
            <h2 className="text-xl font-bold text-white mb-4">Top 10 Genres</h2>
            <Plot
              data={[{
                type: 'bar',
                x: topGenres.map(([genre]) => genre),
                y: topGenres.map(([, count]) => count),
                marker: {
                  color: '#3B82F6',
                  line: { width: 1, color: '#60A5FA' }
                },
                hovertemplate: '%{x}<br>Shows: %{y}<br><extra></extra>'
              }]}
              layout={{
                paper_bgcolor: 'rgba(0,0,0,0)',
                plot_bgcolor: 'rgba(0,0,0,0)',
                font: { color: '#F1F5F9' },
                margin: { l: 60, r: 50, t: 20, b: 100 },
                height: 400,
                xaxis: {
                  title: 'Genre',
                  gridcolor: '#334155',
                  tickangle: -45
                },
                yaxis: {
                  title: 'Number of Shows',
                  gridcolor: '#334155'
                }
              }}
              config={{ responsive: true, displayModeBar: false }}
              className="w-full"
            />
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
  color: 'accent' | 'success' | 'warning' | 'danger'
}

function KPICard({ title, value, icon, color }: KPICardProps) {
  const colorClasses = {
    accent: 'border-accent/30 bg-gradient-to-br from-accent/10 to-transparent',
    success: 'border-success/30 bg-gradient-to-br from-success/10 to-transparent',
    warning: 'border-warning/30 bg-gradient-to-br from-warning/10 to-transparent',
    danger: 'border-danger/30 bg-gradient-to-br from-danger/10 to-transparent',
  }

  return (
    <div className={`rounded-xl p-6 border ${colorClasses[color]} hover:shadow-lg transition-all duration-200`}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-4xl">{icon}</span>
      </div>
      <div className="text-gray-400 text-sm mb-1">{title}</div>
      <div className="text-3xl font-bold text-white">{value}</div>
    </div>
  )
}

export default App
