export default function Badge({ children, className = '' }: any) {
  return (
    <span className={`inline-flex items-center gap-1 text-xs rounded-full px-2 py-1 border border-token-border bg-token-surface ${className}`}>
      {children}
    </span>
  );
}