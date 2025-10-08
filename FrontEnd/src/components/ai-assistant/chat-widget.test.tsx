import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatWidget } from './chat-widget';

// Mock fetch
global.fetch = jest.fn();

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('ChatWidget', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorageMock.getItem.mockReturnValue('test-token');
  });

  it('should render chat button when closed', () => {
    render(<ChatWidget />);
    
    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(screen.getByTestId('message-circle-icon')).toBeInTheDocument();
  });

  it('should open chat widget when button is clicked', async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    expect(screen.getByText('Iris')).toBeInTheDocument();
    expect(screen.getByText('AI Assistant')).toBeInTheDocument();
  });

  it('should show welcome message when no messages', () => {
    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    fireEvent.click(chatButton);
    
    expect(screen.getByText("Hi! I'm Iris, your AI assistant.")).toBeInTheDocument();
    expect(screen.getByText('How can I help you today?')).toBeInTheDocument();
  });

  it('should show quick suggestions when no messages', () => {
    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    fireEvent.click(chatButton);
    
    expect(screen.getByText("How does Contrast's matching work?")).toBeInTheDocument();
    expect(screen.getByText('What activities can I do?')).toBeInTheDocument();
    expect(screen.getByText('How do I stay safe on Contrast?')).toBeInTheDocument();
    expect(screen.getByText('What are the premium features?')).toBeInTheDocument();
  });

  it('should send message when suggestion is clicked', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Contrast uses AI to match people with different backgrounds but shared interests.',
        sources: ['About Contrast'],
        suggestions: ['What activities can I do?'],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Click a suggestion
    const suggestion = screen.getByText("How does Contrast's matching work?");
    await user.click(suggestion);
    
    // Check if the suggestion was set in the input
    const input = screen.getByPlaceholderText('Ask me anything...');
    expect(input).toHaveValue("How does Contrast's matching work?");
  });

  it('should send message when enter is pressed', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Hello! How can I help you?',
        sources: [],
        suggestions: [],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Type a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'Hello');
    
    // Press enter
    await user.keyboard('{Enter}');
    
    expect(global.fetch).toHaveBeenCalledWith('/api/ai-assistant/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
      },
      body: JSON.stringify({
        message: 'Hello',
        conversationId: undefined,
      }),
    });
  });

  it('should send message when send button is clicked', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Hello! How can I help you?',
        sources: [],
        suggestions: [],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Type a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'Hello');
    
    // Click send button
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    expect(global.fetch).toHaveBeenCalledWith('/api/ai-assistant/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
      },
      body: JSON.stringify({
        message: 'Hello',
        conversationId: undefined,
      }),
    });
  });

  it('should display user and assistant messages', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Hello! How can I help you?',
        sources: [],
        suggestions: [],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Send a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'Hello');
    
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    // Wait for the response
    await waitFor(() => {
      expect(screen.getByText('Hello')).toBeInTheDocument();
      expect(screen.getByText('Hello! How can I help you?')).toBeInTheDocument();
    });
  });

  it('should show feedback buttons for assistant messages', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Hello! How can I help you?',
        sources: [],
        suggestions: [],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Send a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'Hello');
    
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    // Wait for the response and check for feedback buttons
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /thumbs up/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /thumbs down/i })).toBeInTheDocument();
    });
  });

  it('should submit feedback when feedback button is clicked', async () => {
    const user = userEvent.setup();
    
    // Mock the chat response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Hello! How can I help you?',
        sources: [],
        suggestions: [],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });
    
    // Mock the feedback response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Thank you for your feedback!' }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Send a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'Hello');
    
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    // Wait for the response and click thumbs up
    await waitFor(() => {
      const thumbsUpButton = screen.getByRole('button', { name: /thumbs up/i });
      fireEvent.click(thumbsUpButton);
    });
    
    // Check if feedback was submitted
    expect(global.fetch).toHaveBeenCalledWith('/api/ai-assistant/feedback', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer test-token',
      },
      body: JSON.stringify({
        conversationId: 'conv1',
        messageId: 'msg1',
        helpful: true,
      }),
    });
  });

  it('should show sources when provided', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Contrast uses AI to match people.',
        sources: ['About Contrast', 'Matching Algorithm'],
        suggestions: [],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Send a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'How does matching work?');
    
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    // Wait for the response and check for sources
    await waitFor(() => {
      expect(screen.getByText('Sources:')).toBeInTheDocument();
      expect(screen.getByText('About Contrast')).toBeInTheDocument();
      expect(screen.getByText('Matching Algorithm')).toBeInTheDocument();
    });
  });

  it('should show suggestions when provided', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Here are some suggestions.',
        sources: [],
        suggestions: ['What activities can I do?', 'How do I stay safe?'],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Send a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'What can I do?');
    
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    // Wait for the response and check for suggestions
    await waitFor(() => {
      expect(screen.getByText('What activities can I do?')).toBeInTheDocument();
      expect(screen.getByText('How do I stay safe?')).toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('API Error'));

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Send a message
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'Hello');
    
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/Sorry, I encountered an error/)).toBeInTheDocument();
    });
  });

  it('should close chat widget when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Verify it's open
    expect(screen.getByText('Iris')).toBeInTheDocument();
    
    // Close the chat widget
    const closeButton = screen.getByRole('button', { name: /close/i });
    await user.click(closeButton);
    
    // Verify it's closed
    expect(screen.queryByText('Iris')).not.toBeInTheDocument();
  });

  it('should minimize chat widget when minimize button is clicked', async () => {
    const user = userEvent.setup();
    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Verify it's open
    expect(screen.getByText('Iris')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Ask me anything...')).toBeInTheDocument();
    
    // Minimize the chat widget
    const minimizeButton = screen.getByRole('button', { name: /minimize/i });
    await user.click(minimizeButton);
    
    // Verify it's minimized (input should not be visible)
    expect(screen.queryByPlaceholderText('Ask me anything...')).not.toBeInTheDocument();
    expect(screen.getByText('Iris')).toBeInTheDocument(); // Header should still be visible
  });

  it('should reset conversation when new chat button is clicked', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Hello! How can I help you?',
        sources: [],
        suggestions: [],
        conversationId: 'conv1',
        messageId: 'msg1',
      }),
    });

    render(<ChatWidget />);
    
    // Open the chat widget
    const chatButton = screen.getByRole('button');
    await user.click(chatButton);
    
    // Send a message to create conversation
    const input = screen.getByPlaceholderText('Ask me anything...');
    await user.type(input, 'Hello');
    
    const sendButton = screen.getByRole('button', { name: /send/i });
    await user.click(sendButton);
    
    // Wait for the response
    await waitFor(() => {
      expect(screen.getByText('Hello! How can I help you?')).toBeInTheDocument();
    });
    
    // Click new chat button
    const newChatButton = screen.getByText('New Chat');
    await user.click(newChatButton);
    
    // Verify conversation is reset
    expect(screen.getByText("Hi! I'm Iris, your AI assistant.")).toBeInTheDocument();
  });
});
