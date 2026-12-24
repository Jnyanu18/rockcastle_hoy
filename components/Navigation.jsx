"use client";

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMagnetic } from './hooks/useMagnetic'
import { navigation as links } from '@/lib/content'
import { useSiteData } from '@/components/SiteDataProvider'
import { contactConfig } from '@/lib/enquiry'
import ContactDrawer from './ContactDrawer'
import useOverlay from './hooks/useOverlay'
import './Navigation.css'

/** Walks up from `el` to find the nearest non-transparent background-color. */
function getEffectiveBg(el) {
  while (el && el !== document.documentElement) {
    const bg = getComputedStyle(el).backgroundColor
    const m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)/)
    if (m) {
      const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1
      if (alpha > 0.5) {
        return [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])]
      }
    }
    el = el.parentElement
  }
  const bodyBg = getComputedStyle(document.body).backgroundColor
  const m = bodyBg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)/)
  return m ? [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])] : [17, 25, 37]
}

/** Detects what theme the navbar should use:
 *  - 'transparent': when on the home hero section (#home) or near the top of the home page (y <= 30)
 *  - 'cement': when over orangish / peach sections (#dcdcdc, matching featured work section)
 *  - 'orange': when over greyish / cement / dark sections (#ee7d2e vibrant orange)
 */
function getNavThemeForBackground(navEl, scrollY, pathname) {
  const isHome = !pathname || pathname === '/'
  const isHeroPage = isHome || pathname.startsWith('/case-studies/')
  const currentY = scrollY ?? (typeof window !== 'undefined' ? (window.__lenis?.scroll ?? window.scrollY) : 0)

  // 1. If at the top of a hero-led page, navbar stays transparent over the hero!
  if (isHeroPage && currentY <= 30) {
    return 'transparent'
  }

  if (!navEl || typeof document.elementsFromPoint !== 'function') {
    return isHeroPage ? 'transparent' : 'cement'
  }

  const rect = navEl.getBoundingClientRect()
  const sampleX = window.innerWidth / 2
  const sampleY = Math.min(window.innerHeight - 1, rect.bottom + 12)
  const stack = document.elementsFromPoint(sampleX, sampleY)
  const behind = stack.find((el) => !navEl.contains(el) && el !== navEl)
  if (!behind) {
    return isHeroPage ? 'transparent' : 'cement'
  }

  // 2. Over hero sections (#home or case-study hero banner), navbar stays transparent!
  const homeSection = behind.closest('#home, .study-hero-banner')
  if (homeSection) {
    return 'transparent'
  }

  // 3. Direct section identifier check for orangish / peach sections
  // When on orange/peach background, navbar must be cement (#dcdcdc)!
  const orangeSection = behind.closest(
    '#about, .rcf-who, #recent-experiences, .recent-experiences, #stats, .hoy-stats-section, #services, .servicesBlock, .rcf-stories, #leadership, .leadership, #insta-feed, #contact, .study-band--peach'
  )
  if (orangeSection) {
    return 'cement'
  }

  // 4. Direct section identifier check for greyish / cement / white sections
  // When on greyish/white background, navbar must be orange (#ee7d2e)!
  const greyishSection = behind.closest(
    '.rcf-featured, #awards, .awards-section, #clients, .clients, footer, .footer, .study-band--grey, .study-band--white'
  )
  if (greyishSection) {
    return 'orange'
  }

  // 5. Computed RGB fallback check
  const [r, g, b] = getEffectiveBg(behind)
  const isVibrantOrange = r > 180 && r > g + 40 && b < 100
  const isPeachOrange = r > 225 && g > 195 && r - b >= 14
  if (isVibrantOrange || isPeachOrange) {
    return 'cement'
  }

  return 'orange'
}

