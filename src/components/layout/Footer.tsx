import Container from './Container';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-token-border">
      <Container className="py-10 grid gap-6 md:grid-cols-3 text-sm text-token-muted">
        <div>
          <div className="font-semibold text-token-text">Saga</div>
          <p className="mt-2">Find what's happening around you.</p>
        </div>
        <div className="grid gap-2">
          <a className="hover:underline" href="/explore">
            Explore
          </a>
          <a className="hover:underline" href="/map">
            Map
          </a>
          <a className="hover:underline" href="/organizer">
            Organizer
          </a>
        </div>
        <div className="grid gap-2">
          <a className="hover:underline" href="/privacy">
            Privacy
          </a>
          <a className="hover:underline" href="/terms">
            Terms
          </a>
          <a className="hover:underline" href="/contact">
            Contact
          </a>
        </div>
      </Container>
    </footer>
  );
}