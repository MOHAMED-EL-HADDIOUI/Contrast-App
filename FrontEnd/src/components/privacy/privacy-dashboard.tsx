'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  Users, 
  UserX, 
  Bell, 
  BellOff,
  Download,
  Trash2,
  Settings,
  Info,
  AlertTriangle,
  CheckCircle,
  Clock,
  Globe,
  UserCheck,
  UserMinus,
  MessageSquare,
  MessageSquareOff,
  Activity,
  MapPin,
  Calendar,
  FileText,
  Database,
  Key
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface PrivacyDashboardProps {
  userId: string;
}

interface PrivacySettings {
  profileVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  locationVisibility: 'EXACT' | 'APPROXIMATE' | 'HIDDEN';
  activityVisibility: 'PUBLIC' | 'FRIENDS_ONLY' | 'PRIVATE';
  showAge: boolean;
  showLocation: boolean;
  showPoliticalView: boolean;
  showInterests: boolean;
  allowMessages: boolean;
  allowConnectionRequests: boolean;
  allowActivityInvites: boolean;
  dataPortability: boolean;
  rightToBeForgotten: boolean;
  analyticsOptIn: boolean;
  anonymousMode: boolean;
  anonymousDuration?: number;
}

interface BlockedUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  reason?: string;
  blockedAt: string;
}

interface MutedUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  profileImage?: string;
  muteType: 'MESSAGES' | 'NOTIFICATIONS' | 'ALL';
  mutedAt: string;
  expiresAt?: string;
}

