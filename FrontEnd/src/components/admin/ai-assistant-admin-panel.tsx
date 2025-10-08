import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  MessageSquare, 
  TrendingUp, 
  Users, 
  Clock, 
  CheckCircle,
  BarChart3,
  Settings,
  Plus,
  Edit,
  Trash2,
  Play,
  Pause,
} from 'lucide-react';

interface AIAnalytics {
  totalConversations: number;
  activeUsers: number;
  averageResponseTime: number;
  satisfactionScore: number;
  escalationRate: number;
  topQuestions: Array<{ question: string; count: number }>;
  responseAccuracy: number;
}

interface KnowledgeBaseItem {
  id: string;
  title: string;
  content: string;
  category: string;
  lastUpdated: Date;
  views: number;
  isActive: boolean;
}

interface ConversationLog {
  id: string;
  userId: string;
  userEmail: string;
  messageCount: number;
  lastMessage: Date;
  satisfaction?: number;
  escalated: boolean;
}

export function AIAssistantAdminPanel() {
  const [analytics, setAnalytics] = useState<AIAnalytics>({
    totalConversations: 0,
    activeUsers: 0,
    averageResponseTime: 0,
    satisfactionScore: 0,
    escalationRate: 0,
    topQuestions: [],
    responseAccuracy: 0,
  });

  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBaseItem[]>([]);
  const [conversations, setConversations] = useState<ConversationLog[]>([]);
  const [isEditing, setIsEditing] = useState<string | null>(null);
  const [newItem, setNewItem] = useState({ title: '', content: '', category: '' });

  useEffect(() => {
    // Load analytics data
    loadAnalytics();
    loadKnowledgeBase();
    loadConversations();
  }, []);

  const loadAnalytics = async () => {
    // Mock data - replace with actual API calls
    setAnalytics({
      totalConversations: 12543,
      activeUsers: 8921,
      averageResponseTime: 2.3,
      satisfactionScore: 4.7,
      escalationRate: 8.2,
      topQuestions: [
        { question: "How does Contrast's matching work?", count: 1234 },
        { question: "What activities can I do?", count: 987 },
        { question: "How do I stay safe?", count: 756 },
        { question: "What are premium features?", count: 543 },
        { question: "How do I report someone?", count: 432 },
      ],
      responseAccuracy: 92.5,
    });
  };

  const loadKnowledgeBase = async () => {
    // Mock data - replace with actual API calls
    setKnowledgeBase([
      {
        id: '1',
        title: 'About Contrast',
        content: 'Contrast is an innovative social platform...',
        category: 'platform_info',
        lastUpdated: new Date('2024-01-15'),
        views: 1234,
        isActive: true,
      },
      {
        id: '2',
        title: 'How Matching Works',
        content: 'Our matching algorithm balances...',
        category: 'features',
        lastUpdated: new Date('2024-01-14'),
        views: 987,
        isActive: true,
      },
      {
        id: '3',
        title: 'Safety Tips',
        content: 'Your safety is our top priority...',
        category: 'user_guides',
        lastUpdated: new Date('2024-01-13'),
        views: 756,
        isActive: true,
      },
    ]);
  };

  const loadConversations = async () => {
    // Mock data - replace with actual API calls
    setConversations([
      {
        id: '1',
        userId: 'user_123',
        userEmail: 'john@example.com',
        messageCount: 5,
        lastMessage: new Date('2024-01-15T10:30:00Z'),
        satisfaction: 5,
        escalated: false,
      },
      {
        id: '2',
        userId: 'user_456',
        userEmail: 'jane@example.com',
        messageCount: 12,
        lastMessage: new Date('2024-01-15T09:15:00Z'),
        satisfaction: 4,
        escalated: true,
      },
    ]);
  };

  const addKnowledgeBaseItem = async () => {
    if (!newItem.title || !newItem.content || !newItem.category) return;

    const item: KnowledgeBaseItem = {
      id: Date.now().toString(),
      title: newItem.title,
      content: newItem.content,
      category: newItem.category,
      lastUpdated: new Date(),
      views: 0,
      isActive: true,
    };

    setKnowledgeBase(prev => [...prev, item]);
    setNewItem({ title: '', content: '', category: '' });
  };


  const deleteKnowledgeBaseItem = async (id: string) => {
    setKnowledgeBase(prev => prev.filter(item => item.id !== id));
  };

  const toggleKnowledgeBaseItem = async (id: string) => {
    setKnowledgeBase(prev => prev.map(item => 
      item.id === id ? { ...item, isActive: !item.isActive } : item
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Assistant Management</h1>
          <p className="text-muted-foreground">
            Monitor and manage Iris, your AI assistant
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <CheckCircle className="h-3 w-3 text-green-500" />
            System Healthy
          </Badge>
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conversations</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.totalConversations.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.activeUsers.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.averageResponseTime}s</div>
            <p className="text-xs text-muted-foreground">-0.3s from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.satisfactionScore}/5</div>
            <p className="text-xs text-muted-foreground">+0.2 from last month</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="analytics" className="space-y-4">
        <TabsList>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
          <TabsTrigger value="conversations">Conversations</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {/* Top Questions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Top Questions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {analytics.topQuestions.map((item, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-sm font-medium">{item.question}</p>
                        <p className="text-xs text-muted-foreground">{item.count} times asked</p>
                      </div>
                      <Badge variant="outline">{index + 1}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Performance Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Response Accuracy</span>
                    <Badge variant="outline" className="text-green-600">
                      {analytics.responseAccuracy}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Escalation Rate</span>
                    <Badge variant="outline" className="text-yellow-600">
                      {analytics.escalationRate}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">System Uptime</span>
                    <Badge variant="outline" className="text-green-600">
                      99.8%
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="knowledge" className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Knowledge Base Management</h3>
            <Button onClick={() => setIsEditing('new')}>
              <Plus className="h-4 w-4 mr-2" />
              Add Item
            </Button>
          </div>

          {/* Add/Edit Form */}
          {isEditing && (
            <Card>
              <CardHeader>
                <CardTitle>
                  {isEditing === 'new' ? 'Add New Knowledge Base Item' : 'Edit Knowledge Base Item'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  placeholder="Title"
                  value={newItem.title}
                  onChange={(e) => setNewItem(prev => ({ ...prev, title: e.target.value }))}
                />
                <Input
                  placeholder="Category"
                  value={newItem.category}
                  onChange={(e) => setNewItem(prev => ({ ...prev, category: e.target.value }))}
                />
                <Textarea
                  placeholder="Content"
                  value={newItem.content}
                  onChange={(e) => setNewItem(prev => ({ ...prev, content: e.target.value }))}
                  rows={6}
                />
                <div className="flex items-center space-x-2">
                  <Button onClick={addKnowledgeBaseItem}>
                    {isEditing === 'new' ? 'Add Item' : 'Update Item'}
                  </Button>
                  <Button variant="outline" onClick={() => setIsEditing(null)}>
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Knowledge Base Items */}
          <div className="space-y-4">
            {knowledgeBase.map((item) => (
              <Card key={item.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <h4 className="font-semibold">{item.title}</h4>
                        <Badge variant="outline">{item.category}</Badge>
                        <Badge variant={item.isActive ? 'default' : 'secondary'}>
                          {item.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        {item.content.substring(0, 200)}...
                      </p>
                      <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                        <span>Views: {item.views}</span>
                        <span>Updated: {item.lastUpdated.toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditing(item.id)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => toggleKnowledgeBaseItem(item.id)}
                      >
                        {item.isActive ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteKnowledgeBaseItem(item.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="conversations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Recent Conversations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {conversations.map((conversation) => (
                  <div key={conversation.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <span className="font-medium">{conversation.userEmail}</span>
                        {conversation.escalated && (
                          <Badge variant="destructive">Escalated</Badge>
                        )}
                      </div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{conversation.messageCount} messages</span>
                        <span>Last: {conversation.lastMessage.toLocaleString()}</span>
                        {conversation.satisfaction && (
                          <span>Satisfaction: {conversation.satisfaction}/5</span>
                        )}
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      View Details
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                AI Assistant Settings
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Assistant Name</label>
                <Input defaultValue="Iris" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Response Temperature</label>
                <Input type="number" defaultValue="0.7" min="0" max="1" step="0.1" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Max Response Length</label>
                <Input type="number" defaultValue="512" min="100" max="1000" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">System Prompt</label>
                <Textarea
                  defaultValue="You are Iris, the friendly AI assistant for Contrast..."
                  rows={6}
                />
              </div>
              <Button>Save Settings</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
