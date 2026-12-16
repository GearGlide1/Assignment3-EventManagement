import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CalendarDays, ChevronDown, GraduationCap, Layers, LayoutGrid, Search, X } from 'lucide-react'
import { categories } from '../services/events'
import { useData } from '../services/api'
import EventCard from '../components/EventCard'
import { Button } from '../components/ui/button'
import { Results } from '../components/Common'

function SearchBar({ filters, apply }) {
  const [date, setDate] = useState(filters.date || '')
  return (
    <form
      className="search-bar"
      role="search"
      onSubmit={(e) => {
        e.preventDefault()
        apply(Object.fromEntries(new FormData(e.currentTarget)))
      }}
    >
      <label>
        <Search />
        <input
          type="search"
          name="search"
          aria-label="Search events by title"
          placeholder="Search events by title..."
          maxLength={150}
          defaultValue={filters.search}
        />
      </label>
      <label>
        <Layers />
        <select name="category" aria-label="Category" defaultValue={filters.category}>
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
        <ChevronDown />
      </label>
      <label className="date-filter">
        <CalendarDays />
        <span>
          {date
            ? new Date(date + 'T00:00').toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'short',
                year: 'numeric',
              })
            : 'Any Date'}
        </span>
        <input
          type="date"
          aria-label="Event date"
          name="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          onClick={(e) => e.currentTarget.showPicker?.()}
        />
        {date ? (
          <button
            aria-label="Clear date"
            type="button"
            className="relative z-10"
            onClick={() => setDate('')}
          >
            <X />
          </button>
        ) : (
          <ChevronDown />
        )}
      </label>
      <Button>Search</Button>
    </form>
  )
}

export default function Browse() {
  const [params, setParams] = useSearchParams()
  const filters = Object.fromEntries(params)
  const past = filters.period === 'past'
  const period = past ? 'past' : 'upcoming'
  const { category, search, date } = filters
  const filtered = category || search || date
  function apply(changes) {
    const next = { period, search, date, category, ...changes }
    setParams(Object.entries(next).filter(([, value]) => value && value.trim()))
  }
  const query = new URLSearchParams({ period })
  for (const key of ['category', 'date', 'search']) if (filters[key]) query.set(key, filters[key])
  const state = useData('/events?' + query)
  const events = state.data?.events
  const clear = (
    <Button variant="ghost" size="sm" onClick={() => setParams({ period })}>
      <X className="size-4" />
      Clear filters
    </Button>
  )
  return (
    <>
      <section className="hero">
        <span className="eyebrow">
          <GraduationCap /> College Events Platform
        </span>
        <h1>
          Discover, Register &amp;
          <br /> Participate in Campus Events
        </h1>
        <p>
          Workshops, fests, technical talks, competitions and more —<br className="hidden sm:block" />{' '}
          all in one place.
        </p>
        <SearchBar key={params.toString()} filters={filters} apply={apply} />
      </section>
      <section className="browse-section">
        <div className="flex items-center justify-between gap-2">
          <h2>Browse by Category</h2>
          {filtered && clear}
        </div>
        <div className="categories" role="group" aria-label="Filter events by category">
          {[{ name: '', icon: LayoutGrid }, ...categories].map(({ name, icon: Icon }) => (
            <button
              key={name}
              aria-pressed={(category || '') === name}
              onClick={() => apply({ category: name })}
            >
              <Icon />
              {name || 'All Events'}
            </button>
          ))}
        </div>
      </section>
      <section className="browse-section listing">
        <div className="list-heading">
          <div>
            <h2>{past ? 'Past' : 'Upcoming'} Events</h2>
            <p className="mt-1 text-secondary" aria-live="polite">
              {filtered && events
                ? events.length + (events.length === 1 ? ' matching event' : ' matching events')
                : past
                  ? 'Events that have ended'
                  : 'Find your next campus event'}
            </p>
          </div>
          <div className="period" role="group" aria-label="Event period">
            {['upcoming', 'past'].map((p) => (
              <button key={p} aria-pressed={p === period} onClick={() => apply({ period: p })}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <Results
          state={state}
          empty={
            events?.length === 0 &&
            (filtered
              ? 'No events match these filters.'
              : past
                ? 'No past events yet.'
                : 'No upcoming events have been published yet.')
          }
          action={
            filtered ? (
              clear
            ) : (
              <Button variant="outline" onClick={() => apply({ period: past ? 'upcoming' : 'past' })}>
                View {past ? 'upcoming' : 'past'} events
              </Button>
            )
          }
        >
          <div className="event-grid">
            {events?.map((event) => (
              <EventCard key={event._id} event={event} refresh={state.refresh} />
            ))}
          </div>
        </Results>
      </section>
    </>
  )
}
