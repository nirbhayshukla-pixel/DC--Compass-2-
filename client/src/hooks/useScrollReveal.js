import { useEffect } from 'react'

// Progressive reveal for long pages. Content remains visible when reduced motion
// is requested or IntersectionObserver is unavailable.
export function useScrollReveal(deps = []) {
  useEffect(() => {
    const nodes = document.querySelectorAll('[data-reveal]')
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      nodes.forEach(node => node.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -36px 0px' })
    nodes.forEach(node => observer.observe(node))
    return () => observer.disconnect()
  }, deps)
}
