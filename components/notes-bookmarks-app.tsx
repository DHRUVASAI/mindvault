'use client'

import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { useTheme } from 'next-themes'
import {
    StickyNote, Bookmark, Search, Plus, Pin, PinOff, Trash2, Edit3,
    Moon, Sun, FolderOpen, Tag, ExternalLink, Copy, Check, X,
    ChevronDown, LayoutGrid, List, Globe, Clock, Sparkles, Menu, Home,
    LogOut, Loader2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
    Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription
} from '@/components/ui/dialog'
import {
    DropdownMenu, DropdownMenuContent, DropdownMenuItem,
    DropdownMenuTrigger, DropdownMenuSeparator, DropdownMenuLabel
} from '@/components/ui/dropdown-menu'
import {
    Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useLocalStorage } from '@/hooks/use-local-storage'
import {
    Note, Bookmark as BookmarkType, ActiveView,
    NOTE_COLORS, DEFAULT_CATEGORIES, generateId
} from '@/lib/types'

// ============================================================
// SAMPLE DATA
// ============================================================
const SAMPLE_NOTES: Note[] = [
    {
        id: 'sample-1',
        title: 'Welcome to MindVault ✨',
        content: 'Your personal vault for ideas, thoughts, and bookmarks. Start creating notes or saving links!\n\nFeatures:\n• Color-coded notes\n• Pin important items\n• Instant search\n• Dark & Light themes\n• Smart categories\n• 100% private & offline',
        color: 'violet',
        category: 'Personal',
        pinned: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'sample-2',
        title: 'Project Ideas 💡',
        content: '1. Build a weather dashboard\n2. Create a recipe book app\n3. Design a portfolio website\n4. Develop a habit tracker\n5. Make a music playlist manager',
        color: 'amber',
        category: 'Ideas',
        pinned: false,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        updatedAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: 'sample-3',
        title: 'Meeting Notes - Sprint Planning',
        content: 'Discussed Q2 goals and sprint objectives.\n\nKey takeaways:\n- Focus on user experience improvements\n- Migrate to new API by end of March\n- Weekly check-ins every Monday at 10am',
        color: 'sky',
        category: 'Work',
        pinned: false,
        createdAt: new Date(Date.now() - 172800000).toISOString(),
        updatedAt: new Date(Date.now() - 172800000).toISOString(),
    },
    {
        id: 'sample-4',
        title: 'Study Resources 📚',
        content: 'Topics to review:\n- React Server Components\n- TypeScript Generics\n- Database indexing strategies\n- System design patterns\n- CSS Container Queries',
        color: 'emerald',
        category: 'Study',
        pinned: false,
        createdAt: new Date(Date.now() - 259200000).toISOString(),
        updatedAt: new Date(Date.now() - 259200000).toISOString(),
    },
]

const SAMPLE_BOOKMARKS: BookmarkType[] = [
    {
        id: 'bm-1',
        title: 'Next.js Documentation',
        url: 'https://nextjs.org/docs',
        description: 'Official Next.js documentation with guides, API references, and deployment tutorials.',
        tags: ['nextjs', 'react', 'docs'],
        category: 'Study',
        pinned: true,
        createdAt: new Date().toISOString(),
    },
    {
        id: 'bm-2',
        title: 'Tailwind CSS',
        url: 'https://tailwindcss.com',
        description: 'A utility-first CSS framework for rapidly building custom user interfaces.',
        tags: ['css', 'styling', 'frontend'],
        category: 'Work',
        pinned: false,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
    },
    {
        id: 'bm-3',
        title: 'GitHub',
        url: 'https://github.com',
        description: 'The world\'s leading software development platform for version control and collaboration.',
        tags: ['git', 'code', 'collaboration'],
        category: 'Work',
        pinned: true,
        createdAt: new Date(Date.now() - 172800000).toISOString(),
    },
    {
        id: 'bm-4',
        title: 'MDN Web Docs',
        url: 'https://developer.mozilla.org',
        description: 'Comprehensive documentation for web technologies including HTML, CSS, and JavaScript.',
        tags: ['docs', 'web', 'reference'],
        category: 'Study',
        pinned: false,
        createdAt: new Date(Date.now() - 259200000).toISOString(),
    },
]

// ============================================================
// HELPER COMPONENTS
// ============================================================

