import { NextRequest, NextResponse } from 'next/server'

export async function POST(req: NextRequest) {
    try {
        const { url } = await req.json()

        if (!url) {
            return NextResponse.json({ error: 'URL is required' }, { status: 400 })
        }

        // Validate URL
        let parsedUrl: URL
        try {
            parsedUrl = new URL(url)
        } catch {
            return NextResponse.json({ error: 'Invalid URL' }, { status: 400 })
        }

        // Fetch the page HTML with a timeout
        const controller = new AbortController()
        const timeout = setTimeout(() => controller.abort(), 5000)

        const response = await fetch(parsedUrl.toString(), {
            signal: controller.signal,
            headers: {
                'User-Agent': 'Mozilla/5.0 (compatible; MindVault/1.0; +https://mindvault.app)',
                'Accept': 'text/html',
            },
        })

        clearTimeout(timeout)

        if (!response.ok) {
            return NextResponse.json({
                title: parsedUrl.hostname,
                description: '',
            })
        }

        const html = await response.text()

        // Extract title
        const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i)
        const ogTitleMatch = html.match(/<meta\s+property=["']og:title["']\s+content=["']([^"']*)["']/i)
            || html.match(/<meta\s+content=["']([^"']*)["']\s+property=["']og:title["']/i)

        // Extract description
        const descMatch = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i)
            || html.match(/<meta\s+content=["']([^"']*)["']\s+name=["']description["']/i)
        const ogDescMatch = html.match(/<meta\s+property=["']og:description["']\s+content=["']([^"']*)["']/i)
            || html.match(/<meta\s+content=["']([^"']*)["']\s+property=["']og:description["']/i)

        const title = ogTitleMatch?.[1] || titleMatch?.[1] || parsedUrl.hostname
        const description = ogDescMatch?.[1] || descMatch?.[1] || ''

        return NextResponse.json({
            title: title.trim(),
            description: description.trim(),
        })
    } catch (error) {
        // If fetch fails (CORS, timeout, etc.), return the hostname as fallback
        try {
            const { url } = await req.clone().json()
            const hostname = new URL(url).hostname
            return NextResponse.json({ title: hostname, description: '' })
        } catch {
            return NextResponse.json(
                { error: 'Failed to fetch metadata' },
                { status: 500 }
            )
        }
    }
}
