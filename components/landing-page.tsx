'use client'

import React, { useState, useEffect } from 'react'
import { Sparkles, StickyNote, Bookmark, Search, Moon, FolderOpen, ArrowRight, Zap, Shield, Palette } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface LandingPageProps {
    onEnterApp: () => void
}

export default function LandingPage({ onEnterApp }: LandingPageProps) {
    const [mounted, setMounted] = useState(false)
    const [titleVisible, setTitleVisible] = useState(false)
    const [subtitleVisible, setSubtitleVisible] = useState(false)
    const [featuresVisible, setFeaturesVisible] = useState(false)
    const [ctaVisible, setCtaVisible] = useState(false)

    useEffect(() => {
        setMounted(true)
        const timers = [
            setTimeout(() => setTitleVisible(true), 200),
            setTimeout(() => setSubtitleVisible(true), 600),
            setTimeout(() => setFeaturesVisible(true), 1000),
            setTimeout(() => setCtaVisible(true), 1400),
        ]
        return () => timers.forEach(clearTimeout)
    }, [])

    const features = [
        {
            icon: StickyNote,
            title: 'Smart Notes',
            description: 'Color-coded, categorized notes that bring your ideas to life',
            gradient: 'from-violet-500/20 to-purple-500/20',
            iconBg: 'bg-violet-500/20',
            iconColor: 'text-violet-400',
            delay: 0,
        },
        {
            icon: Bookmark,
            title: 'Quick Bookmarks',
            description: 'Save and organize your favorite links with tags and descriptions',
            gradient: 'from-sky-500/20 to-cyan-500/20',
            iconBg: 'bg-sky-500/20',
            iconColor: 'text-sky-400',
            delay: 100,
        },
        {
            icon: Search,
            title: 'Instant Search',
            description: 'Find anything in milliseconds with powerful full-text search',
            gradient: 'from-amber-500/20 to-orange-500/20',
            iconBg: 'bg-amber-500/20',
            iconColor: 'text-amber-400',
            delay: 200,
        },
        {
            icon: FolderOpen,
            title: 'Smart Categories',
            description: 'Organize everything into custom categories for easy access',
            gradient: 'from-emerald-500/20 to-teal-500/20',
            iconBg: 'bg-emerald-500/20',
            iconColor: 'text-emerald-400',
            delay: 300,
        },
        {
            icon: Moon,
            title: 'Dark & Light Themes',
            description: 'Beautiful themes that adapt to your preference and reduce eye strain',
            gradient: 'from-rose-500/20 to-pink-500/20',
            iconBg: 'bg-rose-500/20',
            iconColor: 'text-rose-400',
            delay: 400,
        },
        {
            icon: Shield,
            title: 'Local & Private',
            description: 'All data stays on your device — no accounts, no tracking, no cloud',
            gradient: 'from-indigo-500/20 to-blue-500/20',
            iconBg: 'bg-indigo-500/20',
            iconColor: 'text-indigo-400',
            delay: 500,
        },
    ]

    if (!mounted) return null

    return (
        <div className="relative min-h-screen overflow-hidden bg-background">
            {/* ===== Animated Background ===== */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Gradient mesh */}
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] rounded-full bg-primary/8 blur-[120px] animate-float-slow" />
                    <div className="absolute top-[30%] right-[-15%] w-[500px] h-[500px] rounded-full bg-violet-500/8 blur-[100px] animate-float-medium" />
                    <div className="absolute bottom-[-10%] left-[20%] w-[400px] h-[400px] rounded-full bg-sky-500/8 blur-[100px] animate-float-fast" />
                    <div className="absolute top-[60%] left-[50%] w-[300px] h-[300px] rounded-full bg-amber-500/6 blur-[80px] animate-float-medium" />
                </div>

                {/* Grid pattern */}
                <div
                    className="absolute inset-0 opacity-[0.03]"
                    style={{
                        backgroundImage: `linear-gradient(hsl(var(--foreground)) 1px, transparent 1px), linear-gradient(90deg, hsl(var(--foreground)) 1px, transparent 1px)`,
                        backgroundSize: '60px 60px',
                    }}
                />

                {/* Floating particles */}
                {Array.from({ length: 20 }).map((_, i) => (
                    <div
                        key={i}
                        className="absolute w-1 h-1 rounded-full bg-primary/30 animate-particle"
                        style={{
                            left: `${Math.random() * 100}%`,
                            top: `${Math.random() * 100}%`,
                            animationDelay: `${Math.random() * 5}s`,
                            animationDuration: `${3 + Math.random() * 4}s`,
                        }}
                    />
                ))}
            </div>

            {/* ===== Content ===== */}
            <div className="relative z-10 flex flex-col items-center justify-center min-h-screen px-4 py-16">
                {/* Nav bar hint */}
                <div className={`absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}>
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shadow-lg shadow-primary/25">
                            <Sparkles className="w-4 h-4 text-primary-foreground" />
                        </div>
                        <span className="font-bold text-sm gradient-text">MindVault</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground">
                            <Zap className="w-3 h-3" />
                            <span>Powered by your browser</span>
                        </div>
                    </div>
                </div>

                {/* Hero Section */}
                <div className="text-center max-w-3xl mx-auto mb-16">
                    {/* Badge */}
                    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 mb-8 transition-all duration-700 ${titleVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'}`}>
                        <Palette className="w-3.5 h-3.5 text-primary" />
                        <span className="text-xs font-medium text-primary">Your Personal Knowledge Hub</span>
                    </div>

                    {/* Title */}
                    <h1 className={`text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 transition-all duration-1000 ease-out ${titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                        <span className="block">Capture Ideas.</span>
                        <span className="block mt-2">
                            <span className="gradient-text animate-gradient-shift">Save Links.</span>
                        </span>
                        <span className="block mt-2 text-muted-foreground/80 text-4xl sm:text-5xl md:text-6xl font-bold">
                            Stay Organized.
                        </span>
                    </h1>

                    {/* Subtitle */}
                    <p className={`text-lg sm:text-xl text-muted-foreground max-w-xl mx-auto mb-10 leading-relaxed transition-all duration-1000 delay-200 ease-out ${subtitleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                        <span className="text-foreground font-medium">MindVault</span> is your beautifully crafted space to jot down notes,
                        bookmark important links, and keep everything organized — all stored privately on your device.
                    </p>

                    {/* CTA Buttons */}
                    <div className={`flex flex-col sm:flex-row items-center justify-center gap-4 transition-all duration-1000 delay-300 ease-out ${ctaVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                        <Button
                            id="get-started-button"
                            onClick={onEnterApp}
                            size="lg"
                            className="group gap-2 px-8 py-6 text-base font-semibold rounded-xl shadow-2xl shadow-primary/30 hover:shadow-primary/50 transition-all duration-300 hover:scale-105 active:scale-[0.98]"
                        >
                            <span>Get Started</span>
                            <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
                        </Button>
                        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                            <Shield className="w-3 h-3" />
                            No sign-up required · 100% free · Works offline
                        </p>
                    </div>
                </div>

                {/* Feature Cards */}
                <div className={`w-full max-w-5xl mx-auto transition-all duration-1000 delay-500 ease-out ${featuresVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {features.map((feature, idx) => (
                            <div
                                key={feature.title}
                                className="group relative rounded-2xl border border-border/50 bg-card/50 backdrop-blur-sm p-5 transition-all duration-500 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1 animate-feature-card-in"
                                style={{ animationDelay: `${1200 + idx * 120}ms` }}
                            >
                                {/* Gradient overlay on hover */}
                                <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${feature.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />

                                <div className="relative z-10">
                                    <div className={`w-10 h-10 rounded-xl ${feature.iconBg} flex items-center justify-center mb-3 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                                        <feature.icon className={`w-5 h-5 ${feature.iconColor}`} />
                                    </div>
                                    <h3 className="font-semibold text-sm mb-1.5">{feature.title}</h3>
                                    <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bottom flourish */}
                <div className={`mt-16 text-center transition-all duration-1000 delay-700 ${ctaVisible ? 'opacity-100' : 'opacity-0'}`}>
                    <p className="text-xs text-muted-foreground/60">
                        Built with Next.js · Tailwind CSS · shadcn/ui
                    </p>
                </div>
            </div>
        </div>
    )
}
