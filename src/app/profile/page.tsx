import Link from 'next/link';
import PageShell from '@/components/layout/PageShell';
import PageHeader from '@/components/layout/PageHeader';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Sparkles, Settings, LogOut, Building2 } from 'lucide-react';

export default function ProfilePage() {
  return (
    <PageShell>
      <PageHeader
        title="Profile"
        description="Manage your account, organizer tools, and settings"
      />
      
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          {/* Organizer Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-blue-400" />
                <CardTitle>Organizer Tools</CardTitle>
              </div>
              <CardDescription>Create and manage amazing events</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              <Link href="/organizer/new">
                <Button>Create Event</Button>
              </Link>
              <Link href="/organizer">
                <Button variant="outline">Dashboard</Button>
              </Link>
              <Link href="/organizers">
                <Button variant="outline" className="gap-2">
                  <Building2 className="w-4 h-4" />
                  Organizers
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Settings Card */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-blue-400" />
                <CardTitle>Settings</CardTitle>
              </div>
              <CardDescription>Customize your experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="location">Location Permission</Label>
                  <p className="text-sm text-white/60">Allow access to your location</p>
                </div>
                <Switch id="location" defaultChecked />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications">Email Notifications</Label>
                  <p className="text-sm text-white/60">Receive event updates</p>
                </div>
                <Switch id="notifications" />
              </div>
              <div className="space-y-2">
                <Label>Language</Label>
                <Select defaultValue="en">
                  <SelectTrigger>
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="no">Norwegian</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Account Sidebar */}
        <aside className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <User className="h-5 w-5 text-blue-400" />
                <CardTitle>Account</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-lg bg-white/5">
                <p className="text-sm text-white/60">Signed in as</p>
                <p className="font-medium">demo@saga.app</p>
              </div>
              <div className="space-y-2">
                <Button variant="outline" className="w-full" asChild>
                  <a href="/api/auth/signin">Sign In</a>
                </Button>
                <Button variant="outline" className="w-full text-red-400 hover:text-red-400" asChild>
                  <a href="/api/auth/signout">Sign Out</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </aside>
      </div>
    </PageShell>
  );
}
