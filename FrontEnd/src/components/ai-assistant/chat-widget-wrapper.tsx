'use client';

import { useEffect, useState } from 'react';
import { ChatWidget } from './chat-widget';

interface ChatWidgetWrapperProps {
  className?: string;
}

export function ChatWidgetWrapper({ className }: ChatWidgetWrapperProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return null;
  }

  return <ChatWidget className={className} />;
}