export function PrivacyDashboard({ userId }: PrivacyDashboardProps) {
  const { user } = useAuthStore();
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings | null>(null);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  const [mutedUsers, setMutedUsers] = useState<MutedUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadPrivacyData();
  }, [userId]);

  const loadPrivacyData = async () => {
    try {
      setIsLoading(true);
      // Mock data - in real implementation, these would be API calls
      setPrivacySettings({
        profileVisibility: 'PUBLIC',
        locationVisibility: 'APPROXIMATE',
        activityVisibility: 'PUBLIC',
        showAge: true,
        showLocation: true,
        showPoliticalView: true,
        showInterests: true,
        allowMessages: true,
        allowConnectionRequests: true,
        allowActivityInvites: true,
        dataPortability: true,
        rightToBeForgotten: true,
        analyticsOptIn: true,
        anonymousMode: false,
      });

      setBlockedUsers([
        {
          id: '1',
          username: 'blocked_user_1',
          firstName: 'John',
          lastName: 'Doe',
          reason: 'Inappropriate behavior',
          blockedAt: '2024-01-15T10:30:00Z',
        },
      ]);

      setMutedUsers([
        {
          id: '2',
          username: 'muted_user_1',
          firstName: 'Jane',
          lastName: 'Smith',
          muteType: 'MESSAGES',
          mutedAt: '2024-01-20T14:20:00Z',
        },
      ]);
    } catch (error) {
      console.error('Error loading privacy data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updatePrivacySetting = async (key: keyof PrivacySettings, value: any) => {
    if (!privacySettings) return;

    setIsSaving(true);
    try {
      const updatedSettings = { ...privacySettings, [key]: value };
      setPrivacySettings(updatedSettings);
      
      // In a real implementation, this would be an API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      console.error('Error updating privacy setting:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleBlockUser = async (userId: string, reason?: string) => {
    // Implementation for blocking a user
    console.log('Blocking user:', userId, reason);
  };

  const handleUnblockUser = async (userId: string) => {
    // Implementation for unblocking a user
    console.log('Unblocking user:', userId);
  };

  const handleMuteUser = async (userId: string, muteType: 'MESSAGES' | 'NOTIFICATIONS' | 'ALL') => {
    // Implementation for muting a user
    console.log('Muting user:', userId, muteType);
  };

  const handleUnmuteUser = async (userId: string) => {
    // Implementation for unmuting a user
    console.log('Unmuting user:', userId);
  };

  const handleExportData = async (format: 'JSON' | 'PDF' | 'CSV') => {
    // Implementation for data export
    console.log('Exporting data in format:', format);
  };

  const handleDeleteAccount = async () => {
    // Implementation for account deletion
    console.log('Deleting account');
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading privacy settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Privacy Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              Profile Visibility
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Current Setting</span>
              <Badge variant="outline">
                {privacySettings?.profileVisibility || 'PUBLIC'}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground">
              {privacySettings?.profileVisibility === 'PUBLIC' && 'Your profile is visible to everyone'}
              {privacySettings?.profileVisibility === 'FRIENDS_ONLY' && 'Your profile is visible to connections only'}
              {privacySettings?.profileVisibility === 'PRIVATE' && 'Your profile is private'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <UserX className="h-5 w-5 text-red-600" />
              Blocked Users
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Total Blocked</span>
              <span className="font-semibold text-red-600">
                {blockedUsers.length}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              Users you&apos;ve blocked from contacting you
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <BellOff className="h-5 w-5 text-yellow-600" />
              Muted Users
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Total Muted</span>
              <span className="font-semibold text-yellow-600">
                {mutedUsers.length}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              Users whose notifications you&apos;ve muted
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Privacy Settings */}
      <Tabs defaultValue="visibility" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="visibility">Visibility</TabsTrigger>
          <TabsTrigger value="communication">Communication</TabsTrigger>
          <TabsTrigger value="data">Data & Privacy</TabsTrigger>
          <TabsTrigger value="blocked">Blocked & Muted</TabsTrigger>
        </TabsList>

        <TabsContent value="visibility" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Profile Visibility Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Profile Visibility</h4>
                    <p className="text-sm text-muted-foreground">
                      Control who can see your profile information
                    </p>
                  </div>
                  <select
                    value={privacySettings?.profileVisibility || 'PUBLIC'}
                    onChange={(e) => updatePrivacySetting('profileVisibility', e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="FRIENDS_ONLY">Friends Only</option>
                    <option value="PRIVATE">Private</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Location Visibility</h4>
                    <p className="text-sm text-muted-foreground">
                      How precise your location appears to others
                    </p>
                  </div>
                  <select
                    value={privacySettings?.locationVisibility || 'APPROXIMATE'}
                    onChange={(e) => updatePrivacySetting('locationVisibility', e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="EXACT">Exact Location</option>
                    <option value="APPROXIMATE">Approximate Area</option>
                    <option value="HIDDEN">Hidden</option>
                  </select>
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium">Activity Visibility</h4>
                    <p className="text-sm text-muted-foreground">
                      Who can see your activity participation
                    </p>
                  </div>
                  <select
                    value={privacySettings?.activityVisibility || 'PUBLIC'}
                    onChange={(e) => updatePrivacySetting('activityVisibility', e.target.value)}
                    className="px-3 py-2 border rounded-md"
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="FRIENDS_ONLY">Friends Only</option>
                    <option value="PRIVATE">Private</option>
                  </select>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Information Display</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>Show Age</span>
                    </div>
                    <Switch
                      checked={privacySettings?.showAge || false}
                      onCheckedChange={(checked) => updatePrivacySetting('showAge', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      <span>Show Location</span>
                    </div>
                    <Switch
                      checked={privacySettings?.showLocation || false}
                      onCheckedChange={(checked) => updatePrivacySetting('showLocation', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>Show Political View</span>
                    </div>
                    <Switch
                      checked={privacySettings?.showPoliticalView || false}
                      onCheckedChange={(checked) => updatePrivacySetting('showPoliticalView', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      <span>Show Interests</span>
                    </div>
                    <Switch
                      checked={privacySettings?.showInterests || false}
                      onCheckedChange={(checked) => updatePrivacySetting('showInterests', checked)}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="communication" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Communication Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Who can contact you</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      <span>Allow Messages</span>
                    </div>
                    <Switch
                      checked={privacySettings?.allowMessages || false}
                      onCheckedChange={(checked) => updatePrivacySetting('allowMessages', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserCheck className="h-4 w-4" />
                      <span>Allow Connection Requests</span>
                    </div>
                    <Switch
                      checked={privacySettings?.allowConnectionRequests || false}
                      onCheckedChange={(checked) => updatePrivacySetting('allowConnectionRequests', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Activity className="h-4 w-4" />
                      <span>Allow Activity Invites</span>
                    </div>
                    <Switch
                      checked={privacySettings?.allowActivityInvites || false}
                      onCheckedChange={(checked) => updatePrivacySetting('allowActivityInvites', checked)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Anonymous Mode</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <EyeOff className="h-4 w-4" />
                      <span>Enable Anonymous Mode</span>
                    </div>
                    <Switch
                      checked={privacySettings?.anonymousMode || false}
                      onCheckedChange={(checked) => updatePrivacySetting('anonymousMode', checked)}
                    />
                  </div>
                  {privacySettings?.anonymousMode && (
                    <div className="ml-6 space-y-2">
                      <p className="text-sm text-muted-foreground">
                        In anonymous mode, your profile information is hidden from other users.
                      </p>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        <span className="text-sm">Duration (minutes):</span>
                        <input
                          type="number"
                          value={privacySettings?.anonymousDuration || 60}
                          onChange={(e) => updatePrivacySetting('anonymousDuration', parseInt(e.target.value))}
                          className="w-20 px-2 py-1 border rounded text-sm"
                          min="1"
                          max="1440"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-5 w-5" />
                Data & Privacy Rights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Data Control</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Download className="h-4 w-4" />
                      <span>Data Portability</span>
                    </div>
                    <Switch
                      checked={privacySettings?.dataPortability || false}
                      onCheckedChange={(checked) => updatePrivacySetting('dataPortability', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Trash2 className="h-4 w-4" />
                      <span>Right to be Forgotten</span>
                    </div>
                    <Switch
                      checked={privacySettings?.rightToBeForgotten || false}
                      onCheckedChange={(checked) => updatePrivacySetting('rightToBeForgotten', checked)}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Settings className="h-4 w-4" />
                      <span>Analytics Opt-in</span>
                    </div>
                    <Switch
                      checked={privacySettings?.analyticsOptIn || false}
                      onCheckedChange={(checked) => updatePrivacySetting('analyticsOptIn', checked)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Data Export</h4>
                <p className="text-sm text-muted-foreground">
                  Download a copy of your data in your preferred format.
                </p>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => handleExportData('JSON')}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export JSON
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleExportData('PDF')}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export PDF
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleExportData('CSV')}>
                    <FileText className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </div>

              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  <strong>Account Deletion:</strong> This action is irreversible. All your data will be permanently deleted.
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="ml-2"
                    onClick={handleDeleteAccount}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Account
                  </Button>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="blocked" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Blocked Users */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <UserX className="h-5 w-5 text-red-600" />
                    Blocked Users
                  </CardTitle>
                  <Badge variant="outline">{blockedUsers.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {blockedUsers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <UserX className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No blocked users</p>
                  </div>
                ) : (
                  blockedUsers.map((user) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            @{user.username}
                          </p>
                          {user.reason && (
                            <p className="text-xs text-red-600">
                              Reason: {user.reason}
                            </p>
                          )}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnblockUser(user.id)}
                      >
                        <Unlock className="h-4 w-4 mr-2" />
                        Unblock
                      </Button>
                    </motion.div>
                  ))
                )}
              </CardContent>
            </Card>

            {/* Muted Users */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <BellOff className="h-5 w-5 text-yellow-600" />
                    Muted Users
                  </CardTitle>
                  <Badge variant="outline">{mutedUsers.length}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {mutedUsers.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <BellOff className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>No muted users</p>
                  </div>
                ) : (
                  mutedUsers.map((user) => (
                    <motion.div
                      key={user.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                          {user.firstName[0]}{user.lastName[0]}
                        </div>
                        <div>
                          <p className="font-medium text-sm">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            @{user.username}
                          </p>
                          <Badge variant="outline" className="text-xs">
                            {user.muteType}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleUnmuteUser(user.id)}
                      >
                        <Bell className="h-4 w-4 mr-2" />
                        Unmute
                      </Button>
                    </motion.div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Privacy Tips */}
      <Card className="border-blue-200 bg-blue-50">
        <CardHeader>
          <CardTitle className="text-blue-800 flex items-center gap-2">
            <Info className="h-5 w-5" />
            Privacy Tips
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-blue-700 text-sm space-y-2">
            <p>• <strong>Profile Visibility:</strong> Start with public settings and adjust based on your comfort level.</p>
            <p>• <strong>Location Privacy:</strong> Use approximate location to maintain privacy while enabling matching.</p>
            <p>• <strong>Communication:</strong> You can always block or mute users who make you uncomfortable.</p>
            <p>• <strong>Data Control:</strong> Regularly review and export your data to stay informed about what we collect.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
