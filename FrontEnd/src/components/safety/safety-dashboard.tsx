'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertTriangle,
  Phone,
  Mail,
  MapPin,
  Calendar,
  Users,
  Eye,
  EyeOff,
  Plus,
  Trash2,
  Edit,
  Download,
  Upload,
  Bell,
  Heart,
  Activity,
  Camera,
  FileText,
  Lock,
  Unlock,
  Settings,
  HelpCircle,
  ExternalLink
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';

interface SafetyDashboardProps {
  userId: string;
}

interface VerificationStatus {
  idDocumentUploaded: boolean;
  selfieVerified: boolean;
  phoneVerified: boolean;
  emailVerified: boolean;
  status: 'PENDING' | 'VERIFIED' | 'REJECTED' | 'EXPIRED';
  verificationScore: number;
  verifiedAt?: string;
  expiresAt?: string;
}

interface BackgroundCheckStatus {
  criminalCheck: boolean;
  employmentCheck: boolean;
  educationCheck: boolean;
  status: 'PENDING' | 'CLEAR' | 'FLAGGED' | 'ERROR';
  score: number;
}

interface TrustedContact {
  id: string;
  name: string;
  email: string;
  phone?: string;
  relationship: string;
  canReceiveAlerts: boolean;
  canViewLocation: boolean;
  canViewActivities: boolean;
  isActive: boolean;
  verifiedAt?: string;
}

interface SafetyCheckIn {
  id: string;
  activityId?: string;
  location?: string;
  expectedDuration?: number;
  status: 'ACTIVE' | 'COMPLETED' | 'OVERDUE' | 'EMERGENCY';
  checkInTime: string;
  checkOutTime?: string;
  emergencyTriggered: boolean;
}

