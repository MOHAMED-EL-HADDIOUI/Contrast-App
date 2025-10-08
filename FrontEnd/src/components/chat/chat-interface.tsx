'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Search, 
  Send, 
  Phone, 
  Video, 
  MoreHorizontal,
  Smile,
  Paperclip,
  Mic,
  MicOff,
  Clock,
  Check,
  CheckCheck
} from 'lucide-react';
import { useUIStore } from '@/store/ui-store';
import { Message, User, Conversation } from '@/types';
import { MessageBubble } from './message-bubble';
import { ConversationList } from './conversation-list';
import { TypingIndicator } from './typing-indicator';

// Mock data for demonstration
const mockConversations: Conversation[] = [
  {
    partner: {
      id: '1',
      email: 'alex@example.com',
      username: 'alex_tech',
      firstName: 'Alex',
      lastName: 'Chen',
      dateOfBirth: '1992-05-15',
      location: 'San Francisco, CA',
      politicalView: 'LIBERAL' as any,
      interests: ['Technology', 'Music', 'Photography'],
      profileImage: '/avatars/alex.jpg',
      isVerified: true,
      isActive: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    lastMessage: {
      id: '1',
      sender: {
        id: '1',
        email: 'alex@example.com',
        username: 'alex_tech',
        firstName: 'Alex',
        lastName: 'Chen',
        dateOfBirth: '1992-05-15',
        location: 'San Francisco, CA',
        politicalView: 'LIBERAL' as any,
        interests: ['Technology', 'Music', 'Photography'],
        isVerified: true,
        isActive: true,
        lastActive: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      receiver: {
        id: 'current-user',
        email: 'user@example.com',
        username: 'current_user',
        firstName: 'Current',
        lastName: 'User',
        dateOfBirth: '1990-01-01',
        location: 'San Francisco, CA',
        politicalView: 'CONSERVATIVE' as any,
        interests: ['Technology', 'Sports'],
        isVerified: true,
        isActive: true,
        lastActive: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      content: 'Hey! I saw we both love technology. Want to grab coffee sometime?',
      isRead: false,
      createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    },
    unreadCount: 2,
  },
  {
    partner: {
      id: '2',
      email: 'sam@example.com',
      username: 'sam_conservative',
      firstName: 'Sam',
      lastName: 'Johnson',
      dateOfBirth: '1988-03-22',
      location: 'Austin, TX',
      politicalView: 'CONSERVATIVE' as any,
      interests: ['Technology', 'Sports', 'Cooking'],
      profileImage: '/avatars/sam.jpg',
      isVerified: true,
      isActive: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    lastMessage: {
      id: '2',
      sender: {
        id: 'current-user',
        email: 'user@example.com',
        username: 'current_user',
        firstName: 'Current',
        lastName: 'User',
        dateOfBirth: '1990-01-01',
        location: 'San Francisco, CA',
        politicalView: 'CONSERVATIVE' as any,
        interests: ['Technology', 'Sports'],
        isVerified: true,
        isActive: true,
        lastActive: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      receiver: {
        id: '2',
        email: 'sam@example.com',
        username: 'sam_conservative',
        firstName: 'Sam',
        lastName: 'Johnson',
        dateOfBirth: '1988-03-22',
        location: 'Austin, TX',
        politicalView: 'CONSERVATIVE' as any,
        interests: ['Technology', 'Sports', 'Cooking'],
        isVerified: true,
        isActive: true,
        lastActive: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      content: 'Thanks for the great conversation yesterday!',
      isRead: true,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    },
    unreadCount: 0,
  },
];

const mockMessages: Message[] = [
  {
    id: '1',
    sender: mockConversations[0].partner,
    receiver: {
      id: 'current-user',
      email: 'user@example.com',
      username: 'current_user',
      firstName: 'Current',
      lastName: 'User',
      dateOfBirth: '1990-01-01',
      location: 'San Francisco, CA',
      politicalView: 'CONSERVATIVE' as any,
      interests: ['Technology', 'Sports'],
      isVerified: true,
      isActive: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    content: 'Hey! I saw we both love technology. Want to grab coffee sometime?',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
  },
  {
    id: '2',
    sender: {
      id: 'current-user',
      email: 'user@example.com',
      username: 'current_user',
      firstName: 'Current',
      lastName: 'User',
      dateOfBirth: '1990-01-01',
      location: 'San Francisco, CA',
      politicalView: 'CONSERVATIVE' as any,
      interests: ['Technology', 'Sports'],
      isVerified: true,
      isActive: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    receiver: mockConversations[0].partner,
    content: 'That sounds great! I\'d love to chat about the latest in AI and machine learning.',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
  },
  {
    id: '3',
    sender: mockConversations[0].partner,
    receiver: {
      id: 'current-user',
      email: 'user@example.com',
      username: 'current_user',
      firstName: 'Current',
      lastName: 'User',
      dateOfBirth: '1990-01-01',
      location: 'San Francisco, CA',
      politicalView: 'CONSERVATIVE' as any,
      interests: ['Technology', 'Sports'],
      isVerified: true,
      isActive: true,
      lastActive: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
    content: 'Perfect! How about this Saturday at Blue Bottle Coffee in SOMA?',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
  },
];

export function ChatInterface() {
  const [conversations] = useState<Conversation[]>(mockConversations);
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [activeConversation, setActiveConversation] = useState<string | null>('1');
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const { setActiveConversation: setActiveChat } = useUIStore();

  const currentConversation = conversations.find(c => c.partner.id === activeConversation);
  const currentMessages = messages.filter(m => 
    (m.sender.id === activeConversation && m.receiver.id === 'current-user') ||
    (m.sender.id === 'current-user' && m.receiver.id === activeConversation)
  );

  useEffect(() => {
    if (activeConversation) {
      setActiveChat(activeConversation);
    }
  }, [activeConversation, setActiveChat]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !activeConversation) return;

    const message: Message = {
      id: Date.now().toString(),
      sender: {
        id: 'current-user',
        email: 'user@example.com',
        username: 'current_user',
        firstName: 'Current',
        lastName: 'User',
        dateOfBirth: '1990-01-01',
        location: 'San Francisco, CA',
        politicalView: 'CONSERVATIVE' as any,
        interests: ['Technology', 'Sports'],
        isVerified: true,
        isActive: true,
        lastActive: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
      receiver: currentConversation?.partner || mockConversations[0].partner,
      content: newMessage,
      isRead: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setMessages(prev => [...prev, message]);
    setNewMessage('');
    setIsTyping(false);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleStartTyping = () => {
    setIsTyping(true);
    // Simulate typing indicator
    setTimeout(() => setIsTyping(false), 3000);
  };

  const handleStartRecording = () => {
    setIsRecording(true);
    // Simulate recording
    setTimeout(() => setIsRecording(false), 3000);
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex bg-background">
      {/* Conversations Sidebar */}
      <div className="w-80 border-r bg-card">
        <div className="p-4 border-b">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Messages</h2>
            <Button variant="ghost" size="icon">
              <Search className="h-4 w-4" />
            </Button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search conversations..."
              className="pl-10"
            />
          </div>
        </div>
        
        <ConversationList
          conversations={conversations}
          activeConversation={activeConversation}
          onSelectConversation={setActiveConversation}
        />
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {activeConversation && currentConversation ? (
          <>
            {/* Chat Header */}
            <div className="p-4 border-b bg-card">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={currentConversation.partner.profileImage} alt={currentConversation.partner.username} />
                    <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white">
                      {currentConversation.partner.firstName[0]}{currentConversation.partner.lastName[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <h3 className="font-semibold">{currentConversation.partner.firstName} {currentConversation.partner.lastName}</h3>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-connection-500" />
                      <span className="text-sm text-muted-foreground">Online</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon">
                    <Phone className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <Video className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {currentMessages.map((message, index) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3, delay: index * 0.1 }}
                  >
                    <MessageBubble
                      message={message}
                      isOwn={message.sender.id === 'current-user'}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {isTyping && (
                <TypingIndicator user={currentConversation.partner} />
              )}
            </div>

            {/* Message Input */}
            <div className="p-4 border-t bg-card">
              <div className="flex items-center gap-2">
                <Button variant="ghost" size="icon">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <div className="flex-1 relative">
                  <Input
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                      if (e.target.value && !isTyping) {
                        handleStartTyping();
                      }
                    }}
                    onKeyPress={handleKeyPress}
                    placeholder="Type a message..."
                    className="pr-20"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2"
                  >
                    <Smile className="h-4 w-4" />
                  </Button>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleStartRecording}
                  className={isRecording ? 'text-destructive' : ''}
                >
                  {isRecording ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!newMessage.trim()}
                  variant="gradient"
                  size="icon"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Select a Conversation</h3>
              <p className="text-muted-foreground">
                Choose a conversation from the sidebar to start chatting
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
