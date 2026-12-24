import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, Route, Routes } from 'react-router'
import { expect, it } from 'vitest'
import { useFocusMain } from './useFocusMain'

function App() {
  useFocusMain()
  return (
    <>
      <Link to="/menu">Menu</Link>
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Link to="/next">Next</Link>} />
          <Route path="*" element={<p>Other page</p>} />
        </Routes>
      </main>
    </>
  )
}

const renderApp = () =>
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  )

it('leaves the focus alone on the first page', () => {
  renderApp()
  expect(document.body).toHaveFocus()
})

it('moves the focus to main when the clicked link disappears', async () => {
  renderApp()
  await userEvent.click(screen.getByRole('link', { name: 'Next' }))
  expect(screen.getByRole('main')).toHaveFocus()
})

it('keeps the focus on a link that is still on the page', async () => {
  renderApp()
  await userEvent.click(screen.getByRole('link', { name: 'Menu' }))
  expect(screen.getByRole('link', { name: 'Menu' })).toHaveFocus()
})
