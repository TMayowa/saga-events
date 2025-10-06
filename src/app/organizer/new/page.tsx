'use client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { EventCreateSchema } from '@/lib/validators';
import { useRouter } from 'next/navigation';
import PlacesAutocomplete from '@/components/PlacesAutocomplete';

export default function CreateEventPage() {
  const router = useRouter();
  const { register, setValue, getValues, handleSubmit, formState: { errors, isSubmitting } } = useForm({ resolver: zodResolver(EventCreateSchema as any) as any });

  const onSelectPlace = (p: any) => {
    setValue('venue.name', p.name, { shouldValidate: true });
    setValue('venue.address', p.address, { shouldValidate: true });
    setValue('venue.city', p.city || '');
    setValue('venue.lat', p.lat, { shouldValidate: true });
    setValue('venue.lng', p.lng, { shouldValidate: true });
  };

  const onSubmit = async () => {
    try {
      // Use getValues() to safely get form values without DOM references
      const formValues = getValues();
      
      // Log raw form values for debugging (but not for JSON stringification)
      console.log('Raw form values type check:', {
        title: typeof formValues.title,
        imageUrls: typeof formValues.imageUrls,
        venue: typeof formValues.venue
      });
      
      // Validate required fields
      if (!formValues.title || !formValues.category || !formValues.description) {
        alert('Please fill in all required fields (Title, Category, Description)');
        return;
      }
      
      if (!formValues.venue?.name || !formValues.venue?.address || !formValues.venue?.city) {
        alert('Please fill in all venue information or use Places Autocomplete');
        return;
      }
      
      // Extract imageUrls - handle both array and dot notation
      let imageUrl = '';
      if (formValues.imageUrls && Array.isArray(formValues.imageUrls)) {
        imageUrl = formValues.imageUrls[0];
      } else if (formValues.imageUrls && typeof formValues.imageUrls === 'object') {
        imageUrl = (formValues.imageUrls as any)['0'];
      } else if ((formValues as any)['imageUrls.0']) {
        imageUrl = (formValues as any)['imageUrls.0'];
      }
      
      if (!imageUrl || typeof imageUrl !== 'string') {
        alert('Please provide at least one image URL');
        return;
      }
      
      if (!formValues.organizerSlug) {
        alert('Please provide an organizer slug (e.g., city-org-oslo)');
        return;
      }
      
      // Extract audience - handle both array and dot notation
      let audienceValue = 'All ages';
      if (formValues.audience && Array.isArray(formValues.audience)) {
        audienceValue = formValues.audience[0] || 'All ages';
      } else if (formValues.audience && typeof formValues.audience === 'object') {
        audienceValue = (formValues.audience as any)['0'] || 'All ages';
      } else if ((formValues as any)['audience.0']) {
        audienceValue = (formValues as any)['audience.0'];
      }
      
      // Explicitly construct clean payload - primitives only
      const payload = {
        title: String(formValues.title).trim(),
        category: String(formValues.category).trim(),
        tags: [],
        description: String(formValues.description).trim(),
        startTs: String(formValues.startTs),
        endTs: String(formValues.endTs),
        priceNok: parseFloat(String(formValues.priceNok || '0')),
        isFree: Boolean(formValues.isFree),
        imageUrls: [String(imageUrl).trim()],
        language: String(formValues.language || 'English').trim(),
        audience: [String(audienceValue).trim()],
        ticketsUrl: formValues.ticketsUrl ? String(formValues.ticketsUrl).trim() : undefined,
        venue: {
          name: String(formValues.venue.name).trim(),
          address: String(formValues.venue.address).trim(),
          city: String(formValues.venue.city).trim(),
          lat: parseFloat(String(formValues.venue.lat)),
          lng: parseFloat(String(formValues.venue.lng))
        },
        organizerSlug: String(formValues.organizerSlug).trim()
      };
      
      // Log payload before stringification to ensure it's clean
      console.log('Clean payload:', payload);
      
      const res = await fetch('/api/events', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      
      if (res.ok) {
        const j = await res.json();
        alert('Event created successfully!');
        router.push(`/event/${j.event.id}`);
      } else {
        const errorText = await res.text();
        console.error('Server error:', errorText);
        let errorMessage = 'Failed to create event.';
        try {
          const errorJson = JSON.parse(errorText);
          errorMessage = errorJson.error || errorText;
        } catch {
          errorMessage = errorText;
        }
        alert('Error creating event: ' + errorMessage);
      }
    } catch (error) {
      console.error('Submit error:', error);
      alert('Error creating event: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  return (
    <main className="mx-auto max-w-3xl p-4 space-y-4">
      <h1 className="text-2xl font-bold">Create Event</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4">
        <input className="input" placeholder="Title" {...register('title')} />
        <input className="input" placeholder="Category" {...register('category')} />
        <textarea className="textarea" placeholder="Description" {...register('description')} />
        <div className="grid grid-cols-2 gap-2">
          <input className="input" type="datetime-local" {...register('startTs')} />
          <input className="input" type="datetime-local" {...register('endTs')} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <input className="input" type="number" step="0.01" placeholder="Price (NOK)" {...register('priceNok', { valueAsNumber: true })} />
          <label className="flex items-center gap-2"><input type="checkbox" {...register('isFree')} /> Free</label>
        </div>
        <input className="input" placeholder="Image URL" {...register('imageUrls.0')} />
        <input className="input" placeholder="Language" defaultValue="English" {...register('language')} />
        <input className="input" placeholder="Audience (comma-separated)" {...register('audience.0')} />
        <input className="input" placeholder="Tickets URL (optional)" {...register('ticketsUrl')} />

        <h3 className="font-semibold mt-2">Venue</h3>
        <PlacesAutocomplete onSelect={onSelectPlace} />
        <input className="input" placeholder="Venue name" {...register('venue.name')} />
        <input className="input" placeholder="Address" {...register('venue.address')} />
        <div className="grid grid-cols-3 gap-2">
          <input className="input" placeholder="City" {...register('venue.city')} />
          <input className="input" placeholder="Lat" type="number" step="0.000001" {...register('venue.lat', { valueAsNumber: true })} />
          <input className="input" placeholder="Lng" type="number" step="0.000001" {...register('venue.lng', { valueAsNumber: true })} />
        </div>
        <h3 className="font-semibold mt-2">Organizer</h3>
        <input className="input" placeholder="Organizer Slug (e.g., futurefest-oslo)" {...register('organizerSlug')} />
        <button disabled={isSubmitting} className="rounded-xl bg-white/10 px-4 py-2">{isSubmitting ? 'Publishing…' : 'Publish'}</button>
        <pre className="text-xs text-red-400">{JSON.stringify(errors, null, 2)}</pre>
      </form>
      <style jsx global>{`
        .input{border:1px solid #27272a;border-radius:0.75rem;padding:0.5rem 0.75rem;background:transparent}
        .textarea{border:1px solid #27272a;border-radius:0.75rem;padding:0.5rem 0.75rem;background:transparent;min-height:120px}
      `}</style>
    </main>
  );
}
