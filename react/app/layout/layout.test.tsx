import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { findA11yViolations } from '~test/axe'
import { Footer } from './Footer'
import { Header } from './Header'

function renderHeader(path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Header />
    </MemoryRouter>,
  )
}

describe('Header', () => {
  it('offers a skip link to the main content', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main-content',
    )
  })

  it('links the brand to the home page', () => {
    renderHeader()
    expect(screen.getByRole('link', { name: 'Movies Channel home' })).toHaveAttribute('href', '/')
  })

  it.each([
    ['/', 'Movies'],
    ['/collections', 'Collections'],
    ['/collections/create', 'Collections'],
  ])('marks only the current section at %s', (path, current) => {
    renderHeader(path)
    const nav = screen.getByRole('navigation', { name: 'Primary' })
    const active = within(nav)
      .getAllByRole('link')
      .filter((link) => link.getAttribute('aria-current') === 'page')
    expect(active.map((link) => link.textContent)).toEqual([current])
  })

  it('has no accessibility violations', async () => {
    const { container } = renderHeader()
    expect(await findA11yViolations(container)).toEqual([])
  })
})

describe('Footer', () => {
  it('renders the copyright inside a contentinfo landmark', () => {
    render(<Footer />)
    expect(screen.getByRole('contentinfo')).toHaveTextContent('© Movies Channel')
  })
})
