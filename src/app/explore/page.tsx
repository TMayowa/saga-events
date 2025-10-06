'use client';
import Container from '@/components/layout/Container';
import ExploreHeader from '@/components/ExploreHeader';
import EventList from '@/components/EventList';

export default function Explore() {
  return (
    <>
      <ExploreHeader />
      <Container className="py-6 space-y-4 min-h-screen">
        <h1 className="text-2xl font-bold">Explore</h1>
        <EventList />
      </Container>
    </>
  );
}
