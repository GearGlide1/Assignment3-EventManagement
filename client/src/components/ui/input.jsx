import { cn } from './button'

export function Input({ className, ...props }) {
  return <input data-slot="input" className={cn('field', className)} {...props} />
}
