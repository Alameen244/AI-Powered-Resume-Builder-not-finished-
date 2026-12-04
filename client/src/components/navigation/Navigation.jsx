import { useEffect, useState } from 'react'
import AppBar from '@mui/material/AppBar'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import { useView } from '../../context/ViewContext.jsx'

const navItems = ['Builder', 'Templates', 'AI', 'Launch']

export function Navigation({ mode, onToggleMode }) {
  const [open, setOpen] = useState(false)
  const { navigateTo } = useView()
  const modeLabel = mode === 'light' ? 'Light' : 'Dark'

  useEffect(() => {
    if (!open) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
      }
    }
    const handleResize = () => {
      if (window.innerWidth > 900) {
        setOpen(false)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('resize', handleResize, { passive: true })
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('resize', handleResize)
    }
  }, [open])

  return (
    <>
      <AppBar className="nav-shell" position="fixed" elevation={0}>
        <Box className="nav-pill" component="nav" aria-label="Primary">
          <a className="nav-mark" href="#top" aria-label="Go to top">
            MyResumeIsCooked
          </a>
          <Box className="nav-links">
            {navItems.map((item) => (
              <Button
                key={item}
                href={`#${item.toLowerCase()}`}
                onClick={(e) => {
                  if (item.toLowerCase() === 'builder') {
                    e.preventDefault()
                    navigateTo('builder')
                  }
                }}
              >
                {item}
              </Button>
            ))}
          </Box>
          <button
            className="theme-toggle"
            type="button"
            onClick={onToggleMode}
            aria-label={`Current color theme: ${modeLabel}. Switch color theme`}
          >
            <span>{modeLabel}</span>
            <i aria-hidden="true" />
          </button>
          <IconButton
            className={`menu-button ${open ? 'is-open' : ''}`}
            disableRipple
            onClick={() => setOpen((value) => !value)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
          >
            <span className="menu-button__line" aria-hidden="true" />
            <span className="menu-button__line" aria-hidden="true" />
          </IconButton>
        </Box>
      </AppBar>
      <Box className={`nav-overlay ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        {navItems.map((item, index) => (
          <a
            key={item}
            href={`#${item.toLowerCase()}`}
            style={{ '--delay': `${110 + index * 55}ms` }}
            onClick={(e) => {
              setOpen(false)
              if (item.toLowerCase() === 'builder') {
                e.preventDefault()
                navigateTo('builder')
              }
            }}
          >
            {item}
          </a>
        ))}
      </Box>
    </>
  )
}
