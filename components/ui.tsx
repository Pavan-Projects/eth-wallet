'use client'

// Small set of styled building blocks reused across every screen.
// Keeping them here means the wallet has one consistent look.

import { forwardRef } from 'react'
import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  TextareaHTMLAttributes,
} from 'react'

function cx(...parts: Array<string | false | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

/* ---------------------------------- Card ---------------------------------- */

export function Card({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cx(
        'animate-in w-full rounded-3xl border border-white/10 bg-white/[0.04] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-8',
        className,
      )}
    >
      {children}
    </div>
  )
}

/* --------------------------------- Button --------------------------------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  loading?: boolean
  fullWidth?: boolean
}

const buttonVariants: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-500 shadow-lg shadow-brand-600/30',
  secondary:
    'bg-white/10 text-white hover:bg-white/15 border border-white/10',
  ghost: 'bg-transparent text-zinc-300 hover:bg-white/5',
  danger: 'bg-red-500/15 text-red-300 hover:bg-red-500/25 border border-red-500/20',
}

export function Button({
  variant = 'primary',
  loading = false,
  fullWidth = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={cx(
        'inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition-all',
        'focus:outline-none focus:ring-2 focus:ring-brand-400/60 focus:ring-offset-2 focus:ring-offset-[#0b0b12]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        buttonVariants[variant],
        fullWidth && 'w-full',
        className,
      )}
    >
      {loading && <Spinner />}
      {children}
    </button>
  )
}

/* --------------------------------- Inputs --------------------------------- */

type InputProps = InputHTMLAttributes<HTMLInputElement> & { label?: string }

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, className, ...props },
  ref,
) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-xs font-medium text-zinc-400">{label}</span>
      )}
      <input
        ref={ref}
        {...props}
        className={cx(
          'w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white',
          'placeholder:text-zinc-500 focus:border-brand-400/60 focus:outline-none focus:ring-2 focus:ring-brand-400/30',
          className,
        )}
      />
    </label>
  )
})

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string }

export function Textarea({ label, className, ...props }: TextareaProps) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-xs font-medium text-zinc-400">{label}</span>
      )}
      <textarea
        {...props}
        className={cx(
          'w-full resize-none rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white',
          'placeholder:text-zinc-500 focus:border-brand-400/60 focus:outline-none focus:ring-2 focus:ring-brand-400/30',
          className,
        )}
      />
    </label>
  )
}

/* -------------------------------- Feedback -------------------------------- */

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cx('h-4 w-4 animate-spin', className)}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
    </svg>
  )
}

export function ErrorNote({ children }: { children: ReactNode }) {
  if (!children) return null
  return (
    <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
      {children}
    </p>
  )
}

export function Pill({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-300">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      {children}
    </span>
  )
}

/* ------------------------------- App shell -------------------------------- */

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <div
      className="grid place-items-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-500 shadow-lg shadow-brand-600/40"
      style={{ width: size, height: size }}
    >
      <svg width={size * 0.55} height={size * 0.55} viewBox="0 0 24 24" fill="none">
        <path d="M12 2l6 10-6 3.5L6 12 12 2z" fill="white" fillOpacity="0.95" />
        <path d="M12 16.8l6-3.5-6 8.7-6-8.7 6 3.5z" fill="white" fillOpacity="0.7" />
      </svg>
    </div>
  )
}
