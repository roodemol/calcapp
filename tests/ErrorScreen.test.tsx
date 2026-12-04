import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import ErrorScreen from '../src/pages/ErrorScreen'
import { routes } from '../src/App'

// REQ-004 — a friendly screen for unknown paths and render errors (DES-003,
// DEC-006). It must be a real, accessible landing and must not leak internals.

function renderAppAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
}

function renderThrowingRoute() {
  function Boom(): never {
    throw new Error('SENTINEL-SECRET')
  }
  const throwing = [{ path: '/', element: <Boom />, errorElement: <ErrorScreen /> }]
  const router = createMemoryRouter(throwing, { initialEntries: ['/'] })
  render(<RouterProvider router={router} />)
}

describe('TST-015 an unknown path shows the friendly screen', () => {
  it('shows a friendly heading and a link home', async () => {
    renderAppAt('/this-path-does-not-exist')

    expect(
      await screen.findByRole('heading', { name: /oops|available|wrong/i }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /dashboard|home/i })).toBeInTheDocument()
  })
})

describe('TST-016 a render error shows the same screen', () => {
  it('shows the friendly screen instead of a blank page', async () => {
    renderThrowingRoute()

    expect(
      await screen.findByRole('heading', { name: /oops|available|wrong/i }),
    ).toBeInTheDocument()
  })
})

describe('TST-019 the error screen is an accessible landing', () => {
  it('has a heading, focus, a page title and a real link home', async () => {
    renderAppAt('/this-path-does-not-exist')

    const heading = await screen.findByRole('heading', { name: /oops|available|wrong/i })
    expect(heading).toHaveFocus()
    expect(document.title).toMatch(/calcapp/i)
    expect(screen.getByRole('link', { name: /dashboard|home/i })).toHaveAttribute('href', '/')
  })
})

describe('TST-017 the error screen never leaks internals', () => {
  it('does not echo the raw error message', async () => {
    renderThrowingRoute()

    await screen.findByRole('heading', { name: /oops|available|wrong/i })

    expect(screen.queryByText(/SENTINEL-SECRET/)).not.toBeInTheDocument()
  })
})
