"use client";

import { useEffect, useRef } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useSiteData } from '@/components/SiteDataProvider'
import { navigation } from '@/lib/content'
import DotPattern from '@/components/ui/DotPattern'
import './Footer.css'

gsap.registerPlugin(ScrollTrigger)

export default function Footer({ reveal = true }) {
  const { footer, social } = useSiteData()
  const footerRef = useRef(null)
  const pathname = usePathname() || '/'

  useEffect(() => {
    if (!reveal) return

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (prefersReduced) return

    const footerEl = footerRef.current
    if (!footerEl) return

    const mainEl = document.querySelector('main')
    if (!mainEl) return

    let ro = null
    let ctx = null

    const initReveal = () => {
      const isMobile = window.innerWidth < 768 || footerEl.offsetHeight > window.innerHeight
      if (isMobile) {
        ctx?.revert()
        ctx = null
        footerEl.classList.remove('footer--reveal')
        footerEl.style.visibility = 'visible'
        footerEl.style.pointerEvents = 'auto'
        mainEl.style.marginBottom = ''
        return
      }

      footerEl.classList.add('footer--reveal')
      const h = footerEl.offsetHeight
      const targetMargin = `${h}px`
      if (mainEl.style.marginBottom !== targetMargin) {
        mainEl.style.marginBottom = targetMargin
      }

      if (ctx) ctx.revert()

      ctx = gsap.context(() => {
        ScrollTrigger.create({
          trigger: mainEl,
          start: () => `bottom bottom+=${Math.min(window.innerHeight, 700)}`,
          onEnter: () => {
            footerEl.style.visibility = 'visible'
            footerEl.style.pointerEvents = 'auto'
          },
          onEnterBack: () => {
            footerEl.style.visibility = 'visible'
            footerEl.style.pointerEvents = 'auto'
          },
          onLeaveBack: () => {
            footerEl.style.visibility = 'hidden'
            footerEl.style.pointerEvents = 'none'
          },
          onToggle: (self) => {
            const isVisible = self.isActive || self.progress > 0
            footerEl.style.visibility = isVisible ? 'visible' : 'hidden'
            footerEl.style.pointerEvents = isVisible ? 'auto' : 'none'
          },
        })

        const rect = mainEl.getBoundingClientRect()
        const isNearBottom = rect.bottom <= window.innerHeight + Math.min(window.innerHeight, 700)
        footerEl.style.visibility = isNearBottom ? 'visible' : 'hidden'
        footerEl.style.pointerEvents = isNearBottom ? 'auto' : 'none'
      })

      ScrollTrigger.refresh()
    }

    const timer = setTimeout(() => {
      initReveal()
    }, 60)

    let roTimer = null
    ro = new ResizeObserver(() => {
      if (roTimer) clearTimeout(roTimer)
      roTimer = setTimeout(() => {
        initReveal()
      }, 150)
    })
    ro.observe(footerEl)

    window.addEventListener('resize', initReveal)

    return () => {
      clearTimeout(timer)
      if (roTimer) clearTimeout(roTimer)
      if (ro) ro.disconnect()
      window.removeEventListener('resize', initReveal)
      if (ctx) ctx.revert()
      if (mainEl) mainEl.style.marginBottom = ''
      footerEl.classList.remove('footer--reveal')
      footerEl.style.visibility = ''
      footerEl.style.pointerEvents = ''
    }
  }, [reveal, pathname])

  const contactLines = [footer.contact.lines[1], footer.contact.lines[0], footer.contact.lines[2]].filter(Boolean)

  return (
    <footer ref={footerRef} className="footer" id="footer" aria-label="Site Footer">
      <DotPattern variant="hero" opacity={0.1} dotColor="#ffffff" zIndex={1} />
      <div className="footer__inner">
        {/* Top Callout Bar */}
        <div className="footer__top">
          <div className="footer__top-copy">
            <span className="footer__eyebrow">Let’s create<i /></span>
            <h2 className="footer__headline">Have an experience in mind?</h2>
          </div>
          <Link href="/contact" className="footer__contact-cta" data-magnetic data-magnetic-strength="0.22">
            <span>Contact Us ↗</span>
          </Link>
        </div>

        {/* Middle 4-Column Architectural Grid */}
        <div className="footer__grid">
          {/* Col 1: Brand Emblem & Ethos */}
          <div className="footer__col footer__col--brand">
            <Link href="/" className="footer__logo-link" aria-label="Rock Castle Home">
              <img
                src={footer.logo}
                alt="Rock Castle"
                className="footer__logo-img"
              />
              <div className="footer__brand-text">
                <strong>ROCK CASTLE</strong>
                <span>Experiences Un-ltd.</span>
              </div>
            </Link>
            <p className="footer__brand-desc">
              Integrated experiential agency engineering brand worlds, live spectacles, exhibitions &amp; spatial builds.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div className="footer__col footer__col--nav">
            <h3 className="footer__col-heading">Explore</h3>
            <nav className="footer__nav-grid" aria-label="Footer Navigation">
              {navigation.map(item => (
                <Link key={item.href} href={item.href} className="footer__link">
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Col 3: Office */}
          <div className="footer__col footer__col--office">
            <h3 className="footer__col-heading">{footer.office.title}</h3>
            <address className="footer__col-content footer__address">
              {footer.office.lines.map(line => (
                <span key={line}>{line}</span>
              ))}
            </address>
          </div>

          {/* Col 4: Contact & Socials */}
          <div className="footer__col footer__col--contact">
            <h3 className="footer__col-heading">{footer.contact.title}</h3>
            <div className="footer__col-content">
              {contactLines.map(value => (
                <a
                  key={value}
                  href={value.includes('@') ? `mailto:${value}` : `tel:${value.replaceAll(' ', '')}`}
                  className="footer__link"
                >
                  {value}
                </a>
              ))}
              <div className="footer__socials">
                {social?.linkedin && (
                  <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="footer__social-link">
                    LinkedIn ↗
                  </a>
                )}
                {social?.instagram && (
                  <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="footer__social-link">
                    Instagram ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Meta Bar */}
        <div className="footer__bottom">
          <span className="footer__copyright">{footer.copyright}</span>
          <span className="footer__bottom-location">Gurugram · New Delhi · Global</span>
          <span className="footer__bottom-motto">Experiences Un-ltd.</span>
        </div>
      </div>
    </footer>
  )
}
