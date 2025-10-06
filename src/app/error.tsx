'use client';
import Container from '@/components/layout/Container';

export default function GlobalError({ error }: any) {
  return (
    <html>
      <body>
        <Container className="py-24 text-center space-y-2">
          <h1 className="text-3xl font-bold">Something went wrong</h1>
          <p className="text-token-muted">{String(error?.message || 'Unknown error')}</p>
          <a className="underline" href="/explore">
            Go home
          </a>
        </Container>
      </body>
    </html>
  );
}