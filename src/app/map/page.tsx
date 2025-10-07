import MapView from '@/components/MapView';
import FiltersBar from '@/components/FiltersBar';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';

export default function MapPage() {
  return (
    <PageShell>
      <PageHeader
        title="Map View"
        description="Pan and zoom to find nearby events on the map"
      />
      <div className="space-y-6">
        <FiltersBar />
        <MapView />
      </div>
    </PageShell>
  );
}
