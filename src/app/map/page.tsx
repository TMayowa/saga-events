import MapView from '@/components/MapView';
import FiltersBar from '@/components/FiltersBar';
import BottomNav from '@/components/BottomNav';

export default function MapPage() {
  return (
    <main className="mx-auto max-w-6xl p-4 space-y-4">
      <header className="space-y-2">
        <h1 className="text-2xl font-bold">Map</h1>
        <p className="text-sm text-zinc-400">Pan and zoom to find nearby events.</p>
      </header>
      <FiltersBar />
      <MapView />
      <BottomNav active="map" />
    </main>
  );
}
