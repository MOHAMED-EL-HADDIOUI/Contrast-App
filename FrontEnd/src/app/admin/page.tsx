import React from 'react';
import { AdminLayout } from '@/components/admin/admin-layout';
import { AdminDashboard } from '@/components/admin/admin-dashboard';

// Mock data - in a real app, this would come from API calls
const mockOverview = {
  totalUsers: 12543,
  activeUsers: 8921,
  totalConnections: 45678,
  totalActivities: 2341,
  totalReports: 156,
  totalSupportTickets: 23,
};

const mockRecent = {
  users: [
    {
      id: '1',
      email: 'john.doe@example.com',
      firstName: 'John',
      lastName: 'Doe',
      createdAt: '2024-01-15T10:30:00Z',
    },
    {
      id: '2',
      email: 'jane.smith@example.com',
      firstName: 'Jane',
      lastName: 'Smith',
      createdAt: '2024-01-15T09:15:00Z',
    },
    {
      id: '3',
      email: 'mike.johnson@example.com',
      firstName: 'Mike',
      lastName: 'Johnson',
      createdAt: '2024-01-15T08:45:00Z',
    },
    {
      id: '4',
      email: 'sarah.wilson@example.com',
      firstName: 'Sarah',
      lastName: 'Wilson',
      createdAt: '2024-01-15T07:20:00Z',
    },
    {
      id: '5',
      email: 'david.brown@example.com',
      firstName: 'David',
      lastName: 'Brown',
      createdAt: '2024-01-15T06:10:00Z',
    },
  ],
  activities: [
    {
      id: '1',
      title: 'Coffee & Conversation',
      creator: {
        id: '1',
        email: 'john.doe@example.com',
        firstName: 'John',
        lastName: 'Doe',
      },
      createdAt: '2024-01-15T11:00:00Z',
    },
    {
      id: '2',
      title: 'Hiking Adventure',
      creator: {
        id: '2',
        email: 'jane.smith@example.com',
        firstName: 'Jane',
        lastName: 'Smith',
      },
      createdAt: '2024-01-15T10:30:00Z',
    },
    {
      id: '3',
      title: 'Book Club Meeting',
      creator: {
        id: '3',
        email: 'mike.johnson@example.com',
        firstName: 'Mike',
        lastName: 'Johnson',
      },
      createdAt: '2024-01-15T09:45:00Z',
    },
    {
      id: '4',
      title: 'Cooking Class',
      creator: {
        id: '4',
        email: 'sarah.wilson@example.com',
        firstName: 'Sarah',
        lastName: 'Wilson',
      },
      createdAt: '2024-01-15T08:20:00Z',
    },
    {
      id: '5',
      title: 'Art Workshop',
      creator: {
        id: '5',
        email: 'david.brown@example.com',
        firstName: 'David',
        lastName: 'Brown',
      },
      createdAt: '2024-01-15T07:15:00Z',
    },
  ],
};

export default function AdminPage() {
  return (
    <AdminLayout>
      <AdminDashboard overview={mockOverview} recent={mockRecent} />
    </AdminLayout>
  );
}
