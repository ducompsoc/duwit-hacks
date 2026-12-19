"use client"

import { HashLink } from "@/components/hash-link"
import { NAV_LOCK_EVENT, NAV_UNLOCK_EVENT, type NavLockDetail, isProgrammaticScroll } from "@/lib/scroll"
import { usePathname } from "next/navigation"
import { useEffect, useRef, useState } from "react"

const links = [
  { href: "/", id: "home", label: "Home" },
  { href: "/#countdown", id: "countdown", label: "Countdown" },
  { href: "/#about", id: "about", label: "About" },
  { href: "/#sponsors", id: "sponsors", label: "Sponsors" },
  { href: "/#mailinglist", id: "mailinglist", label: "Mailing list" },
  { href: "/#previous-hackathons", id: "previous-hackathons", label: "Previous Hackathons" },
] as const

const scrollSectionIds = ["countdown", "about", "sponsors", "mailinglist", "previous-hackathons"] as const

export function SiteNav() {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)

  useEffect(() => {
    setOpen(false)
  }, [pathname])

  const navLockTargetRef = useRef<string | null>(null)

  useEffect(() => {
    if (pathname !== "/") {
      setActive(null)
      navLockTargetRef.current = null
      return
    }

    const atHero = () => window.scrollY < window.innerHeight * 0.45

    const scrollPaddingTop = () => {
      const value = Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
      return Number.isFinite(value) ? value : 0
    }

    const sectionTop = (node: HTMLElement) => node.getBoundingClientRect().top + window.scrollY

    const updateActive = () => {
      if (navLockTargetRef.current ?? isProgrammaticScroll()) return

      if (atHero()) {
        setActive("home")
        return
      }

      const reference = window.scrollY + scrollPaddingTop() + 4
      let next: (typeof scrollSectionIds)[number] = scrollSectionIds[0]

      for (const id of scrollSectionIds) {
        const node = document.getElementById(id)
        if (!node) continue
        if (sectionTop(node) <= reference) next = id
        else break
      }

      setActive(next)
    }

    const onNavLock = (event: Event) => {
      const targetId = (event as CustomEvent<NavLockDetail>).detail?.targetId
      if (!targetId) return
      navLockTargetRef.current = targetId
      setActive(targetId)
    }

    const onNavUnlock = () => {
      navLockTargetRef.current = null
      updateActive()
    }

    updateActive()
    window.addEventListener("scroll", updateActive, { passive: true })
    window.addEventListener("resize", updateActive)
    window.addEventListener(NAV_LOCK_EVENT, onNavLock)
    window.addEventListener(NAV_UNLOCK_EVENT, onNavUnlock)
    return () => {
      window.removeEventListener("scroll", updateActive)
      window.removeEventListener("resize", updateActive)
      window.removeEventListener(NAV_LOCK_EVENT, onNavLock)
      window.removeEventListener(NAV_UNLOCK_EVENT, onNavUnlock)
    }
  }, [pathname])

  return (
    <header className={`site-nav${open ? " is-open" : ""}`}>
      <div className="site-nav-bar">
        <button
          type="button"
          className="site-nav-toggle"
          aria-expanded={open}
          aria-controls="site-nav-menu"
          onClick={() => setOpen((value) => !value)}
        >
          <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
          <span className="site-nav-toggle-bars" aria-hidden="true" />
        </button>

        <nav
          id="site-nav-menu"
          className={`site-nav-links${open ? " is-open" : ""}`}
          aria-label="Primary"
          onClick={() => setOpen(false)}
        >
          {links.map((link) => {
            const current = pathname === "/" && active === link.id
            return (
              <HashLink
                key={link.href}
                href={link.href}
                className="site-nav-link"
                aria-current={current ? "true" : undefined}
              >
                {link.label}
              </HashLink>
            )
          })}
        </nav>
      </div>
    </header>
  )
}
