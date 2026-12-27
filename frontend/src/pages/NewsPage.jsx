import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertTriangle, ArrowUpRight, CalendarDays, ExternalLink, RefreshCw, Search, X } from 'lucide-react'
import { useNewsFeed } from '../hooks/useNewsFeed'
import './NewsPage.css'

const categories = [
  { id: 'all', label: 'All topics' },
  { id: 'tournament_announcements', label: 'Tournament announcements' },
  { id: 'player_news', label: 'Player news' },
  { id: 'championship_updates', label: 'Championship updates' },
  { id: 'major_event_coverage', label: 'Major event coverage' },
  { id: 'general', label: 'Other chess news' },
]

function formatDate(value) {
  if (!value) return 'Date unavailable'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(date)
}

function ArticleCard({ article }) {
  return (
    <article className="feed-article">
      <div className="feed-article-topline">
        <span className={`feed-category feed-category-${article.category}`}>
          {article.categoryLabel}
        </span>
        <time dateTime={article.publishedAt ?? undefined}>
          <CalendarDays size={13} />
          {formatDate(article.publishedAt)}
        </time>
      </div>
      <h2>
        <a href={article.articleUrl} target="_blank" rel="noopener noreferrer">
          {article.title}
          <ExternalLink size={15} aria-label="Opens original article in a new tab" />
        </a>
      </h2>
      {article.excerpt && <p className="feed-article-excerpt">{article.excerpt}</p>}
      <footer className="feed-article-footer">
        <a href={article.sourceUrl} target="_blank" rel="noopener noreferrer">
          {article.sourceName}
          <ArrowUpRight size={13} />
        </a>
        <a className="read-original" href={article.articleUrl} target="_blank" rel="noopener noreferrer">
          Read original
          <ArrowUpRight size={13} />
        </a>
      </footer>
    </article>
  )
}

function LoadingState() {
  return (
    <div className="news-loading" aria-label="Loading chess news">
      {[0, 1, 2, 3].map((item) => (
        <div className="news-loading-card" key={item}>
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  )
}

export default function NewsPage() {
  const { feed, loading, error, retry } = useNewsFeed()
  const [searchParams] = useSearchParams()
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') ?? '')
  const [period, setPeriod] = useState('latest')
  const [category, setCategory] = useState('all')

  const articles = useMemo(() => {
    const allArticles = feed?.articles ?? []
    const query = searchQuery.trim().toLocaleLowerCase()
    const now = feed?.fetchedAt ? Date.parse(feed.fetchedAt) : 0
    const weekStart = now - 7 * 24 * 60 * 60 * 1000

    return allArticles.filter((article) => {
      if (period === 'week') {
        const publishedAt = article.publishedAt ? Date.parse(article.publishedAt) : Number.NaN
        if (Number.isNaN(publishedAt) || publishedAt < weekStart || publishedAt > now) {
          return false
        }
      }
      if (category !== 'all' && article.category !== category) return false
      if (!query) return true

      return [
        article.title,
        article.excerpt,
        article.sourceName,
        article.categoryLabel,
      ].some((value) => value?.toLocaleLowerCase().includes(query))
    })
  }, [category, feed, period, searchQuery])

  const unavailableSources = feed?.sources?.filter((source) => source.status === 'unavailable') ?? []

  return (
    <section className="news-hub" aria-labelledby="news-title">
      <div className="news-hub-heading">
        <div>
          <p className="news-hub-eyebrow"><span /> THE CHESS DESK</p>
          <h1 id="news-title">News, <em>in the making.</em></h1>
          <p className="news-hub-intro">
            The latest moves across the chess world — from the people who cover it.
          </p>
        </div>
        <div className="news-hub-stamp">
          <span>FEEDS FROM</span>
          <strong>{feed?.sources?.length ?? 3} CHESS SOURCES</strong>
        </div>
      </div>

      <div className="news-feed-bar">
        <div className="news-period-tabs" role="tablist" aria-label="News time period">
          <button
            type="button"
            role="tab"
            aria-selected={period === 'latest'}
            className={period === 'latest' ? 'period-tab-active' : ''}
            onClick={() => setPeriod('latest')}
          >
            Latest
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={period === 'week'}
            className={period === 'week' ? 'period-tab-active' : ''}
            onClick={() => setPeriod('week')}
          >
            This week
            <span>7 days</span>
          </button>
        </div>
        <label className="news-search">
          <Search size={16} />
          <input
            type="search"
            aria-label="Search news articles"
            placeholder="Search stories, players, sources..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
          />
          {searchQuery && (
            <button type="button" aria-label="Clear search" onClick={() => setSearchQuery('')}>
              <X size={14} />
            </button>
          )}
        </label>
      </div>

      <div className="news-category-list" aria-label="Filter by news category">
        {categories.map((item) => (
          <button
            className={category === item.id ? 'news-filter-active' : ''}
            key={item.id}
            type="button"
            aria-pressed={category === item.id}
            onClick={() => setCategory(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {unavailableSources.length > 0 && (
        <div className="news-source-warning" role="status">
          <AlertTriangle size={16} />
          <span>
            Some sources could not be refreshed: {unavailableSources.map((source) => source.name).join(', ')}.
            Showing articles from available feeds.
          </span>
        </div>
      )}

      <div className="news-results-heading">
        <h2>{period === 'week' ? 'This week in chess' : 'Latest stories'}</h2>
        {!loading && !error && (
          <span>{articles.length} {articles.length === 1 ? 'story' : 'stories'}</span>
        )}
      </div>

      {loading && <LoadingState />}

      {!loading && error && (
        <div className="news-state-card" role="alert">
          <div className="news-state-icon"><AlertTriangle size={19} /></div>
          <h2>News feeds are unavailable</h2>
          <p>We couldn’t reach the chess news sources. Check back or try again.</p>
          <button type="button" onClick={retry}><RefreshCw size={14} /> Try again</button>
        </div>
      )}

      {!loading && !error && articles.length === 0 && (
        <div className="news-state-card">
          <div className="news-state-icon"><Search size={19} /></div>
          <h2>No stories match those filters</h2>
          <p>Try another search or clear the topic filter to see more chess news.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('all')
              setSearchQuery('')
              setPeriod('latest')
            }}
          >
            Clear filters
          </button>
        </div>
      )}

      {!loading && !error && articles.length > 0 && (
        <div className="news-article-list">
          {articles.map((article) => <ArticleCard article={article} key={article.id} />)}
        </div>
      )}

      {feed?.fetchedAt && (
        <p className="news-feed-updated">
          <RefreshCw size={12} />
          Feed checked {formatDate(feed.fetchedAt)}
        </p>
      )}
    </section>
  )
}