function NoteColorDot({ color, selected, onClick }: { color: string; selected: boolean; onClick: () => void }) {
    const colorMap: Record<string, string> = {
        default: 'bg-muted',
        rose: 'bg-rose-400',
        orange: 'bg-orange-400',
        amber: 'bg-amber-400',
        emerald: 'bg-emerald-400',
        sky: 'bg-sky-400',
        violet: 'bg-violet-400',
        pink: 'bg-pink-400',
    }

    return (
        <button
            onClick={onClick}
            className={`w-6 h-6 rounded-full ${colorMap[color] || colorMap.default} transition-all duration-200 
        ${selected ? 'ring-2 ring-primary ring-offset-2 ring-offset-background scale-110' : 'hover:scale-110'}`}
            aria-label={`Select ${color} color`}
        />
    )
}

function EmptyState({ icon: Icon, title, description }: { icon: React.ElementType; title: string; description: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-20 px-4 animate-fade-in-up">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Icon className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-muted-foreground text-sm text-center max-w-sm">{description}</p>
        </div>
    )
}

function TimeAgo({ date }: { date: string }) {
    const diff = Date.now() - new Date(date).getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(diff / 3600000)
    const days = Math.floor(diff / 86400000)

    let text = 'Just now'
    if (days > 0) text = `${days}d ago`
    else if (hours > 0) text = `${hours}h ago`
    else if (minutes > 0) text = `${minutes}m ago`

    return <span className="text-xs text-muted-foreground">{text}</span>
}

