import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import Container from './Container';

interface PageShellProps {
  children: ReactNode;
  className?: string;
  containerClassName?: string;
  noPadding?: boolean;
  fullWidth?: boolean;
}

export default function PageShell({ 
  children, 
  className,
  containerClassName,
  noPadding = false,
  fullWidth = false 
}: PageShellProps) {
  const content = (
    <div className={cn(
      'min-h-[calc(100vh-4rem)] pb-20 md:pb-8',
      !noPadding && 'pt-6',
      className
    )}>
      {children}
    </div>
  );

  if (fullWidth) {
    return content;
  }

  return (
    <Container className={containerClassName}>
      {content}
    </Container>
  );
}
