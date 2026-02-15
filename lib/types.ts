export interface Note {
  id: string
  title: string
  content: string
  color: string
  category: string
  pinned: boolean
  createdAt: string
  updatedAt: string
}

export interface Bookmark {
  id: string
  title: string
  url: string
  description: string
  tags: string[]
  category: string
  pinned: boolean
  createdAt: string
}

export type ActiveView = 'notes' | 'bookmarks'

export const NOTE_COLORS = [
  { name: 'Default', value: 'default', bg: 'bg-card', border: 'border-border' },
  { name: 'Rose', value: 'rose', bg: 'bg-rose-500/10', border: 'border-rose-500/30' },
  { name: 'Orange', value: 'orange', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
  { name: 'Amber', value: 'amber', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  { name: 'Emerald', value: 'emerald', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
  { name: 'Sky', value: 'sky', bg: 'bg-sky-500/10', border: 'border-sky-500/30' },
  { name: 'Violet', value: 'violet', bg: 'bg-violet-500/10', border: 'border-violet-500/30' },
  { name: 'Pink', value: 'pink', bg: 'bg-pink-500/10', border: 'border-pink-500/30' },
]

export const DEFAULT_CATEGORIES = ['Personal', 'Work', 'Study', 'Ideas', 'Travel', 'Finance']

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2)
}