export function SafetyDashboard({ userId }: SafetyDashboardProps) {
  const { user } = useAuthStore();
  const [verificationStatus, setVerificationStatus] = useState<VerificationStatus | null>(null);
  const [backgroundCheckStatus, setBackgroundCheckStatus] = useState<BackgroundCheckStatus | null>(null);
  const [trustedContacts, setTrustedContacts] = useState<TrustedContact[]>([]);
  const [safetyCheckIns, setSafetyCheckIns] = useState<SafetyCheckIn[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSafetyData();
  }, [userId]);

  const loadSafetyData = async () => {
    try {
      setIsLoading(true);
      // In a real implementation, these would be API calls
      // For now, we'll use mock data
      setVerificationStatus({
        idDocumentUploaded: true,
        selfieVerified: true,
        phoneVerified: true,
        emailVerified: true,
        status: 'VERIFIED',
        verificationScore: 0.95,
        verifiedAt: '2024-01-15T10:30:00Z',
        expiresAt: '2025-01-15T10:30:00Z',
      });

      setBackgroundCheckStatus({
        criminalCheck: true,
        employmentCheck: true,
        educationCheck: false,
        status: 'CLEAR',
        score: 0.88,
      });

      setTrustedContacts([
        {
          id: '1',
          name: 'Sarah Johnson',
          email: 'sarah.johnson@email.com',
          phone: '+1-555-0123',
          relationship: 'family',
          canReceiveAlerts: true,
          canViewLocation: false,
          canViewActivities: true,
          isActive: true,
          verifiedAt: '2024-01-10T14:20:00Z',
        },
        {
          id: '2',
          name: 'Mike Chen',
          email: 'mike.chen@email.com',
          relationship: 'friend',
          canReceiveAlerts: true,
          canViewLocation: true,
          canViewActivities: false,
          isActive: true,
        },
      ]);

      setSafetyCheckIns([
        {
          id: '1',
          activityId: 'activity-123',
          location: 'Central Park, NYC',
          expectedDuration: 120,
          status: 'COMPLETED',
          checkInTime: '2024-01-20T15:00:00Z',
          checkOutTime: '2024-01-20T17:30:00Z',
          emergencyTriggered: false,
        },
        {
          id: '2',
          location: 'Coffee Shop Downtown',
          expectedDuration: 60,
          status: 'ACTIVE',
          checkInTime: '2024-01-21T10:00:00Z',
          emergencyTriggered: false,
        },
      ]);
    } catch (error) {
      console.error('Error loading safety data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'VERIFIED':
      case 'CLEAR':
      case 'COMPLETED':
        return 'text-green-600';
      case 'PENDING':
      case 'ACTIVE':
        return 'text-yellow-600';
      case 'REJECTED':
      case 'FLAGGED':
      case 'OVERDUE':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'VERIFIED':
      case 'CLEAR':
      case 'COMPLETED':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'PENDING':
      case 'ACTIVE':
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'REJECTED':
      case 'FLAGGED':
      case 'OVERDUE':
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <HelpCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center space-y-4">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground">Loading safety information...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Safety Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              Verification Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Overall Score</span>
              <span className="font-semibold text-green-600">
                {verificationStatus ? Math.round(verificationStatus.verificationScore * 100) : 0}%
              </span>
            </div>
            <Progress 
              value={verificationStatus?.verificationScore ? verificationStatus.verificationScore * 100 : 0} 
              className="h-2"
            />
            <div className="flex items-center gap-2">
              {getStatusIcon(verificationStatus?.status || 'PENDING')}
              <span className={`text-sm font-medium ${getStatusColor(verificationStatus?.status || 'PENDING')}`}>
                {verificationStatus?.status || 'PENDING'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5 text-blue-600" />
              Background Check
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Safety Score</span>
              <span className="font-semibold text-blue-600">
                {backgroundCheckStatus ? Math.round(backgroundCheckStatus.score * 100) : 0}%
              </span>
            </div>
            <Progress 
              value={backgroundCheckStatus?.score ? backgroundCheckStatus.score * 100 : 0} 
              className="h-2"
            />
            <div className="flex items-center gap-2">
              {getStatusIcon(backgroundCheckStatus?.status || 'PENDING')}
              <span className={`text-sm font-medium ${getStatusColor(backgroundCheckStatus?.status || 'PENDING')}`}>
                {backgroundCheckStatus?.status || 'PENDING'}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5 text-purple-600" />
              Trusted Contacts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Active Contacts</span>
              <span className="font-semibold text-purple-600">
                {trustedContacts.filter(c => c.isActive).length}
              </span>
            </div>
            <div className="text-sm text-muted-foreground">
              {trustedContacts.filter(c => c.canReceiveAlerts).length} can receive alerts
            </div>
            <Button size="sm" variant="outline" className="w-full">
              <Plus className="h-4 w-4 mr-2" />
              Add Contact
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Safety Information */}
      <Tabs defaultValue="verification" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="verification">Verification</TabsTrigger>
          <TabsTrigger value="background">Background</TabsTrigger>
          <TabsTrigger value="contacts">Contacts</TabsTrigger>
          <TabsTrigger value="checkins">Check-ins</TabsTrigger>
        </TabsList>

        <TabsContent value="verification" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Identity Verification</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {verificationStatus && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">ID Document</span>
                        {verificationStatus.idDocumentUploaded ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Selfie Verification</span>
                        {verificationStatus.selfieVerified ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Phone Verified</span>
                        {verificationStatus.phoneVerified ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Email Verified</span>
                        {verificationStatus.emailVerified ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                      </div>
                    </div>
                  </div>

                  {verificationStatus.status === 'VERIFIED' && (
                    <Alert>
                      <CheckCircle className="h-4 w-4" />
                      <AlertDescription>
                        Your identity has been verified! This helps build trust with other users.
                        Verification expires on {new Date(verificationStatus.expiresAt!).toLocaleDateString()}.
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-2">
                    <Button size="sm">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Documents
                    </Button>
                    <Button size="sm" variant="outline">
                      <Camera className="h-4 w-4 mr-2" />
                      Take Selfie
                    </Button>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="background" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Background Check</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {backgroundCheckStatus && (
                <>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Criminal Background</span>
                      <div className="flex items-center gap-2">
                        {backgroundCheckStatus.criminalCheck ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-sm">
                          {backgroundCheckStatus.criminalCheck ? 'Checked' : 'Not Checked'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Employment History</span>
                      <div className="flex items-center gap-2">
                        {backgroundCheckStatus.employmentCheck ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-sm">
                          {backgroundCheckStatus.employmentCheck ? 'Verified' : 'Not Verified'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Education</span>
                      <div className="flex items-center gap-2">
                        {backgroundCheckStatus.educationCheck ? (
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        ) : (
                          <XCircle className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-sm">
                          {backgroundCheckStatus.educationCheck ? 'Verified' : 'Not Verified'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button size="sm" variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Request Background Check
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="contacts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Trusted Contacts</CardTitle>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Contact
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {trustedContacts.map((contact) => (
                <motion.div
                  key={contact.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{contact.name}</h4>
                      <p className="text-sm text-muted-foreground">{contact.email}</p>
                      {contact.phone && (
                        <p className="text-sm text-muted-foreground">{contact.phone}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{contact.relationship}</Badge>
                      {contact.isActive ? (
                        <Badge variant="default" className="bg-green-500">Active</Badge>
                      ) : (
                        <Badge variant="secondary">Inactive</Badge>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      {contact.canReceiveAlerts ? (
                        <Bell className="h-4 w-4 text-green-600" />
                      ) : (
                        <Bell className="h-4 w-4 text-gray-400" />
                      )}
                      <span>Alerts</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {contact.canViewLocation ? (
                        <MapPin className="h-4 w-4 text-green-600" />
                      ) : (
                        <MapPin className="h-4 w-4 text-gray-400" />
                      )}
                      <span>Location</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {contact.canViewActivities ? (
                        <Activity className="h-4 w-4 text-green-600" />
                      ) : (
                        <Activity className="h-4 w-4 text-gray-400" />
                      )}
                      <span>Activities</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button size="sm" variant="outline">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button size="sm" variant="outline">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="checkins" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Safety Check-ins</CardTitle>
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  New Check-in
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {safetyCheckIns.map((checkIn) => (
                <motion.div
                  key={checkIn.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border rounded-lg p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">
                        {checkIn.location || 'Unknown Location'}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        Started: {new Date(checkIn.checkInTime).toLocaleString()}
                      </p>
                      {checkIn.checkOutTime && (
                        <p className="text-sm text-muted-foreground">
                          Ended: {new Date(checkIn.checkOutTime).toLocaleString()}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(checkIn.status)}
                      <Badge variant="outline">{checkIn.status}</Badge>
                    </div>
                  </div>

                  {checkIn.expectedDuration && (
                    <div className="text-sm text-muted-foreground">
                      Expected duration: {checkIn.expectedDuration} minutes
                    </div>
                  )}

                  {checkIn.emergencyTriggered && (
                    <Alert className="border-red-200 bg-red-50">
                      <AlertTriangle className="h-4 w-4 text-red-600" />
                      <AlertDescription className="text-red-800">
                        Emergency alert was triggered during this check-in.
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-2">
                    {checkIn.status === 'ACTIVE' && (
                      <Button size="sm" variant="outline">
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Check Out
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </motion.div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Emergency Actions */}
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <CardTitle className="text-red-800 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5" />
            Emergency Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-red-700 text-sm">
            If you&apos;re in an emergency situation, use these quick actions to get help.
          </p>
          <div className="flex gap-2">
            <Button variant="destructive" size="sm">
              <Phone className="h-4 w-4 mr-2" />
              Emergency Alert
            </Button>
            <Button variant="outline" size="sm" className="border-red-300 text-red-700">
              <Heart className="h-4 w-4 mr-2" />
              Contact Trusted Contacts
            </Button>
            <Button variant="outline" size="sm" className="border-red-300 text-red-700">
              <MapPin className="h-4 w-4 mr-2" />
              Share Location
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
