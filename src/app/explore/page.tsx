'use client';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';
import FiltersBar from '@/components/FiltersBar';
import EventList from '@/components/EventList';
import { Sparkles } from 'lucide-react';

export default function Explore() {
  return (
    <PageShell>
      <PageHeader
        title="Explore Events"
        description="Discover amazing events happening around you"
      />
      
      <div className="space-y-6">
        <FiltersBar />
        <EventList />
      </div>
    </PageShell>
  );
}