function getFaviconUrl(url: string) {
    try {
        const domain = new URL(url).hostname
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`
    } catch {
        return null
    }
}

// ============================================================
// MAIN COMPONENT
// ============================================================

interface AppProps {
    onBackToLanding?: () => void
    onLogout?: () => void
    userName?: string
}

export default function NotesBookmarksApp({ onBackToLanding, onLogout, userName }: AppProps) {
    const { theme, setTheme } = useTheme()
    const [mounted, setMounted] = useState(false)
    const [activeView, setActiveView] = useState<ActiveView>('notes')
    const [searchQuery, setSearchQuery] = useState('')
    const [selectedCategory, setSelectedCategory] = useState<string>('all')
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
    const [sidebarOpen, setSidebarOpen] = useState(true)
    const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

    // Data state
    const [notes, setNotes] = useLocalStorage<Note[]>('nb-notes', SAMPLE_NOTES)
    const [bookmarks, setBookmarks] = useLocalStorage<BookmarkType[]>('nb-bookmarks', SAMPLE_BOOKMARKS)

    // Dialog states
    const [noteDialogOpen, setNoteDialogOpen] = useState(false)
    const [bookmarkDialogOpen, setBookmarkDialogOpen] = useState(false)
    const [editingNote, setEditingNote] = useState<Note | null>(null)
    const [editingBookmark, setEditingBookmark] = useState<BookmarkType | null>(null)
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null)
    const [deleteConfirmType, setDeleteConfirmType] = useState<'note' | 'bookmark'>('note')

    // Form states
    const [noteTitle, setNoteTitle] = useState('')
    const [noteContent, setNoteContent] = useState('')
    const [noteColor, setNoteColor] = useState('default')
    const [noteCategory, setNoteCategory] = useState('Personal')
    const [bmTitle, setBmTitle] = useState('')
    const [bmUrl, setBmUrl] = useState('')
    const [bmDescription, setBmDescription] = useState('')
    const [bmTags, setBmTags] = useState('')
    const [bmCategory, setBmCategory] = useState('Personal')
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [fetchingMetadata, setFetchingMetadata] = useState(false)

    useEffect(() => {
        setMounted(true)
    }, [])

    // ============================================================
    // NOTE OPERATIONS
    // ============================================================
    const openNewNote = useCallback(() => {
        setEditingNote(null)
        setNoteTitle('')
        setNoteContent('')
        setNoteColor('default')
        setNoteCategory('Personal')
        setNoteDialogOpen(true)
    }, [])

    const openEditNote = useCallback((note: Note) => {
        setEditingNote(note)
        setNoteTitle(note.title)
        setNoteContent(note.content)
        setNoteColor(note.color)
        setNoteCategory(note.category)
        setNoteDialogOpen(true)
    }, [])

    const saveNote = useCallback(() => {
        if (!noteTitle.trim()) return

        if (editingNote) {
            setNotes((prev) =>
                prev.map((n) =>
                    n.id === editingNote.id
                        ? { ...n, title: noteTitle, content: noteContent, color: noteColor, category: noteCategory, updatedAt: new Date().toISOString() }
                        : n
                )
            )
        } else {
            const newNote: Note = {
                id: generateId(),
                title: noteTitle,
                content: noteContent,
                color: noteColor,
                category: noteCategory,
                pinned: false,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            }
            setNotes((prev) => [newNote, ...prev])
        }
        setNoteDialogOpen(false)
    }, [noteTitle, noteContent, noteColor, noteCategory, editingNote, setNotes])

    const togglePinNote = useCallback((id: string) => {
        setNotes((prev) => prev.map((n) => n.id === id ? { ...n, pinned: !n.pinned } : n))
    }, [setNotes])

    const deleteNote = useCallback((id: string) => {
        setNotes((prev) => prev.filter((n) => n.id !== id))
        setDeleteConfirmId(null)
    }, [setNotes])

    // ============================================================
    // BOOKMARK OPERATIONS
    // ============================================================
    const openNewBookmark = useCallback(() => {
        setEditingBookmark(null)
        setBmTitle('')
        setBmUrl('')
        setBmDescription('')
        setBmTags('')
        setBmCategory('Personal')
        setFetchingMetadata(false)
        setBookmarkDialogOpen(true)
    }, [])

    // Auto-fetch metadata from URL
    const fetchMetadata = useCallback(async (url: string) => {
        if (!url.trim()) return
        try {
            new URL(url) // validate
        } catch {
            return
        }
        setFetchingMetadata(true)
        try {
            const res = await fetch('/api/metadata', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            })
            if (res.ok) {
                const data = await res.json()
                if (data.title && !bmTitle.trim()) {
                    setBmTitle(data.title)
                }
                if (data.description && !bmDescription.trim()) {
                    setBmDescription(data.description)
                }
            }
        } catch {
            // silently fail — user can fill manually
        } finally {
            setFetchingMetadata(false)
        }
    }, [bmTitle, bmDescription])

    const openEditBookmark = useCallback((bm: BookmarkType) => {
        setEditingBookmark(bm)
        setBmTitle(bm.title)
        setBmUrl(bm.url)
        setBmDescription(bm.description)
        setBmTags(bm.tags.join(', '))
        setBmCategory(bm.category)
        setBookmarkDialogOpen(true)
    }, [])

    const saveBookmark = useCallback(() => {
        if (!bmTitle.trim() || !bmUrl.trim()) return

        const tags = bmTags.split(',').map((t) => t.trim()).filter(Boolean)

        if (editingBookmark) {
            setBookmarks((prev) =>
                prev.map((b) =>
                    b.id === editingBookmark.id
                        ? { ...b, title: bmTitle, url: bmUrl, description: bmDescription, tags, category: bmCategory }
                        : b
                )
            )
        } else {
            const newBookmark: BookmarkType = {
                id: generateId(),
                title: bmTitle,
                url: bmUrl,
                description: bmDescription,
                tags,
                category: bmCategory,
                pinned: false,
                createdAt: new Date().toISOString(),
            }
            setBookmarks((prev) => [newBookmark, ...prev])
        }
        setBookmarkDialogOpen(false)
    }, [bmTitle, bmUrl, bmDescription, bmTags, bmCategory, editingBookmark, setBookmarks])

    const togglePinBookmark = useCallback((id: string) => {
        setBookmarks((prev) => prev.map((b) => b.id === id ? { ...b, pinned: !b.pinned } : b))
    }, [setBookmarks])

    const deleteBookmark = useCallback((id: string) => {
        setBookmarks((prev) => prev.filter((b) => b.id !== id))
        setDeleteConfirmId(null)
    }, [setBookmarks])

    const copyUrl = useCallback((id: string, url: string) => {
        navigator.clipboard.writeText(url)
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 2000)
    }, [])

    // ============================================================
    // FILTERING
    // ============================================================
    const filteredNotes = useMemo(() => {
        let result = [...notes]
        if (searchQuery) {
            const q = searchQuery.toLowerCase()
            result = result.filter(
                (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q) || n.category.toLowerCase().includes(q)
            )
        }
        if (selectedCategory !== 'all') {
            result = result.filter((n) => n.category === selectedCategory)
        }
        // Sort: pinned first, then by updatedAt
        result.sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        })
        return result
    }, [notes, searchQuery, selectedCategory])

    const filteredBookmarks = useMemo(() => {
        let result = [...bookmarks]
        if (searchQuery) {
            const q = searchQuery.toLowerCase()
            result = result.filter(
                (b) =>
                    b.title.toLowerCase().includes(q) ||
                    b.description.toLowerCase().includes(q) ||
                    b.url.toLowerCase().includes(q) ||
                    b.tags.some((t) => t.toLowerCase().includes(q))
            )
        }
        if (selectedCategory !== 'all') {
            result = result.filter((b) => b.category === selectedCategory)
        }
        result.sort((a, b) => {
            if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        })
        return result
    }, [bookmarks, searchQuery, selectedCategory])

    // Stats
    const totalNotes = notes.length
    const totalBookmarks = bookmarks.length
    const pinnedCount = notes.filter((n) => n.pinned).length + bookmarks.filter((b) => b.pinned).length

    const noteColorClass = (color: string) => {
        const map: Record<string, string> = {
            default: '',
            rose: 'note-color-rose',
            orange: 'note-color-orange',
            amber: 'note-color-amber',
            emerald: 'note-color-emerald',
            sky: 'note-color-sky',
            violet: 'note-color-violet',
            pink: 'note-color-pink',
        }
        return map[color] || ''
    }

    if (!mounted) {
        return (
            <div className="h-screen flex items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center animate-pulse">
                        <Sparkles className="w-6 h-6 text-primary" />
                    </div>
                    <p className="text-muted-foreground text-sm">Loading...</p>
                </div>
            </div>
        )
    }

    return (
        <TooltipProvider delayDuration={300}>
            <div className="h-screen flex overflow-hidden bg-background transition-theme">
                {/* ========== SIDEBAR ========== */}
                {/* Mobile overlay */}
                {mobileSidebarOpen && (
                    <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setMobileSidebarOpen(false)} />
                )}

                <aside
                    className={`
            fixed lg:relative z-50 h-full flex flex-col border-r border-border bg-card/50 backdrop-blur-sm
            transition-all duration-300 ease-in-out
            ${sidebarOpen ? 'w-64' : 'w-[72px]'}
            ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}
                >
                    {/* Logo */}
                    <div className="flex items-center gap-3 p-4 h-16">
                        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0 shadow-lg shadow-primary/25 transition-transform duration-300 hover:scale-110 hover:rotate-3">
                            <Sparkles className="w-5 h-5 text-primary-foreground" />
                        </div>
                        {sidebarOpen && (
                            <div className="animate-slide-in-left overflow-hidden">
                                <h1 className="font-extrabold text-base leading-tight gradient-text">MindVault</h1>
                                <p className="text-[10px] text-muted-foreground tracking-wider uppercase">Notes & Bookmarks</p>
                            </div>
                        )}
                    </div>

                    <Separator className="mx-3" />

                    {/* Navigation */}
                    <nav className="flex-1 p-3 space-y-1">
                        <SidebarButton
                            icon={StickyNote}
                            label="Notes"
                            active={activeView === 'notes'}
                            collapsed={!sidebarOpen}
                            count={totalNotes}
                            onClick={() => { setActiveView('notes'); setMobileSidebarOpen(false) }}
                        />
                        <SidebarButton
                            icon={Bookmark}
                            label="Bookmarks"
                            active={activeView === 'bookmarks'}
                            collapsed={!sidebarOpen}
                            count={totalBookmarks}
                            onClick={() => { setActiveView('bookmarks'); setMobileSidebarOpen(false) }}
                        />

                        {sidebarOpen && (
                            <>
                                <Separator className="my-3" />
                                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider px-3 mb-2">
                                    Categories
                                </p>
                                <button
                                    onClick={() => setSelectedCategory('all')}
                                    className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                    ${selectedCategory === 'all' ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                                >
                                    <FolderOpen className="w-4 h-4" />
                                    All Categories
                                </button>
                                {DEFAULT_CATEGORIES.map((cat) => (
                                    <button
                                        key={cat}
                                        onClick={() => setSelectedCategory(cat)}
                                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors
                      ${selectedCategory === cat ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted'}`}
                                    >
                                        <div className="w-2 h-2 rounded-full bg-primary/50" />
                                        {cat}
                                    </button>
                                ))}
                            </>
                        )}
                    </nav>

                    {/* Sidebar footer */}
                    <div className="p-3 border-t border-border">
                        {sidebarOpen && userName && (
                            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 border border-primary/10 mb-2">
                                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                                    <span className="text-[10px] font-bold text-primary">{userName.charAt(0).toUpperCase()}</span>
                                </div>
                                <span className="text-xs text-foreground font-medium truncate">{userName}</span>
                            </div>
                        )}
                        {sidebarOpen && (
                            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 mb-2">
                                <Pin className="w-3.5 h-3.5 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground">{pinnedCount} pinned items</span>
                            </div>
                        )}
                        {onBackToLanding && (
                            <button
                                onClick={onBackToLanding}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors mb-1"
                            >
                                <Home className="w-4 h-4" />
                                {sidebarOpen && <span>Landing Page</span>}
                            </button>
                        )}
                        {onLogout && (
                            <button
                                onClick={onLogout}
                                className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors mb-1"
                            >
                                <LogOut className="w-4 h-4" />
                                {sidebarOpen && <span>Logout</span>}
                            </button>
                        )}
                        <button
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        >
                            <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${sidebarOpen ? 'rotate-90' : '-rotate-90'}`} />
                            {sidebarOpen && <span>Collapse</span>}
                        </button>
                    </div>
                </aside>

                {/* ========== MAIN CONTENT ========== */}
                <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
                    {/* Top bar */}
                    <header className="h-16 border-b border-border bg-card/30 backdrop-blur-sm flex items-center gap-3 px-4 lg:px-6 shrink-0">
                        <Button
                            variant="ghost"
                            size="icon"
                            className="lg:hidden"
                            onClick={() => setMobileSidebarOpen(true)}
                        >
                            <Menu className="w-5 h-5" />
                        </Button>

                        {/* Search */}
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                id="search-input"
                                placeholder={`Search ${activeView}...`}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="pl-9 bg-muted/50 border-transparent focus:border-primary/50 focus:bg-background transition-all"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-3 top-1/2 -translate-y-1/2"
                                >
                                    <X className="w-3.5 h-3.5 text-muted-foreground hover:text-foreground" />
                                </button>
                            )}
                        </div>

                        {/* View toggle */}
                        <div className="hidden sm:flex items-center gap-1 bg-muted/50 rounded-lg p-1">
                            <button
                                onClick={() => setViewMode('grid')}
                                className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                <LayoutGrid className="w-4 h-4" />
                            </button>
                            <button
                                onClick={() => setViewMode('list')}
                                className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                            >
                                <List className="w-4 h-4" />
                            </button>
                        </div>

                        {/* Theme toggle */}
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    id="theme-toggle"
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                                    className="relative"
                                >
                                    <Sun className="w-4 h-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                                    <Moon className="absolute w-4 h-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Toggle theme</TooltipContent>
                        </Tooltip>

                        {/* Add button */}
                        <Button
                            id="add-new-button"
                            onClick={activeView === 'notes' ? openNewNote : openNewBookmark}
                            className="gap-2 shadow-lg shadow-primary/20 hidden sm:flex"
                        >
                            <Plus className="w-4 h-4" />
                            New {activeView === 'notes' ? 'Note' : 'Bookmark'}
                        </Button>

                        {/* Mobile add button */}
                        <Button
                            size="icon"
                            onClick={activeView === 'notes' ? openNewNote : openNewBookmark}
                            className="sm:hidden shadow-lg shadow-primary/20"
                        >
                            <Plus className="w-4 h-4" />
                        </Button>
                    </header>

                    {/* Content area */}
                    <ScrollArea className="flex-1">
                        <div className="p-4 lg:p-6">
                            {/* Section header */}
                            <div className="flex items-center justify-between mb-6">
                                <div>
                                    <h2 className="text-2xl font-bold tracking-tight">
                                        {activeView === 'notes' ? '📝 My Notes' : '🔖 My Bookmarks'}
                                    </h2>
                                    <p className="text-sm text-muted-foreground mt-1">
                                        {activeView === 'notes'
                                            ? `${filteredNotes.length} note${filteredNotes.length !== 1 ? 's' : ''}`
                                            : `${filteredBookmarks.length} bookmark${filteredBookmarks.length !== 1 ? 's' : ''}`}
                                        {selectedCategory !== 'all' && ` in ${selectedCategory}`}
                                        {searchQuery && ` matching "${searchQuery}"`}
                                    </p>
                                </div>

                                {selectedCategory !== 'all' && (
                                    <Button variant="outline" size="sm" onClick={() => setSelectedCategory('all')} className="gap-1">
                                        <X className="w-3 h-3" /> Clear filter
                                    </Button>
                                )}
                            </div>

                            {/* ========== NOTES VIEW ========== */}
                            {activeView === 'notes' && (
                                <>
                                    {filteredNotes.length === 0 ? (
                                        <EmptyState
                                            icon={StickyNote}
                                            title="No notes found"
                                            description={searchQuery ? 'Try a different search term' : 'Create your first note to get started!'}
                                        />
                                    ) : (
                                        <div className={
                                            viewMode === 'grid'
                                                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4'
                                                : 'flex flex-col gap-3'
                                        }>
                                            {filteredNotes.map((note, idx) => (
                                                <div
                                                    key={note.id}
                                                    className={`group rounded-xl border border-border/50 p-4 card-hover cursor-pointer animate-fade-in-up relative
                            ${noteColorClass(note.color)}
                            ${!noteColorClass(note.color) ? 'bg-card' : ''}
                            ${viewMode === 'list' ? 'flex items-start gap-4' : ''}
                          `}
                                                    style={{ animationDelay: `${idx * 50}ms` }}
                                                    onClick={() => openEditNote(note)}
                                                >
                                                    {note.pinned && (
                                                        <div className="absolute top-2 right-2">
                                                            <Pin className="w-3.5 h-3.5 text-primary fill-primary" />
                                                        </div>
                                                    )}

                                                    <div className={viewMode === 'list' ? 'flex-1 min-w-0' : ''}>
                                                        <h3 className="font-semibold text-sm mb-1.5 pr-6 line-clamp-1">{note.title}</h3>
                                                        <p className={`text-sm text-muted-foreground ${viewMode === 'grid' ? 'line-clamp-4' : 'line-clamp-2'} whitespace-pre-wrap`}>
                                                            {note.content}
                                                        </p>

                                                        <div className="flex items-center gap-2 mt-3 flex-wrap">
                                                            <Badge variant="secondary" className="text-xs px-2 py-0">
                                                                {note.category}
                                                            </Badge>
                                                            <TimeAgo date={note.updatedAt} />
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity
                            ${viewMode === 'list' ? '' : 'mt-3 pt-3 border-t border-border/50'}`}
                                                        onClick={(e) => e.stopPropagation()}
                                                    >
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => togglePinNote(note.id)}
                                                                    className="p-1.5 rounded-md hover:bg-background/80 text-muted-foreground hover:text-foreground transition-colors"
                                                                >
                                                                    {note.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>
                                                                {note.pinned ? 'Unpin' : 'Pin'}
                                                            </TooltipContent>
                                                        </Tooltip>

                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => openEditNote(note)}
                                                                    className="p-1.5 rounded-md hover:bg-background/80 text-muted-foreground hover:text-foreground transition-colors"
                                                                >
                                                                    <Edit3 className="w-3.5 h-3.5" />
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>Edit</TooltipContent>
                                                        </Tooltip>

                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => { setDeleteConfirmId(note.id); setDeleteConfirmType('note') }}
                                                                    className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>Delete</TooltipContent>
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}

                            {/* ========== BOOKMARKS VIEW ========== */}
                            {activeView === 'bookmarks' && (
                                <>
                                    {filteredBookmarks.length === 0 ? (
                                        <EmptyState
                                            icon={Bookmark}
                                            title="No bookmarks found"
                                            description={searchQuery ? 'Try a different search term' : 'Save your first bookmark to get started!'}
                                        />
                                    ) : (
                                        <div className={
                                            viewMode === 'grid'
                                                ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4'
                                                : 'flex flex-col gap-3'
                                        }>
                                            {filteredBookmarks.map((bm, idx) => (
                                                <div
                                                    key={bm.id}
                                                    className={`group rounded-xl border border-border/50 bg-card p-4 card-hover animate-fade-in-up relative
                            ${viewMode === 'list' ? 'flex items-start gap-4' : ''}`}
                                                    style={{ animationDelay: `${idx * 50}ms` }}
                                                >
                                                    {bm.pinned && (
                                                        <div className="absolute top-2 right-2">
                                                            <Pin className="w-3.5 h-3.5 text-primary fill-primary" />
                                                        </div>
                                                    )}

                                                    <div className={viewMode === 'list' ? 'flex-1 min-w-0' : ''}>
                                                        {/* Favicon + Title */}
                                                        <div className="flex items-center gap-2.5 mb-2">
                                                            <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 overflow-hidden">
                                                                {getFaviconUrl(bm.url) ? (
                                                                    // eslint-disable-next-line @next/next/no-img-element
                                                                    <img
                                                                        src={getFaviconUrl(bm.url)!}
                                                                        alt=""
                                                                        className="w-5 h-5"
                                                                        onError={(e) => {
                                                                            (e.target as HTMLImageElement).style.display = 'none';
                                                                            (e.target as HTMLImageElement).parentElement!.innerHTML = '<svg class="w-4 h-4 text-muted-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>'
                                                                        }}
                                                                    />
                                                                ) : (
                                                                    <Globe className="w-4 h-4 text-muted-foreground" />
                                                                )}
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <h3 className="font-semibold text-sm line-clamp-1 pr-6">{bm.title}</h3>
                                                                <p className="text-xs text-muted-foreground line-clamp-1">{bm.url}</p>
                                                            </div>
                                                        </div>

                                                        {bm.description && (
                                                            <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{bm.description}</p>
                                                        )}

                                                        {/* Tags */}
                                                        {bm.tags.length > 0 && (
                                                            <div className="flex flex-wrap gap-1.5 mb-3">
                                                                {bm.tags.map((tag) => (
                                                                    <Badge key={tag} variant="outline" className="text-xs px-2 py-0 font-normal">
                                                                        <Tag className="w-2.5 h-2.5 mr-1" />
                                                                        {tag}
                                                                    </Badge>
                                                                ))}
                                                            </div>
                                                        )}

                                                        <div className="flex items-center gap-2">
                                                            <Badge variant="secondary" className="text-xs px-2 py-0">{bm.category}</Badge>
                                                            <TimeAgo date={bm.createdAt} />
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity
                            ${viewMode === 'list' ? '' : 'mt-3 pt-3 border-t border-border/50'}`}
                                                    >
                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <a
                                                                    href={bm.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                                >
                                                                    <ExternalLink className="w-3.5 h-3.5" />
                                                                </a>
                                                            </TooltipTrigger>
                                                            <TooltipContent>Open link</TooltipContent>
                                                        </Tooltip>

                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => copyUrl(bm.id, bm.url)}
                                                                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                                >
                                                                    {copiedId === bm.id ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>{copiedId === bm.id ? 'Copied!' : 'Copy URL'}</TooltipContent>
                                                        </Tooltip>

                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => togglePinBookmark(bm.id)}
                                                                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                                >
                                                                    {bm.pinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>{bm.pinned ? 'Unpin' : 'Pin'}</TooltipContent>
                                                        </Tooltip>

                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => openEditBookmark(bm)}
                                                                    className="p-1.5 rounded-md hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                                                                >
                                                                    <Edit3 className="w-3.5 h-3.5" />
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>Edit</TooltipContent>
                                                        </Tooltip>

                                                        <Tooltip>
                                                            <TooltipTrigger asChild>
                                                                <button
                                                                    onClick={() => { setDeleteConfirmId(bm.id); setDeleteConfirmType('bookmark') }}
                                                                    className="p-1.5 rounded-md hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                                                                >
                                                                    <Trash2 className="w-3.5 h-3.5" />
                                                                </button>
                                                            </TooltipTrigger>
                                                            <TooltipContent>Delete</TooltipContent>
                                                        </Tooltip>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                    </ScrollArea>
                </main>

                {/* ========== NOTE DIALOG ========== */}
                <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{editingNote ? 'Edit Note' : 'Create New Note'}</DialogTitle>
                            <DialogDescription>
                                {editingNote ? 'Update your note details below.' : 'Fill in the details to create a new note.'}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-2">
                            <Input
                                id="note-title-input"
                                placeholder="Note title..."
                                value={noteTitle}
                                onChange={(e) => setNoteTitle(e.target.value)}
                                className="text-base font-medium"
                            />
                            <Textarea
                                id="note-content-input"
                                placeholder="Write your note..."
                                value={noteContent}
                                onChange={(e) => setNoteContent(e.target.value)}
                                rows={6}
                                className="resize-none"
                            />
                            <div className="flex items-center gap-4">
                                <div className="flex-1">
                                    <label className="text-xs font-medium text-muted-foreground mb-2 block">Color</label>
                                    <div className="flex gap-2">
                                        {NOTE_COLORS.map((c) => (
                                            <NoteColorDot
                                                key={c.value}
                                                color={c.value}
                                                selected={noteColor === c.value}
                                                onClick={() => setNoteColor(c.value)}
                                            />
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-medium text-muted-foreground mb-2 block">Category</label>
                                <Select value={noteCategory} onValueChange={setNoteCategory}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {DEFAULT_CATEGORIES.map((cat) => (
                                            <SelectItem key={cat} value={cat}>
                                                {cat}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setNoteDialogOpen(false)}>Cancel</Button>
                            <Button onClick={saveNote} disabled={!noteTitle.trim()}>
                                {editingNote ? 'Update' : 'Create'} Note
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* ========== BOOKMARK DIALOG ========== */}
                <Dialog open={bookmarkDialogOpen} onOpenChange={setBookmarkDialogOpen}>
                    <DialogContent className="sm:max-w-lg">
                        <DialogHeader>
                            <DialogTitle>{editingBookmark ? 'Edit Bookmark' : 'Add New Bookmark'}</DialogTitle>
                            <DialogDescription>
                                {editingBookmark ? 'Update your bookmark details below.' : 'Fill in the details to save a new bookmark.'}
                            </DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-2">
                            <Input
                                id="bookmark-title-input"
                                placeholder="Bookmark title..."
                                value={bmTitle}
                                onChange={(e) => setBmTitle(e.target.value)}
                                className="text-base font-medium"
                            />
                            <div className="relative">
                                <Input
                                    id="bookmark-url-input"
                                    placeholder="https://example.com"
                                    value={bmUrl}
                                    onChange={(e) => setBmUrl(e.target.value)}
                                    onBlur={() => { if (!editingBookmark) fetchMetadata(bmUrl) }}
                                    type="url"
                                    className={fetchingMetadata ? 'pr-10' : ''}
                                />
                                {fetchingMetadata && (
                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        <Loader2 className="w-4 h-4 animate-spin text-primary" />
                                    </div>
                                )}
                            </div>
                            {fetchingMetadata && (
                                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                                    <Loader2 className="w-3 h-3 animate-spin" />
                                    Auto-fetching page title and description...
                                </p>
                            )}
                            <Textarea
                                id="bookmark-description-input"
                                placeholder="Description (optional)..."
                                value={bmDescription}
                                onChange={(e) => setBmDescription(e.target.value)}
                                rows={3}
                                className="resize-none"
                            />
                            <Input
                                id="bookmark-tags-input"
                                placeholder="Tags (comma separated): react, design, tools"
                                value={bmTags}
                                onChange={(e) => setBmTags(e.target.value)}
                            />
                            <div>
                                <label className="text-xs font-medium text-muted-foreground mb-2 block">Category</label>
                                <Select value={bmCategory} onValueChange={setBmCategory}>
                                    <SelectTrigger>
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {DEFAULT_CATEGORIES.map((cat) => (
                                            <SelectItem key={cat} value={cat}>
                                                {cat}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setBookmarkDialogOpen(false)}>Cancel</Button>
                            <Button onClick={saveBookmark} disabled={!bmTitle.trim() || !bmUrl.trim()}>
                                {editingBookmark ? 'Update' : 'Save'} Bookmark
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

                {/* ========== DELETE CONFIRMATION DIALOG ========== */}
                <Dialog open={!!deleteConfirmId} onOpenChange={() => setDeleteConfirmId(null)}>
                    <DialogContent className="sm:max-w-sm">
                        <DialogHeader>
                            <DialogTitle>Delete {deleteConfirmType === 'note' ? 'Note' : 'Bookmark'}?</DialogTitle>
                            <DialogDescription>
                                This action cannot be undone. This will permanently delete this {deleteConfirmType}.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setDeleteConfirmId(null)}>Cancel</Button>
                            <Button
                                variant="destructive"
                                onClick={() => {
                                    if (deleteConfirmId) {
                                        if (deleteConfirmType === 'note') deleteNote(deleteConfirmId)
                                        else deleteBookmark(deleteConfirmId)
                                    }
                                }}
                            >
                                Delete
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </div>
        </TooltipProvider>
    )
}

// ============================================================
// SIDEBAR BUTTON
// ============================================================
function SidebarButton({
    icon: Icon,
    label,
    active,
    collapsed,
    count,
    onClick,
}: {
    icon: React.ElementType
    label: string
    active: boolean
    collapsed: boolean
    count: number
    onClick: () => void
}) {
    const btn = (
        <button
            onClick={onClick}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200
        ${active
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/25'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }
        ${collapsed ? 'justify-center' : ''}
      `}
        >
            <Icon className="w-4.5 h-4.5 shrink-0" />
            {!collapsed && (
                <>
                    <span className="flex-1 text-left">{label}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full ${active ? 'bg-primary-foreground/20' : 'bg-muted'}`}>
                        {count}
                    </span>
                </>
            )}
        </button>
    )

    if (collapsed) {
        return (
            <Tooltip>
                <TooltipTrigger asChild>{btn}</TooltipTrigger>
                <TooltipContent side="right">
                    {label} ({count})
                </TooltipContent>
            </Tooltip>
        )
    }

    return btn
}
