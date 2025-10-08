import { test, expect } from '@playwright/test';

test.describe('Onboarding Flow', () => {
  test('should complete onboarding flow', async ({ page }) => {
    await page.goto('/onboarding');
    
    // Step 1: Demographics
    await expect(page.getByRole('heading', { name: 'Tell Us About Yourself' })).toBeVisible();
    
    await page.fill('input[placeholder="25"]', '28');
    await page.fill('input[placeholder="San Francisco, CA"]', 'New York, NY');
    await page.selectOption('select', 'MODERATE');
    await page.fill('textarea', 'I am a software engineer passionate about technology and social justice.');
    
    await page.getByRole('button', { name: 'Continue to Interests' }).click();
    
    // Step 2: Interests
    await expect(page.getByRole('heading', { name: 'What Do You Love?' })).toBeVisible();
    
    await page.getByRole('button', { name: 'Technology' }).click();
    await page.getByRole('button', { name: 'Music' }).click();
    await page.getByRole('button', { name: 'Sports' }).click();
    
    await page.getByRole('button', { name: 'Continue to Preferences' }).click();
    
    // Step 3: Preferences
    await expect(page.getByRole('heading', { name: 'Matching Preferences' })).toBeVisible();
    
    await page.getByRole('button', { name: 'Continue to Privacy Settings' }).click();
    
    // Step 4: Privacy
    await expect(page.getByRole('heading', { name: 'Privacy Settings' })).toBeVisible();
    
    await page.getByRole('button', { name: 'Complete Setup' }).click();
    
    // Step 5: Completion
    await expect(page.getByRole('heading', { name: "You're All Set!" })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Start Exploring Matches' })).toBeVisible();
  });

  test('should show progress indicator', async ({ page }) => {
    await page.goto('/onboarding');
    
    await expect(page.getByText('Step 1 of 5')).toBeVisible();
    await expect(page.getByText('20% Complete')).toBeVisible();
  });

  test('should allow going back to previous steps', async ({ page }) => {
    await page.goto('/onboarding');
    
    // Complete first step
    await page.fill('input[placeholder="25"]', '28');
    await page.fill('input[placeholder="San Francisco, CA"]', 'New York, NY');
    await page.selectOption('select', 'MODERATE');
    await page.fill('textarea', 'I am a software engineer.');
    await page.getByRole('button', { name: 'Continue to Interests' }).click();
    
    // Go back
    await page.getByRole('button', { name: 'Previous' }).click();
    
    await expect(page.getByRole('heading', { name: 'Tell Us About Yourself' })).toBeVisible();
  });
});
