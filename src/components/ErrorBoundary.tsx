import { Component, type ReactNode } from 'react'

interface State {
  failed: boolean
}

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="mx-auto max-w-md px-4 pt-32 text-center">
        <div className="display text-5xl font-bold">Something broke</div>
        <p className="mb-8 mt-3 text-[color:var(--muted)]">Reload and try again.</p>
        <button
          onClick={() => window.location.reload()}
          className="btn-primary h-12 rounded-2xl px-7 text-sm font-semibold"
        >
          Reload
        </button>
      </div>
    )
  }
}
