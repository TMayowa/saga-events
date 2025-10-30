'use client';
import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Building2, Plus, ExternalLink, Mail, Calendar, CheckCircle2, User } from 'lucide-react';
import Link from 'next/link';

type Organizer = {
  id: string;
  name: string;
  slug: string;
  bio: string | null;
  website: string | null;
  contactEmail: string | null;
  verified: boolean;
  createdAt: string;
  _count: { events: number };
  owner: { id: string; name: string | null; email: string | null };
};

export default function OrganizersPage() {
  const { data: session } = useSession();
  const [organizers, setOrganizers] = useState<Organizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    bio: '',
    website: '',
    contactEmail: ''
  });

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
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);

    try {
      const res = await fetch('/api/organizers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || 'Failed to create organizer');
        return;
      }

      const { organizer } = await res.json();
      alert('Organizer created successfully!');
      setOrganizers([organizer, ...organizers]);
      setShowCreateForm(false);
      setFormData({ name: '', slug: '', bio: '', website: '', contactEmail: '' });
    } catch (error) {
      console.error('Error creating organizer:', error);
      alert('Failed to create organizer');
    } finally {
      setCreating(false);
    }
  };

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  };

  const handleNameChange = (name: string) => {
    setFormData({
      ...formData,
      name,
      slug: generateSlug(name)
    });
  };

  return (
    <PageShell>
      <PageHeader
        title="Organizers"
        description="Browse event organizers or create your own"
      />

      <div className="max-w-5xl mx-auto space-y-6">
        {/* Sign In CTA for Non-Authenticated Users */}
        {!session?.user && (
          <Card className="border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
            <CardContent className="py-8">
              <div className="text-center space-y-4">
                <div className="flex justify-center">
                  <div className="p-4 rounded-full bg-blue-500/20">
                    <Building2 className="w-8 h-8 text-blue-400" />
                  </div>
                </div>
                <div>
                  <h3 className="text-xl font-semibold mb-2">
                    Want to host events?
                  </h3>
                  <p className="text-white/70 max-w-md mx-auto">
                    Sign in to create your organizer profile and start hosting amazing events in your community.
                  </p>
                </div>
                <div className="flex items-center justify-center gap-3">
                  <Link href="/sign-in">
                    <Button size="lg" className="gap-2">
                      <User className="w-4 h-4" />
                      Sign In to Create
                    </Button>
                  </Link>
                  <Link href="/sign-up">
                    <Button size="lg" variant="outline" className="gap-2">
                      Sign Up
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Create New Organizer Button/Form */}
        {session?.user && (
          <Card className="border-blue-500/30 bg-blue-500/5">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-blue-400" />
                    Create Organizer Profile
                  </CardTitle>
                  <CardDescription>
                    Set up your organizer profile to start creating events
                  </CardDescription>
                </div>
                {!showCreateForm && (
                  <Button onClick={() => setShowCreateForm(true)} className="gap-2">
                    <Plus className="w-4 h-4" />
                    New Organizer
                  </Button>
                )}
              </div>
            </CardHeader>

            {showCreateForm && (
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Organization Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleNameChange(e.target.value)}
                      placeholder="e.g., Oslo Music Society"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="slug">Slug (URL-friendly identifier) *</Label>
                    <Input
                      id="slug"
                      value={formData.slug}
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="oslo-music-society"
                      pattern="[a-z0-9-]+"
                      required
                    />
                    <p className="text-xs text-white/50">
                      Used in URLs and when creating events. Only lowercase letters, numbers, and hyphens.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="bio">Bio (Optional)</Label>
                    <Textarea
                      id="bio"
                      value={formData.bio}
                      onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                      placeholder="Tell people about your organization..."
                      rows={3}
                    />
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="website">Website (Optional)</Label>
                      <Input
                        id="website"
                        type="url"
                        value={formData.website}
                        onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                        placeholder="https://example.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="contactEmail">Contact Email (Optional)</Label>
                      <Input
                        id="contactEmail"
                        type="email"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                        placeholder="contact@example.com"
                      />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button type="submit" disabled={creating}>
                      {creating ? 'Creating...' : 'Create Organizer'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateForm(false)}
                      disabled={creating}
                    >
                      Cancel
                    </Button>
                  </div>
                </form>
              </CardContent>
            )}
          </Card>
        )}

        {/* Organizers List */}
        <div>
          <h2 className="text-xl font-semibold mb-4">All Organizers</h2>
          
          {loading ? (
            <Card>
              <CardContent className="py-8 text-center text-white/60">
                Loading organizers...
              </CardContent>
            </Card>
          ) : organizers.length === 0 ? (
            <Card>
              <CardContent className="py-8 text-center text-white/60">
                No organizers found. Be the first to create one!
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {organizers.map((org) => (
                <Card key={org.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <CardTitle>{org.name}</CardTitle>
                          {org.verified && (
                            <span title="Verified organizer">
                              <CheckCircle2 className="w-5 h-5 text-blue-400" />
                            </span>
                          )}
                        </div>
                        <CardDescription className="mt-1">
                          <code className="text-xs bg-white/5 px-2 py-1 rounded">@{org.slug}</code>
                        </CardDescription>
                      </div>
                      <div className="text-right text-sm text-white/60">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {org._count.events} {org._count.events === 1 ? 'event' : 'events'}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  {(org.bio || org.website || org.contactEmail) && (
                    <CardContent className="space-y-3">
                      {org.bio && (
                        <p className="text-sm text-white/70">{org.bio}</p>
                      )}
                      
                      <div className="flex flex-wrap gap-4">
                        {org.website && (
                          <a
                            href={org.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-400 hover:underline flex items-center gap-1"
                          >
                            <ExternalLink className="w-3 h-3" />
                            Website
                          </a>
                        )}
                        {org.contactEmail && (
                          <a
                            href={`mailto:${org.contactEmail}`}
                            className="text-sm text-blue-400 hover:underline flex items-center gap-1"
                          >
                            <Mail className="w-3 h-3" />
                            {org.contactEmail}
                          </a>
                        )}
                      </div>

                      {session?.user && (session.user as any).id === org.owner.id && (
                        <div className="pt-2 border-t border-white/10">
                          <Link href="/organizer/new">
                            <Button variant="outline" size="sm" className="gap-2">
                              <Plus className="w-4 h-4" />
                              Create Event as {org.name}
                            </Button>
                          </Link>
                        </div>
                      )}
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
