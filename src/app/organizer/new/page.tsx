'use client';
import { useState, useRef, useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { EventCreateSchema } from '@/lib/validators';
import { useRouter } from 'next/navigation';
import PlacesAutocomplete from '@/components/PlacesAutocomplete';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Calendar, MapPin, Image as ImageIcon, Ticket, ArrowRight, ArrowLeft, Sparkles, Upload, X, Plus } from 'lucide-react';
import Link from 'next/link';
import { categories } from '@/lib/uiData';

type Organizer = {
  id: string;
  name: string;
  slug: string;
};

export default function CreateEventPage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('details');
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [hasUsedAutocomplete, setHasUsedAutocomplete] = useState(false);
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [loadingOrganizers, setLoadingOrganizers] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { register, control, setValue, getValues, watch, handleSubmit, formState: { errors, isSubmitting } } = useForm<any>({ 
    mode: 'onBlur', // Validate on blur
    defaultValues: {
      isFree: false,
      priceNok: 0,
      language: 'English',
      audience: ['All ages'],
      imageUrls: []
    }
  });
  
  const isFree = watch('isFree', false);

  useEffect(() => {
    fetchOrganizers();
  }, []);

  const fetchOrganizers = async () => {
    try {
      const res = await fetch('/api/organizers');
      const data = await res.json();
      setOrganizers(data.organizers || []);
    } catch (error) {
      console.error('Error fetching organizers:', error);
    } finally {
      setLoadingOrganizers(false);
    }
  };

  const onSelectPlace = (p: any) => {
    setValue('venue.name' as any, p.name, { shouldValidate: true });
    setValue('venue.address' as any, p.address, { shouldValidate: true });
    setValue('venue.city' as any, p.city || '');
    setValue('venue.lat' as any, p.lat, { shouldValidate: true });
    setValue('venue.lng' as any, p.lng, { shouldValidate: true });
    setHasUsedAutocomplete(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      alert('Please upload a valid image file (JPEG, PNG, WebP, or GIF)');
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || 'Upload failed');
      }

      const { url } = await res.json();
      // Convert relative path to full URL for display
      const fullUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`;
      setUploadedImageUrl(url); // Keep relative path
      setValue('imageUrls' as any, [url], { shouldValidate: true }); // Set as array
    } catch (error) {
      console.error('Upload error:', error);
      alert('Failed to upload image: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsUploading(false);
    }
  };

  const removeImage = () => {
    setUploadedImageUrl('');
    setValue('imageUrls' as any, [], { shouldValidate: true }); // Clear array
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onSubmit = async () => {
    try {
      // Use getValues() to safely get form values without DOM references
      const formValues = getValues() as any;
      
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
      
      // Extract imageUrls - use uploaded image or form value
      let imageUrl = uploadedImageUrl;
      if (!imageUrl && formValues.imageUrls) {
        if (Array.isArray(formValues.imageUrls) && formValues.imageUrls.length > 0) {
          imageUrl = formValues.imageUrls[0];
        }
      }
      
      if (!imageUrl || typeof imageUrl !== 'string' || imageUrl.length === 0) {
        alert('Please upload an event image');
        setActiveTab('details'); // Switch to details tab to show the error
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
        priceNok: formValues.isFree ? 0 : parseFloat(String(formValues.priceNok || '0')),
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
    <PageShell>
      <PageHeader
        title="Create Event"
        description="Share your event with the community"
      />

      <form onSubmit={handleSubmit(onSubmit)} className="max-w-3xl mx-auto">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2 mb-6">
            <TabsTrigger value="details" className="gap-2">
              <Sparkles className="w-4 h-4" />
              Event Details
            </TabsTrigger>
            <TabsTrigger value="venue" className="gap-2">
              <MapPin className="w-4 h-4" />
              Venue & Organizer
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Event Details */}
          <TabsContent value="details" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  Basic Information
                </CardTitle>
                <CardDescription>Tell people about your event</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Event Title *</Label>
                  <Input id="title" placeholder="e.g., Summer Music Festival 2024" {...register('title')} />
                  {errors.title && <p className="text-sm text-red-400">{String(errors.title.message)}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Category *</Label>
                  <Controller
                    name="category"
                    control={control}
                    rules={{ required: 'Please select a category' }}
                    render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a category..." />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                              {cat}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  {errors.category && <p className="text-sm text-red-400">{String(errors.category.message)}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your event, what makes it special, and what attendees can expect..."
                    {...register('description')}
                    rows={5}
                  />
                  {errors.description && <p className="text-sm text-red-400">{String(errors.description.message)}</p>}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-400" />
                  Date & Time
                </CardTitle>
                <CardDescription>When is your event happening?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="startTs">Start Date & Time *</Label>
                    <Input id="startTs" type="datetime-local" {...register('startTs')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="endTs">End Date & Time *</Label>
                    <Input id="endTs" type="datetime-local" {...register('endTs')} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-blue-400" />
                  Pricing & Tickets
                </CardTitle>
                <CardDescription>Set your ticket pricing</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="isFree">Free Event</Label>
                    <p className="text-sm text-white/60">This event is free to attend</p>
                  </div>
                  <Controller
                    name="isFree"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        id="isFree"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>

                {!isFree && (
                  <div className="space-y-2">
                    <Label htmlFor="priceNok">Price (NOK)</Label>
                    <Input
                      id="priceNok"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...register('priceNok', { valueAsNumber: true })}
                    />
                    {errors.priceNok && <p className="text-sm text-red-400">{String(errors.priceNok.message)}</p>}
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="ticketsUrl">Tickets URL (Optional)</Label>
                  <Input
                    id="ticketsUrl"
                    type="url"
                    placeholder="https://tickets.example.com"
                    {...register('ticketsUrl')}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="w-5 h-5 text-blue-400" />
                  Media & Details
                </CardTitle>
                <CardDescription>Add images and additional information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="imageUpload">Event Image *</Label>
                  {uploadedImageUrl ? (
                    <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-token-border">
                      <img
                        src={uploadedImageUrl}
                        alt="Event preview"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={removeImage}
                        className="absolute top-2 right-2 p-2 rounded-full bg-red-500 hover:bg-red-600 text-white transition"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="gap-2"
                      >
                        <Upload className="w-4 h-4" />
                        {isUploading ? 'Uploading...' : 'Upload Image'}
                      </Button>
                      <input
                        ref={fileInputRef}
                        id="imageUpload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                      />
                    </div>
                  )}
                  <p className="text-xs text-white/50">
                    Upload a high-quality image (JPEG, PNG, WebP, or GIF • Max 5MB • Min 1200x630px recommended)
                  </p>
                  {errors.imageUrls && <p className="text-sm text-red-400">{String(errors.imageUrls.message)}</p>}
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="language">Language</Label>
                    <Input id="language" defaultValue="English" {...register('language')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="audience">Audience</Label>
                    <Input id="audience" placeholder="All ages" {...register('audience.0')} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-end">
              <Button type="button" onClick={() => setActiveTab('venue')} className="gap-2">
                Next: Venue & Organizer
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </TabsContent>

          {/* Tab 2: Venue & Organizer */}
          <TabsContent value="venue" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-blue-400" />
                  Venue Information
                </CardTitle>
                <CardDescription>Where will your event take place?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Search for a place</Label>
                  <PlacesAutocomplete onSelect={onSelectPlace} />
                  <p className="text-xs text-white/50">Search for a venue using Google Places</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="venueName">Venue Name *</Label>
                  <Input id="venueName" placeholder="Oslo Concert Hall" {...register('venue.name')} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Address *</Label>
                  <Input id="address" placeholder="Munkedamsveien 14, 0161 Oslo" {...register('venue.address')} />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="city">City *</Label>
                  <Input id="city" placeholder="Oslo" {...register('venue.city')} />
                </div>

                {!hasUsedAutocomplete && (
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="lat">Latitude *</Label>
                      <Input
                        id="lat"
                        type="number"
                        step="0.000001"
                        placeholder="59.9139"
                        {...register('venue.lat', { valueAsNumber: true })}
                      />
                      <p className="text-xs text-white/50">Or use Google Places search above to auto-fill</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="lng">Longitude *</Label>
                      <Input
                        id="lng"
                        type="number"
                        step="0.000001"
                        placeholder="10.7522"
                        {...register('venue.lng', { valueAsNumber: true })}
                      />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Organizer</CardTitle>
                <CardDescription>Who is organizing this event?</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingOrganizers ? (
                  <p className="text-sm text-white/60">Loading organizers...</p>
                ) : organizers.length === 0 ? (
                  <div className="space-y-3 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
                    <p className="text-sm text-yellow-200">
                      You need to create an organizer profile first before creating events.
                    </p>
                    <Link href="/organizers">
                      <Button variant="outline" className="gap-2">
                        <Plus className="w-4 h-4" />
                        Create Organizer Profile
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Label htmlFor="organizerSlug">Select Organizer *</Label>
                    <Controller
                      name="organizerSlug"
                      control={control}
                      render={({ field }) => (
                        <Select onValueChange={field.onChange} value={field.value}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose an organizer..." />
                          </SelectTrigger>
                          <SelectContent>
                            {organizers.map((org) => (
                              <SelectItem key={org.id} value={org.slug}>
                                {org.name} (@{org.slug})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-white/50">
                        Don't see your organization?
                      </p>
                      <Link href="/organizers" className="text-xs text-blue-400 hover:underline">
                        Create new organizer →
                      </Link>
                    </div>
                    {errors.organizerSlug && (
                      <p className="text-sm text-red-400">{String(errors.organizerSlug.message)}</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex items-center justify-between">
              <Button type="button" variant="outline" onClick={() => setActiveTab('details')} className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                Back to Details
              </Button>
              <Button type="submit" disabled={isSubmitting} className="gap-2">
                {isSubmitting ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Publishing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Publish Event
                  </>
                )}
              </Button>
            </div>
          </TabsContent>
        </Tabs>

        {/* Error Display */}
        {Object.keys(errors).length > 0 && (
          <Card className="mt-6 border-red-500/50 bg-red-500/10">
            <CardHeader>
              <CardTitle className="text-red-400">Please fix the following errors:</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="text-xs text-red-400 whitespace-pre-wrap">{JSON.stringify(errors, null, 2)}</pre>
            </CardContent>
          </Card>
        )}
      </form>
    </PageShell>
  );
}
