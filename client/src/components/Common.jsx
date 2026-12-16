import { CalendarSearch, CircleAlert } from 'lucide-react'
import { Button } from './ui/button'
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from './ui/dialog'

export function Results({ state, empty, action, children }) {
  if (state.error || empty) {
    const Icon = state.error ? CircleAlert : CalendarSearch
    return (
      <div
        className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-white py-12 px-4 text-center"
        role="status"
      >
        <Icon className="size-8 text-primary" />
        <p className="font-medium">{state.error || empty}</p>
        {state.error ? (
          <Button variant="outline" onClick={state.refresh}>
            Try again
          </Button>
        ) : (
          action
        )}
      </div>
    )
  }
  if (!state.data)
    return (
      <div className="event-grid" role="status" aria-label="Loading">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-64 rounded-xl bg-black/5 motion-safe:animate-pulse" />
        ))}
      </div>
    )
  return children
}

export function Confirm({ title, description, label, close, confirm, busy }) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) close()
      }}
    >
      <DialogContent>
        <DialogTitle className="pr-8 text-xl font-bold">{title}</DialogTitle>
        <DialogDescription className="mt-3 text-sm leading-relaxed text-secondary">
          {description}
        </DialogDescription>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={busy}>
              Go back
            </Button>
          </DialogClose>
          <Button variant="destructive" disabled={busy} onClick={confirm}>
            {busy ? 'Cancelling…' : label}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
