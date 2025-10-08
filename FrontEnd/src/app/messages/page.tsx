import { ChatInterface } from '@/components/chat/chat-interface';
import { AppLayout } from '@/components/layout/app-layout';

export default function MessagesPage() {
  return (
    <AppLayout>
      <ChatInterface />
    </AppLayout>
  );
}
