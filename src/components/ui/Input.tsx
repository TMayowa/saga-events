import { InputHTMLAttributes } from 'react';

type InputProps = InputHTMLAttributes<HTMLInputElement>;

export function Input({ className = '', ...props }: InputProps) {
  return (
    <input
      className={`w-full rounded-xl border border-zinc-800 bg-transparent px-3 py-2 outline-none focus:border-zinc-600 ${className}`}
      {...props}
    />
  );
}
