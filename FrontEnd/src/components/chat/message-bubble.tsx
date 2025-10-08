'use client';

import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { 
  Check, 
  CheckCheck, 
  Clock,
  MoreHorizontal
} from 'lucide-react';
import { Message } from '@/types';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

export function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  };

  const getMessageStatus = () => {
    if (isOwn) {
      if (message.isRead) {
        return <CheckCheck className="h-3 w-3 text-connection-500" />;
      } else {
        return <Check className="h-3 w-3 text-muted-foreground" />;
      }
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        'flex gap-3',
        isOwn ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      {!isOwn && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarImage src={message.sender.profileImage} alt={message.sender.username} />
          <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white text-xs">
            {message.sender.firstName[0]}{message.sender.lastName[0]}
          </AvatarFallback>
        </Avatar>
      )}

      <div className={cn(
        'flex flex-col gap-1 max-w-[70%]',
        isOwn ? 'items-end' : 'items-start'
      )}>
        {!isOwn && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {message.sender.firstName} {message.sender.lastName}
            </span>
            {message.sender.isVerified && (
              <Badge variant="success" className="text-xs px-1 py-0">
                ✓
              </Badge>
            )}
          </div>
        )}

        <div className={cn(
          'relative px-4 py-2 rounded-2xl max-w-full break-words',
          isOwn 
            ? 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-br-md' 
            : 'bg-muted text-foreground rounded-bl-md'
        )}>
          <p className="text-sm leading-relaxed">{message.content}</p>
          
          {/* Message actions */}
          <div className={cn(
            'absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity',
            isOwn ? 'hidden' : 'block'
          )}>
            <div className="bg-background border rounded-lg shadow-lg p-1">
              <button className="p-1 hover:bg-muted rounded">
                <MoreHorizontal className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        <div className={cn(
          'flex items-center gap-1 text-xs text-muted-foreground',
          isOwn ? 'flex-row-reverse' : 'flex-row'
        )}>
          <span>{formatTime(message.createdAt)}</span>
          {getMessageStatus()}
        </div>
      </div>
    </motion.div>
  );
}
