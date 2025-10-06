'use client';
import FiltersBar from '@/components/FiltersBar';
import Container from '@/components/layout/Container';

export default function ExploreHeader() {
  return (
    <div className="sticky top-14 z-30 border-b border-token-border bg-token-bg/80 backdrop-blur">
      <Container className="py-3">
        <FiltersBar />
      </Container>
    </div>
  );
}