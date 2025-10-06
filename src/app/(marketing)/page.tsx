import Hero from '@/components/sections/Hero';
import Container from '@/components/layout/Container';

export const metadata = { title: 'Saga — Events that find you' };

export default function Marketing() {
  return (
    <>
      <Hero />
      <Container className="py-16 grid gap-10 md:grid-cols-3">
        <div>
          <h3 className="font-semibold mb-2">Live map</h3>
          <p className="text-sm text-token-muted">See what's happening around you right now.</p>
        </div>
        <div>
          <h3 className="font-semibold mb-2">Curated feed</h3>
          <p className="text-sm text-token-muted">Filter by city, category, price, and more.</p>
        </div>
        <div>
          <h3 className="font-semibold mb-2">One-click RSVP</h3>
          <p className="text-sm text-token-muted">Save, share, and add to your calendar.</p>
        </div>
      </Container>
    </>
  );
}
