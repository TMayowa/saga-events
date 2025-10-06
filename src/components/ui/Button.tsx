'use client';
import { ButtonHTMLAttributes, ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
}

export function Button({ children, variant = 'primary', className = '', ...props }: ButtonProps) {
  const base = 'inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm transition border focus:outline-none focus:ring-2 focus:ring-token-primary/40 disabled:opacity-50 disabled:cursor-not-allowed';
  const variants = {
    primary: 'bg-token-primary text-token-on-primary border-token-primary/20 hover:bg-token-primary-600',
    secondary: 'bg-token-surface text-token-text border-token-border hover:bg-token-surface-600',
    ghost: 'bg-transparent text-token-text border-token-border hover:bg-token-surface',
  };
  
  return (
    <button
      className={twMerge(base, variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}
