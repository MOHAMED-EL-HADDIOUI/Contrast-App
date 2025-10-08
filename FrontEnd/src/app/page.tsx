import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  ArrowRight, 
  Users, 
  Heart, 
  Shield, 
  Star, 
  Globe,
  TrendingUp,
  CheckCircle,
  Play,
  Quote,
} from 'lucide-react';
import { ChatWidgetWrapper } from '@/components/ai-assistant/chat-widget-wrapper';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl font-bold mb-6">Contrast Application</h1>
        <p className="text-lg mb-8">
          Connecting users with opposite demographics but similar interests
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <Link 
            href="/api-test" 
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
          >
            <h2 className="text-2xl font-semibold mb-2">API Connection Test</h2>
            <p className="text-gray-600">
              Test the connection between frontend and backend APIs
            </p>
          </Link>
          
          <Link 
            href="/websocket-test" 
            className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
          >
            <h2 className="text-2xl font-semibold mb-2">WebSocket Test</h2>
            <p className="text-gray-600">
              Test real-time WebSocket connections
            </p>
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Getting Started</h2>
          <ul className="text-left space-y-2">
            <li>• Backend API runs on: <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:3000</code></li>
            <li>• Frontend runs on: <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:3001</code></li>
            <li>• API Documentation: <code className="bg-gray-200 px-2 py-1 rounded">http://localhost:3000/api/v1/docs</code></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
