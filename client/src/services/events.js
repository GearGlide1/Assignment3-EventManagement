import { Laptop, CodeXml, Music, Trophy, Mic, Volleyball, Ellipsis } from 'lucide-react'

export const categories = [
  { name: 'Workshop', icon: Laptop, color: '#e1efcf', tile: 0 },
  { name: 'Technical', icon: CodeXml, color: '#cceee8', tile: 4 },
  { name: 'Cultural', icon: Music, color: '#e9dcff', tile: 1 },
  { name: 'Competition', icon: Trophy, color: '#ffedb9', tile: 2 },
  { name: 'Talk / Seminar', icon: Mic, color: '#d6e9ff', tile: 3 },
  { name: 'Sports', icon: Volleyball, color: '#ffdfcd', tile: 5 },
  { name: 'Other', icon: Ellipsis, color: '#ebebed', tile: 6 },
]

export function formatDate(date, year = false) {
  const options = { timeZone: 'Asia/Kolkata' }
  const day = new Date(date).toLocaleDateString('en-GB', {
    ...options,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: year ? 'numeric' : undefined,
  })
  const time = new Date(date).toLocaleTimeString('en-US', {
    ...options,
    hour: 'numeric',
    minute: '2-digit',
  })
  return day + ' · ' + time
}

export function campusTime(value) {
  return new Date(new Date(value).getTime() + 330 * 60000).toISOString().slice(0, 16)
}
