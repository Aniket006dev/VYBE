/** @vitest-environment jsdom */
import { fireEvent, render, screen } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'

function renderApp() {
  return render(<BrowserRouter><App /></BrowserRouter>)
}

describe('VYBE discovery page', () => {
  it('renders the discovery hero and upcoming event cards', () => {
    renderApp()

    expect(screen.getByRole('heading', { level: 1 })).toBeTruthy()
    expect(screen.getByText('Afterglow Festival')).toBeTruthy()
    expect(screen.getByText('The Art of Slow Living')).toBeTruthy()
  })

  it('filters cards by the selected category', () => {
    renderApp()
    fireEvent.click(screen.getByRole('button', { name: 'Music' }))

    expect(screen.getByText('Afterglow Festival')).toBeTruthy()
    expect(screen.queryByText('The Art of Slow Living')).toBeNull()
  })

  it('filters event cards from the search field', () => {
    renderApp()
    fireEvent.change(screen.getByRole('textbox', { name: 'Search events' }), { target: { value: 'Oakland' } })

    expect(screen.getByText('The Art of Slow Living')).toBeTruthy()
    expect(screen.queryByText('Afterglow Festival')).toBeNull()
  })
})
