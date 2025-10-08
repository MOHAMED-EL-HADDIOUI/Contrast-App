'use client';

import { motion } from 'framer-motion';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User } from '@/types';

interface TypingIndicatorProps {
  user: User;
}

export function TypingIndicator({ user }: TypingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="flex gap-3"
    >
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarImage src={user.profileImage} alt={user.username} />
        <AvatarFallback className="bg-gradient-to-r from-diversity-500 to-diversity-400 text-white text-xs">
          {user.firstName[0]}{user.lastName[0]}
        </AvatarFallback>
      </Avatar>

      <div className="flex flex-col gap-1">
        <div className="bg-muted text-foreground rounded-2xl rounded-bl-md px-4 py-2">
          <div className="flex items-center gap-1">
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
              className="w-2 h-2 bg-muted-foreground rounded-full"
            />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
              className="w-2 h-2 bg-muted-foreground rounded-full"
            />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
              className="w-2 h-2 bg-muted-foreground rounded-full"
            />
          </div>
        </div>
        <span className="text-xs text-muted-foreground">
          {user.firstName} is typing...
        </span>
      </div>
    </motion.div>
  );
}
