'use client';

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Calendar, CheckCircle2, XCircle, Info } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Preferences {
  interests: string[];
  maxBudget: number | null;
  radiusKm: number | null;
  kidFriendly: boolean;
  forceIndoorOnly: boolean;
}

interface CalendarAccount {
  id: string;
  provider: string;
  email: string;
  canReadCalendar: boolean;
  canWriteCalendar: boolean;
}

export default function SettingsPage() {
  const { data: session } = useSession();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preferences, setPreferences] = useState<Preferences>({
    interests: [],
    maxBudget: null,
    radiusKm: 10,
    kidFriendly: false,
    forceIndoorOnly: false,
  });
  const [calendarAccounts, setCalendarAccounts] = useState<CalendarAccount[]>([]);
  const [interestInput, setInterestInput] = useState('');
  const [connectionStatus, setConnectionStatus] = useState<'success' | 'error' | null>(null);
  const [connectionError, setConnectionError] = useState<string | null>(null);

  useEffect(() => {
    if (session?.user) {
      loadPreferences();
      loadCalendarAccounts();
    }
  }, [session]);

  // Handle OAuth redirect with query params
  useEffect(() => {
    const calendarConnected = searchParams.get('calendar_connected');
    const calendarError = searchParams.get('calendar_error');
    const errorDetails = searchParams.get('details');

    if (calendarConnected === 'success') {
      setConnectionStatus('success');
      // Reload calendar accounts to show the newly connected account
      loadCalendarAccounts();
      // Clear status after 5 seconds
      setTimeout(() => setConnectionStatus(null), 5000);
    } else if (calendarError) {
      setConnectionStatus('error');
      setConnectionError(errorDetails || calendarError);
      // Clear status after 10 seconds
      setTimeout(() => {
        setConnectionStatus(null);
        setConnectionError(null);
      }, 10000);
    }
  }, [searchParams]);

  const loadPreferences = async () => {
    try {
      const res = await fetch('/api/preferences');
      const data = await res.json();
      if (data.preferences) {
        setPreferences({
          interests: data.preferences.interests || [],
          maxBudget: data.preferences.maxBudget,
          radiusKm: data.preferences.radiusKm || 10,
          kidFriendly: data.preferences.kidFriendly || false,
          forceIndoorOnly: data.preferences.forceIndoorOnly || false,
        });
      }
    } catch (error) {
      console.error('Failed to load preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCalendarAccounts = async () => {
    try {
      const res = await fetch('/api/calendar/accounts');
      const data = await res.json();
      if (data.accounts) {
        setCalendarAccounts(data.accounts);
      }
    } catch (error) {
      console.error('Failed to load calendar accounts:', error);
    }
  };

  const savePreferences = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/preferences', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(preferences),
      });

      if (!res.ok) throw new Error('Failed to save preferences');
      
      // Show success feedback
      alert('Preferences saved successfully!');
    } catch (error) {
      console.error('Failed to save preferences:', error);
      alert('Failed to save preferences. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const updateConsent = async (accountId: string, field: 'canReadCalendar' | 'canWriteCalendar', value: boolean) => {
    try {
      const res = await fetch('/api/calendar/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, [field]: value }),
      });

      if (!res.ok) throw new Error('Failed to update consent');
      
      // Update local state
      setCalendarAccounts(accounts =>
        accounts.map(acc =>
          acc.id === accountId ? { ...acc, [field]: value } : acc
        )
      );
    } catch (error) {
      console.error('Failed to update consent:', error);
      alert('Failed to update consent. Please try again.');
    }
  };

  const addInterest = () => {
    if (interestInput.trim() && !preferences.interests.includes(interestInput.trim())) {
      setPreferences(prev => ({
        ...prev,
        interests: [...prev.interests, interestInput.trim()],
      }));
      setInterestInput('');
    }
  };

  const removeInterest = (interest: string) => {
    setPreferences(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest),
    }));
  };

  const connectGoogleCalendar = () => {
    window.location.href = '/api/calendar/auth';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="container max-w-4xl mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        {/* Connection Status Alerts */}
        {connectionStatus === 'success' && (
          <Alert className="mb-6 border-green-500 bg-green-50">
            <CheckCircle2 className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">
              Calendar connected successfully!
            </AlertDescription>
          </Alert>
        )}
        {connectionStatus === 'error' && (
          <Alert className="mb-6 border-red-500 bg-red-50">
            <XCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">
              Failed to connect calendar: {connectionError || 'Unknown error'}
            </AlertDescription>
          </Alert>
        )}

        {/* Preferences Section */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Event Preferences</CardTitle>
            <CardDescription>
              Customize your event recommendations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Interests */}
            <div className="space-y-2">
              <Label htmlFor="interests" className="flex items-center gap-2">
                Interests
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">Add topics you're interested in (e.g., jazz, food, tech, art)</p>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <div className="flex gap-2">
                <Input
                  id="interests"
                  list="interest-suggestions"
                  value={interestInput}
                  onChange={(e) => setInterestInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addInterest()}
                  placeholder="Type to search (e.g., jazz, food, tech)..."
                />
                <datalist id="interest-suggestions">
                  <option value="Pop" />
                  <option value="Rock" />
                  <option value="Jazz" />
                  <option value="Classical" />
                  <option value="EDM" />
                  <option value="Hip-hop" />
                  <option value="Food & Drink" />
                  <option value="Coffee" />
                  <option value="Wine tasting" />
                  <option value="Craft beer" />
                  <option value="Fine dining" />
                  <option value="Theatre" />
                  <option value="Comedy" />
                  <option value="Dance" />
                  <option value="Film" />
                  <option value="Art galleries" />
                  <option value="Museums" />
                  <option value="Photography" />
                  <option value="Tech & Startups" />
                  <option value="Hackathons" />
                  <option value="AI/ML" />
                  <option value="Coding" />
                  <option value="Networking" />
                  <option value="Business" />
                  <option value="Sports" />
                  <option value="Football" />
                  <option value="Running" />
                  <option value="Cycling" />
                  <option value="Yoga" />
                  <option value="Hiking" />
                  <option value="Outdoors" />
                  <option value="Nature" />
                  <option value="Skiing" />
                  <option value="Gaming" />
                  <option value="Board games" />
                  <option value="Wellness" />
                  <option value="Meditation" />
                  <option value="Family & Kids" />
                  <option value="Volunteering" />
                  <option value="Language exchange" />
                  <option value="History" />
                  <option value="Markets" />
                  <option value="Fashion" />
                  <option value="Pets" />
                </datalist>
                <Button onClick={addInterest} variant="secondary">Add</Button>
              </div>
              <div className="flex flex-wrap gap-2 mt-2">
                {preferences.interests.map(interest => (
                  <Badge key={interest} variant="secondary" className="cursor-pointer" onClick={() => removeInterest(interest)}>
                    {interest} ×
                  </Badge>
                ))}
              </div>
            </div>

            {/* Max Budget */}
            <div className="space-y-2">
              <Label htmlFor="maxBudget" className="flex items-center gap-2">
                Maximum Budget (NOK)
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">Events above this price will be filtered out</p>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Input
                id="maxBudget"
                type="number"
                min="0"
                value={preferences.maxBudget || ''}
                onChange={(e) => setPreferences(prev => ({ ...prev, maxBudget: e.target.value ? Number(e.target.value) : null }))}
                placeholder="No limit"
              />
            </div>

            {/* Radius */}
            <div className="space-y-2">
              <Label htmlFor="radiusKm" className="flex items-center gap-2">
                Search Radius (km)
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">How far you're willing to travel for events</p>
                  </TooltipContent>
                </Tooltip>
              </Label>
              <Input
                id="radiusKm"
                type="number"
                min="1"
                value={preferences.radiusKm || ''}
                onChange={(e) => setPreferences(prev => ({ ...prev, radiusKm: Number(e.target.value) }))}
              />
            </div>

            {/* Kid Friendly */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label htmlFor="kidFriendly">Kid-Friendly Events Only</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">Only show events suitable for children</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Switch
                id="kidFriendly"
                checked={preferences.kidFriendly}
                onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, kidFriendly: checked }))}
              />
            </div>

            {/* Force Indoor Only */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Label htmlFor="forceIndoorOnly">Indoor Events Only</Label>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="w-4 h-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p className="max-w-xs">Never show outdoor events, regardless of weather</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Switch
                id="forceIndoorOnly"
                checked={preferences.forceIndoorOnly}
                onCheckedChange={(checked) => setPreferences(prev => ({ ...prev, forceIndoorOnly: checked }))}
              />
            </div>

            <Button onClick={savePreferences} disabled={saving} className="w-full">
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Preferences'
              )}
            </Button>
          </CardContent>
        </Card>

        {/* Calendar Connections */}
        <Card>
          <CardHeader>
            <CardTitle>Calendar Connections</CardTitle>
            <CardDescription>
              Manage calendar access for personalized event planning
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {calendarAccounts.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground mb-4">No calendar connected</p>
                <Button onClick={connectGoogleCalendar}>
                  <Calendar className="w-4 h-4 mr-2" />
                  Connect Google Calendar
                </Button>
              </div>
            ) : (
              <>
                {calendarAccounts.map(account => (
                  <div key={account.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{account.email}</p>
                        <p className="text-sm text-muted-foreground capitalize">{account.provider}</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`read-${account.id}`} className="text-sm">
                            Allow reading calendar
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="w-4 h-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Saga can check your availability to suggest events that fit your schedule</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Switch
                          id={`read-${account.id}`}
                          checked={account.canReadCalendar}
                          onCheckedChange={(checked) => updateConsent(account.id, 'canReadCalendar', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Label htmlFor={`write-${account.id}`} className="text-sm">
                            Allow creating holds
                          </Label>
                          <Tooltip>
                            <TooltipTrigger>
                              <Info className="w-4 h-4 text-muted-foreground" />
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="max-w-xs">Saga can create tentative calendar events to hold time for suggested events</p>
                            </TooltipContent>
                          </Tooltip>
                        </div>
                        <Switch
                          id={`write-${account.id}`}
                          checked={account.canWriteCalendar}
                          onCheckedChange={(checked) => updateConsent(account.id, 'canWriteCalendar', checked)}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                <Button onClick={connectGoogleCalendar} variant="outline" className="w-full">
                  <Calendar className="w-4 h-4 mr-2" />
                  Connect Another Calendar
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </TooltipProvider>
  );
}
