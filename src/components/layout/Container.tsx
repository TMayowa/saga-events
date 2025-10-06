import clsx from 'clsx';

export default function Container({ className, children }: any) {
  return <div className={clsx('mx-auto max-w-6xl px-4', className)}>{children}</div>;
}