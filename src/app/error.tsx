'use client';
import Container from '@/components/layout/Container';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <Container className="py-24 text-center space-y-4">
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="text-white/60">{String(error?.message || 'Unknown error')}</p>
      <button 
        onClick={reset} 
        className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        Try again
      </button>
    </Container>
  );
}
