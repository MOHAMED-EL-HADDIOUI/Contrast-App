'use client';

import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  MoreHorizontal,
  Check,
  CheckCheck,
  Clock
} from 'lucide-react';
import { Conversation } from '@/types';
import { cn } from '@/lib/utils';

interface ConversationListProps {
  conversations: Conversation[];
  activeConversation: string | null;
  onSelectConversation: (conversationId: string) => void;
}

export function ConversationList({ 
  conversations, 
  activeConversation, 
  onSelectConversation 
}: ConversationListProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'now';
    if (diffInMinutes < 60) return `${diffInMinutes}m`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d`;
    return date.toLocaleDateString();
  };

  const getMessageStatus = (conversation: Conversation) => {
    const lastMessage = conversation.lastMessage;
    if (!lastMessage) return null;

    // If the last message is from the partner (not current user)
    if (lastMessage.sender.id !== 'current-user') {
      if (lastMessage.isRead) {
        return <CheckCheck className="h-3 w-3 text-connection-500" />;
      } else {
        return <Check className="h-3 w-3 text-muted-foreground" />;
      }
    }
    return null;
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {conversations.map((conversation, index) => (
        <motion.div
          key={conversation.partner.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
        >
          <Button
            variant="ghost"
            className={cn(
              'w-full justify-start p-4 h-auto hover:bg-muted/50 transition-colors',
              activeConversation === conversation.partner.id && 'bg-muted'
            )}
            onClick={() => onSelectConversation(conversation.partner.id)}
          >
            <div className="flex items-center gap-3 w-full">
              <div className="relative">
                <Avatar className="h-12 w-12">
                  <AvatarImage src={conversation.partner.profileImage} alt={conversation.partner.username} />
                  <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white">
                    {conversation.partner.firstName[0]}{conversation.partner.lastName[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-connection-500 border-2 border-background" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold truncate">
                      {conversation.partner.firstName} {conversation.partner.lastName}
                    </h3>
                    {conversation.partner.isVerified && (
                      <Badge variant="success" className="text-xs px-1 py-0">
                        ✓
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">
                      {formatTime(conversation.lastMessage.createdAt)}
                    </span>
                    <Button variant="ghost" size="icon" className="h-6 w-6">
                      <MoreHorizontal className="h-3 w-3" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <p className={cn(
                    'text-sm truncate',
                    conversation.unreadCount > 0 
                      ? 'font-semibold text-foreground' 
                      : 'text-muted-foreground'
                  )}>
                    {conversation.lastMessage.content}
                  </p>
                  <div className="flex items-center gap-1 ml-2">
                    {getMessageStatus(conversation)}
                    {conversation.unreadCount > 0 && (
                      <Badge variant="destructive" className="h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                        {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Online status */}
                <div className="flex items-center gap-2 mt-1">
                  <div className="w-2 h-2 rounded-full bg-connection-500" />
                  <span className="text-xs text-muted-foreground">Online</span>
                </div>
              </div>
            </div>
          </Button>
        </motion.div>
      ))}
    </div>
  );
}
