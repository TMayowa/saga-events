import Container from '@/components/layout/Container';

export default function NotFound() {
  return (
    <Container className="py-24 text-center space-y-2">
      <h1 className="text-3xl font-bold">Page not found</h1>
      <p className="text-token-muted">
        Let's get you back to{' '}
        <a className="underline" href="/explore">
          Explore
        </a>
        .
      </p>
    </Container>
  );
}