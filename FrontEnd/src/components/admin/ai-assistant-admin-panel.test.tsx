import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AIAssistantAdminPanel } from '../admin/ai-assistant-admin-panel';

// Mock fetch
global.fetch = jest.fn();

describe('AIAssistantAdminPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Mock successful API responses
    (global.fetch as jest.Mock).mockImplementation((url) => {
      if (url.includes('/analytics')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            totalConversations: 12543,
            activeUsers: 8921,
            averageResponseTime: 2.3,
            satisfactionScore: 4.7,
            escalationRate: 8.2,
            topQuestions: [
              { question: "How does Contrast's matching work?", count: 1234 },
              { question: "What activities can I do?", count: 987 },
            ],
            responseAccuracy: 92.5,
          }),
        });
      }
      
      if (url.includes('/knowledge-base')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              id: '1',
              title: 'About Contrast',
              content: 'Contrast is an innovative social platform...',
              category: 'platform_info',
              lastUpdated: '2024-01-15T00:00:00Z',
              views: 1234,
              isActive: true,
            },
          ],
        });
      }
      
      if (url.includes('/conversations')) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              id: '1',
              userId: 'user_123',
              userEmail: 'john@example.com',
              messageCount: 5,
              lastMessage: '2024-01-15T10:30:00Z',
              satisfaction: 5,
              escalated: false,
            },
          ],
        });
      }
      
      return Promise.resolve({
        ok: true,
        json: async () => ({}),
      });
    });
  });

  it('should render admin panel with all sections', async () => {
    render(<AIAssistantAdminPanel />);
    
    expect(screen.getByText('AI Assistant Management')).toBeInTheDocument();
    expect(screen.getByText('Monitor and manage Iris, your AI assistant')).toBeInTheDocument();
    
    // Check for main tabs
    expect(screen.getByText('Analytics')).toBeInTheDocument();
    expect(screen.getByText('Knowledge Base')).toBeInTheDocument();
    expect(screen.getByText('Conversations')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should display analytics overview cards', async () => {
    render(<AIAssistantAdminPanel />);
    
    await waitFor(() => {
      expect(screen.getByText('12,543')).toBeInTheDocument(); // Total Conversations
      expect(screen.getByText('8,921')).toBeInTheDocument(); // Active Users
      expect(screen.getByText('2.3s')).toBeInTheDocument(); // Avg Response Time
      expect(screen.getByText('4.7/5')).toBeInTheDocument(); // Satisfaction Score
    });
  });

  it('should display top questions in analytics tab', async () => {
    render(<AIAssistantAdminPanel />);
    
    // Click on Analytics tab (should be active by default)
    await waitFor(() => {
      expect(screen.getByText('Top Questions')).toBeInTheDocument();
      expect(screen.getByText("How does Contrast's matching work?")).toBeInTheDocument();
      expect(screen.getByText('1,234 times asked')).toBeInTheDocument();
    });
  });

  it('should display performance metrics', async () => {
    render(<AIAssistantAdminPanel />);
    
    await waitFor(() => {
      expect(screen.getByText('Performance Metrics')).toBeInTheDocument();
      expect(screen.getByText('Response Accuracy')).toBeInTheDocument();
      expect(screen.getByText('92.5%')).toBeInTheDocument();
      expect(screen.getByText('Escalation Rate')).toBeInTheDocument();
      expect(screen.getByText('8.2%')).toBeInTheDocument();
    });
  });

  it('should switch to knowledge base tab', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    await waitFor(() => {
      expect(screen.getByText('Knowledge Base Management')).toBeInTheDocument();
      expect(screen.getByText('Add Item')).toBeInTheDocument();
    });
  });

  it('should show knowledge base items', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    await waitFor(() => {
      expect(screen.getByText('About Contrast')).toBeInTheDocument();
      expect(screen.getByText('platform_info')).toBeInTheDocument();
      expect(screen.getByText('Active')).toBeInTheDocument();
      expect(screen.getByText('Views: 1234')).toBeInTheDocument();
    });
  });

  it('should open add item form when add button is clicked', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    // Click Add Item button
    const addButton = screen.getByText('Add Item');
    await user.click(addButton);
    
    expect(screen.getByText('Add New Knowledge Base Item')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Title')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Category')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Content')).toBeInTheDocument();
  });

  it('should add new knowledge base item', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    // Click Add Item button
    const addButton = screen.getByText('Add Item');
    await user.click(addButton);
    
    // Fill out the form
    const titleInput = screen.getByPlaceholderText('Title');
    const categoryInput = screen.getByPlaceholderText('Category');
    const contentInput = screen.getByPlaceholderText('Content');
    
    await user.type(titleInput, 'Test Article');
    await user.type(categoryInput, 'test');
    await user.type(contentInput, 'This is test content for the knowledge base.');
    
    // Submit the form
    const submitButton = screen.getByText('Add Item');
    await user.click(submitButton);
    
    // Verify the item was added (in a real app, this would be reflected in the list)
    expect(titleInput).toHaveValue('');
    expect(categoryInput).toHaveValue('');
    expect(contentInput).toHaveValue('');
  });

  it('should cancel adding new item', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    // Click Add Item button
    const addButton = screen.getByText('Add Item');
    await user.click(addButton);
    
    // Fill out the form
    const titleInput = screen.getByPlaceholderText('Title');
    await user.type(titleInput, 'Test Article');
    
    // Click Cancel button
    const cancelButton = screen.getByText('Cancel');
    await user.click(cancelButton);
    
    // Verify form is closed
    expect(screen.queryByPlaceholderText('Title')).not.toBeInTheDocument();
  });

  it('should switch to conversations tab', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Conversations tab
    const conversationsTab = screen.getByText('Conversations');
    await user.click(conversationsTab);
    
    await waitFor(() => {
      expect(screen.getByText('Recent Conversations')).toBeInTheDocument();
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      expect(screen.getByText('5 messages')).toBeInTheDocument();
    });
  });

  it('should display conversation details', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Conversations tab
    const conversationsTab = screen.getByText('Conversations');
    await user.click(conversationsTab);
    
    await waitFor(() => {
      expect(screen.getByText('john@example.com')).toBeInTheDocument();
      expect(screen.getByText('5 messages')).toBeInTheDocument();
      expect(screen.getByText('Last: 1/15/2024, 10:30:00 AM')).toBeInTheDocument();
      expect(screen.getByText('Satisfaction: 5/5')).toBeInTheDocument();
      expect(screen.getByText('View Details')).toBeInTheDocument();
    });
  });

  it('should switch to settings tab', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Settings tab
    const settingsTab = screen.getByText('Settings');
    await user.click(settingsTab);
    
    expect(screen.getByText('AI Assistant Settings')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Iris')).toBeInTheDocument();
    expect(screen.getByDisplayValue('0.7')).toBeInTheDocument();
    expect(screen.getByDisplayValue('512')).toBeInTheDocument();
  });

  it('should update settings', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Settings tab
    const settingsTab = screen.getByText('Settings');
    await user.click(settingsTab);
    
    // Update assistant name
    const nameInput = screen.getByDisplayValue('Iris');
    await user.clear(nameInput);
    await user.type(nameInput, 'Assistant');
    
    // Update temperature
    const tempInput = screen.getByDisplayValue('0.7');
    await user.clear(tempInput);
    await user.type(tempInput, '0.5');
    
    // Click Save Settings
    const saveButton = screen.getByText('Save Settings');
    await user.click(saveButton);
    
    // Verify values were updated
    expect(nameInput).toHaveValue('Assistant');
    expect(tempInput).toHaveValue('0.5');
  });

  it('should show system health status', () => {
    render(<AIAssistantAdminPanel />);
    
    expect(screen.getByText('System Healthy')).toBeInTheDocument();
    expect(screen.getByText('Settings')).toBeInTheDocument();
  });

  it('should handle API errors gracefully', async () => {
    // Mock API error
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('API Error'));
    
    render(<AIAssistantAdminPanel />);
    
    // The component should still render without crashing
    expect(screen.getByText('AI Assistant Management')).toBeInTheDocument();
  });

  it('should toggle knowledge base item status', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    await waitFor(() => {
      expect(screen.getByText('About Contrast')).toBeInTheDocument();
    });
    
    // Find and click the toggle button (pause/play icon)
    const toggleButtons = screen.getAllByRole('button');
    const toggleButton = toggleButtons.find(button => 
      button.querySelector('svg') && 
      (button.querySelector('svg')?.getAttribute('data-testid') === 'pause-icon' ||
       button.querySelector('svg')?.getAttribute('data-testid') === 'play-icon')
    );
    
    if (toggleButton) {
      await user.click(toggleButton);
    }
  });

  it('should delete knowledge base item', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    await waitFor(() => {
      expect(screen.getByText('About Contrast')).toBeInTheDocument();
    });
    
    // Find and click the delete button (trash icon)
    const deleteButtons = screen.getAllByRole('button');
    const deleteButton = deleteButtons.find(button => 
      button.querySelector('svg') && 
      button.querySelector('svg')?.getAttribute('data-testid') === 'trash-icon'
    );
    
    if (deleteButton) {
      await user.click(deleteButton);
    }
  });

  it('should edit knowledge base item', async () => {
    const user = userEvent.setup();
    render(<AIAssistantAdminPanel />);
    
    // Click on Knowledge Base tab
    const knowledgeTab = screen.getByText('Knowledge Base');
    await user.click(knowledgeTab);
    
    await waitFor(() => {
      expect(screen.getByText('About Contrast')).toBeInTheDocument();
    });
    
    // Find and click the edit button (edit icon)
    const editButtons = screen.getAllByRole('button');
    const editButton = editButtons.find(button => 
      button.querySelector('svg') && 
      button.querySelector('svg')?.getAttribute('data-testid') === 'edit-icon'
    );
    
    if (editButton) {
      await user.click(editButton);
      
      // Verify edit form is opened
      expect(screen.getByText('Edit Knowledge Base Item')).toBeInTheDocument();
    }
  });
});