export default function Navigation() {
  const { social } = useSiteData()
  const pathname = usePathname() || '/'
  const isHeroRoute = pathname === '/' || pathname.startsWith('/case-studies/')
  const [scrolled, setScrolled] = useState(false)
  const [navTheme, setNavTheme] = useState(isHeroRoute ? 'transparent' : 'cement') // 'transparent' | 'cement' | 'orange'
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  const navRef = useRef(null)
  const menu = useRef(null)
  const [contactOpen, setContactOpen] = useState(false)
  const closeContact = useCallback(() => {
    setContactOpen(false)
    if (location.hash === '#contact') history.replaceState(null, '', location.pathname + location.search)
  }, [])
  const closeMenu = useCallback(() => setMenuOpen(false), [])
  useOverlay(menuOpen, menu, closeMenu)

  useMagnetic(navRef, '.nav__link, .nav__social-link', 0.25)

  // Scroll detection: theme adaptation, scrolled state, and dynamic hero-to-corner spread
  const scrolledRef = useRef(false)
  const themeRef = useRef(isHeroRoute ? 'transparent' : 'cement')
  const activeSectionRef = useRef('home')
  const lastProgressRef = useRef(-1)

  useEffect(() => {
    // Cache section bounds to avoid querying getBoundingClientRect() on every frame
    let watchBounds = []

    const sectionWatchList = links.map(({ id }) => ({ id, navKey: id })).reverse()

    const measureSections = () => {
      const scrollY = window.__lenis?.scroll ?? window.scrollY

      // Measure active section watcher targets
      const newWatch = []
      sectionWatchList.forEach((item) => {
        const el = document.getElementById(item.id)
        if (el) {
          const rect = el.getBoundingClientRect()
          newWatch.push({
            navKey: item.navKey,
            top: rect.top + scrollY,
            bottom: rect.bottom + scrollY,
          })
        }
      })
      watchBounds = newWatch
    }

    measureSections()

    let rafId = 0
    const onScroll = () => {
      rafId = 0
      const y = window.__lenis?.scroll ?? window.scrollY

      // Scrolled state
      const isScrolled = y > 30
      if (scrolledRef.current !== isScrolled) {
        scrolledRef.current = isScrolled
        setScrolled(isScrolled)
      }

      // Calculate scroll progress (0 at top of hero, 1 once scrolled 120px)
      const scrollDist = 120
      const progress = Math.min(1, Math.max(0, y / scrollDist))
      if (lastProgressRef.current !== progress && navRef.current) {
        // Only update style when actively transitioning
        if (progress < 1 || lastProgressRef.current < 1) {
          navRef.current.style.setProperty('--nav-scroll-p', progress.toFixed(3))
        }
        lastProgressRef.current = progress
      }

      // Detect background theme:
      // - Home page / Hero: transparent like before
      // - Orange / peach background: #dcdcdc (Featured Work cement color)
      // - Greyish / cement background: #ee7d2e (brand orange)
      const targetTheme = getNavThemeForBackground(navRef.current, y, pathname)
      if (themeRef.current !== targetTheme) {
        themeRef.current = targetTheme
        setNavTheme(targetTheme)
      }

      // Detect active section for navbar link indicator
      let currentSec = ''
      for (let i = 0; i < watchBounds.length; i++) {
        const b = watchBounds[i]
        if (y + 240 >= b.top && y + 80 <= b.bottom) {
          currentSec = b.navKey
          break
        }
      }

      if (activeSectionRef.current !== currentSec) {
        activeSectionRef.current = currentSec
        setActiveSection(currentSec)
      }
    }

    const scheduleScroll = () => {
      if (!rafId) {
        rafId = requestAnimationFrame(onScroll)
      }
    }

    window.addEventListener('scroll', scheduleScroll, { passive: true })
    window.addEventListener('resize', measureSections)

    // Remeasure after initial layout settlements
    const observer = new ResizeObserver(() => {
      measureSections()
      scheduleScroll()
    })
    const main = document.querySelector('main')
    if (main) observer.observe(main)
    onScroll()
    const settleRaf = requestAnimationFrame(() => {
      measureSections()
      onScroll()
    })

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      cancelAnimationFrame(settleRaf)
      window.removeEventListener('scroll', scheduleScroll)
      window.removeEventListener('resize', measureSections)
      observer.disconnect()
    }
  }, [pathname])

  useEffect(() => {
    const desktop = matchMedia('(min-width: 1024px)')
    const onResize = () => { if (desktop.matches) closeMenu() }
    desktop.addEventListener('change', onResize)
    return () => desktop.removeEventListener('change', onResize)
  }, [closeMenu])

  const isContactPage = pathname === '/contact' || pathname === '/connect'
  const drawer = !isContactPage && contactConfig.presentation === 'drawer'
  useEffect(() => {
    if (pathname !== '/') return
    const contactHash = () => {
      if (location.hash !== '#contact') return
      if (drawer) setContactOpen(true)
      else location.replace('/contact')
    }
    contactHash()
    window.addEventListener('hashchange', contactHash)
    return () => window.removeEventListener('hashchange', contactHash)
  }, [pathname, drawer])

  const handleNavClick = (e, href) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    closeMenu()
    if (href === '/contact' && drawer) {
      e.preventDefault()
      setContactOpen(true)
      return
    }
    if (pathname !== '/') return
    const target = document.getElementById(href === '/' ? 'home' : href.slice(2))
    if (!target) return
    e.preventDefault()
    if (location.pathname + location.hash !== href) history.pushState(null, '', href)
    requestAnimationFrame(() => {
      if (window.__lenis) {
        window.__lenis.scrollTo(href === '/' ? 0 : target, { duration: 0.65, force: true })
      } else if (href === '/') window.scrollTo(0, 0)
      else target.scrollIntoView()
    })
  }

  const isLinkActive = (link) => {
    if (pathname === '/') return activeSection === link.id
    if (isContactPage) return link.href === '/contact'
    if (pathname.startsWith('/categories/')) return link.id === 'recent-experiences'
    if (pathname.startsWith('/case-studies/')) return link.id === 'services'
    return false
  }

  return (
    <>
      <header
        ref={navRef}
        className={`nav nav--theme-${navTheme} ${scrolled ? 'nav--scrolled' : ''} ${pathname === '/' && !scrolled ? 'nav--hero-top' : ''}`}
      >
        <div className="nav__inner">
          {/* Left: Primary Section Navigation Links */}
          <nav className="nav__links" aria-label="Main Navigation">
            {links.map((l) => (
              <Link
                key={l.href}
                aria-current={isLinkActive(l) ? "location" : undefined}
                href={l.href}
                prefetch={false}
                className={`nav__link ${isLinkActive(l) ? 'nav__link--active' : ''}`}
                onClick={(e) => handleNavClick(e, l.href)}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Center: Rockcastle Logo & Tagline (Pinned Dead Center) */}
          <div className="nav__brand-center-anchor">
            <Link
              href="/"
              className="nav__brand"
              aria-label="Rock Castle — Experience Un-Ltd"
              onClick={(e) => handleNavClick(e, '/')}
            >
              <img
                src="/rockcastle-logo-black.png"
                alt="Rock Castle"
                className="nav__brand-wordmark"
              />
              <span className="nav__brand-divider" aria-hidden="true" />
              <div className="nav__brand-tagline">
                <span>EXPERIENCE</span>
                <span>UN-LTD</span>
              </div>
            </Link>
          </div>

          {/* Right: Social Glyphs (LinkedIn & Instagram) and Mobile Hamburger Toggle */}
          <div className="nav__right">
            {/* Social Icons (LinkedIn & Instagram) */}
            <div className="nav__socials">
              <a
                href={social.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="nav__social-link"
                aria-label="LinkedIn"
              >
                <svg
                  className="nav__social-icon"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="currentColor"
                >
                  <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.45a1.63 1.63 0 1 0 0 3.26 1.63 1.63 0 0 0 0-3.26z" />
                </svg>
              </a>

              <a
                href={social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="nav__social-link"
                aria-label="Instagram"
              >
                <svg
                  className="nav__social-icon"
                  viewBox="0 0 24 24"
                  width="24"
                  height="24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
            </div>

            {/* Mobile Hamburger Toggle */}
            <button
              className={`nav__toggle ${menuOpen ? 'nav__toggle--active' : ''}`}
              onClick={() => setMenuOpen(open => !open)}
              aria-controls="mobile-menu"
              aria-label="Toggle Navigation Menu"
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Menu Drawer */}
      <div id="mobile-menu" ref={menu} data-lenis-prevent inert={!menuOpen} className={`menu ${menuOpen ? 'menu--open' : ''}`} aria-hidden={!menuOpen}>
        <div className="menu__header">
          <span className="menu__tag">[ NAVIGATION ]</span>
          <span className="menu__location">GURUGRAM // NEW DELHI // GLOBAL</span>
        </div>

        <nav className="menu__nav" aria-label="Mobile navigation">
          {links.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              className={`menu__link ${isLinkActive(l) ? 'menu__link--active' : ''}`}
              onClick={(e) => handleNavClick(e, l.href)}
              style={{ transitionDelay: menuOpen ? `${0.06 + i * 0.04}s` : '0s' }}
            >
              <span className="menu__link-index">0{i + 1}</span>
              <span className="menu__link-label">{l.label}</span>
            </Link>
          ))}
        </nav>

        <div className="menu__footer">
          <div className="menu__socials">
            <a
              href={social.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="menu__social-link"
            >
              LinkedIn ↗
            </a>
            <a
              href={social.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="menu__social-link"
            >
              Instagram ↗
            </a>
          </div>

          <span className="menu__accent">Architects of Unforgettable Spaces</span>
        </div>
      </div>
      {drawer && <ContactDrawer open={contactOpen} onClose={closeContact} />}
    </>
  )
}
