import { test, expect, type Page } from '@playwright/test';

const TEST_PASSWORD = 'indira';

/**
 * UTILITY: Helper to log in as a specific persona using the login form
 */
async function loginAs(page: Page, email: string) {
  await page.goto('/');
  // Clear any existing session if necessary or just fill
  await page.fill('input[type="email"]', email);
  await page.fill('input[type="password"]', TEST_PASSWORD);
  await page.click('button:has-text("Authenticate")');
  await expect(page.locator('text=Welcome,')).toBeVisible({ timeout: 15000 });
}

/**
 * UTILITY: Launch UMS App from dashboard
 */
async function launchUMS(page: Page) {
  await page.click('text=UMS Sign-off');
  await expect(page.locator('text=Governance Hub')).toBeVisible();
}

test.describe('1. Authentication & Profile Permutations', () => {
  test('Login and Logout Flow', async ({ page }) => {
    await loginAs(page, 'admin@demo.com');
    await page.click('button[title="Profile Settings"]');
    await expect(page.locator('text=Profile Information')).toBeVisible();
    await page.click('text=Logout');
    await expect(page.locator('text=Access Portal')).toBeVisible();
  });

  test('Dashboard Personalization', async ({ page }) => {
    await loginAs(page, 'viewer@demo.com');
    await page.click('text=Personalize Dashboard');
    
    // Toggle an app (Calculator) - assuming it starts as selected for demo
    const calcCard = page.locator('div:has-text("Calculator")').last();
    await calcCard.click(); 
    
    await page.click('text=Save Preferences');
    await expect(page.locator('text=Sync Complete')).toBeVisible();
  });
});

test.describe('2. UMS Workflow: The Happy Path (BA -> QA -> Approved)', () => {
  let storyTitle = `E2E Story ${Date.now()}`;
  let storyId = '';

  test('BA: Create and Publish Story', async ({ page }) => {
    await loginAs(page, 'ba@demo.com');
    await launchUMS(page);
    
    // Open Form
    await page.click('text=Workflow Hub');
    await page.click('text=New');
    
    // Fill Details
    await page.fill('input[name="title"]', storyTitle);
    const editor = page.locator('[contenteditable="true"]');
    await editor.fill('Technical specs for E2E testing');
    
    // Select Scopes (SOB and SOIT)
    await page.click('button:has-text("SOB")');
    await page.click('button:has-text("SOIT")');
    
    await page.click('text=Publish to Review');
    
    // Locate the newly created story in the list to get ID
    const storyItem = page.locator(`h5:has-text("${storyTitle}")`);
    await expect(storyItem).toBeVisible();
    await storyItem.click();
    
    storyId = await page.locator('p:has-text("ST-")').first().innerText();
    console.log(`Created Story ID: ${storyId}`);

    // Publish to Review (Status Transition)
    await page.click('text=Publish');
    await expect(page.locator('text=REQUIREMENTS IN REVIEW')).toBeVisible();
  });

  test('QA: Release to UAT after Development', async ({ page }) => {
    // Note: In real life, we wait for CT signoffs. 
    // For automation, we'll use the BA "Push to Development" override to move quickly.
    await loginAs(page, 'ba@demo.com');
    await launchUMS(page);
    
    await page.click(`text=${storyTitle}`);
    await page.click('text=Push to Development');
    await expect(page.locator('text=DEVELOPMENT')).toBeVisible();

    // Now QA takes over
    await loginAs(page, 'qa@demo.com');
    await launchUMS(page);
    await page.click(`text=${storyTitle}`);
    await page.click('text=Release to UAT');
    await expect(page.locator('text=UAT IN REVIEW')).toBeVisible();
  });

  test('QA: Approve Final UAT (Override Path)', async ({ page }) => {
    await loginAs(page, 'qa@demo.com');
    await launchUMS(page);
    await page.click(`text=${storyTitle}`);
    
    // Push to Production (QA Override)
    await page.click('text=Push to Production');
    await expect(page.locator('text=UAT APPROVED')).toBeVisible();
    
    // Verify State Lock (Publish button should be gone)
    await expect(page.locator('text=Publish')).not.toBeVisible();
  });
});

test.describe('3. UMS Role-Based Permissions & Isolation', () => {
  
  test('CT Scope Isolation: Only Assigned School Can Sign Off', async ({ page }) => {
    // 1. Create a story for SOB and SOP
    const title = `Isolation Test ${Date.now()}`;
    await loginAs(page, 'ba@demo.com');
    await launchUMS(page);
    await page.click('text=Workflow Hub');
    await page.click('text=New');
    await page.fill('input[name="title"]', title);
    await page.click('button:has-text("SOB")');
    await page.click('button:has-text("SOP")');
    await page.click('text=Publish to Review');
    await page.click(`text=${title}`);
    await page.click('text=Publish');

    // 2. Login as CT-SOB (Assigned to SOB)
    await loginAs(page, 'ct-sob@demo.com');
    await launchUMS(page);
    await page.click(`text=${title}`);
    
    // Expect to see Accept/Reject buttons because user is in SOB
    await expect(page.locator('button:has-text("Accept")')).toBeVisible();
    
    // 3. Login as Viewer
    await loginAs(page, 'viewer@demo.com');
    await launchUMS(page);
    await page.click(`text=${title}`);
    
    // Expect NO Accept/Reject buttons
    await expect(page.locator('button:has-text("Accept")')).not.toBeVisible();
  });

  test('Admin: Full Management Visibility', async ({ page }) => {
    await loginAs(page, 'admin@demo.com');
    await launchUMS(page);
    
    // Admins should see the Support Inbox (Portal Issues)
    await expect(page.locator('text=Support Inbox')).toBeVisible();
    
    // Admins should see User Management
    await expect(page.locator('text=User Management')).toBeVisible();
  });
});

test.describe('4. AI Tools & Utilities Interactivity', () => {
  
  test('Content Checker: Generates Email suggestions', async ({ page }) => {
    await loginAs(page, 'ba@demo.com');
    await page.click('text=Dashboard'); // Go back to dashboard if needed
    await page.click('text=Email Assistant');
    
    await page.fill('textarea', 'Can I have leave tomorrow?');
    await page.click('text=Generate/Refine Email');
    
    // Check for loader then content
    await expect(page.locator('text=Writing Assistant is active')).toBeVisible();
    await expect(page.locator('.prose')).toBeVisible({ timeout: 20000 });
  });

  test('Vocab Builder: History Tracking', async ({ page }) => {
    await loginAs(page, 'viewer@demo.com');
    await page.click('text=Lingo Explorer');
    
    await page.fill('input[placeholder="Search a word..."]', 'Pedagogy');
    await page.click('text=Explore');
    
    await expect(page.locator('.prose')).toBeVisible({ timeout: 20000 });
    
    // Check History sidebar
    await expect(page.locator('h3:has-text("Recent Lookups")')).toBeVisible();
    await expect(page.locator('span:has-text("Pedagogy")')).toBeVisible();
  });
});

test.describe('5. Global Issue Reporting', () => {
  test('Submit and Resolve Issue Flow', async ({ page }) => {
    // 1. Submit Issue as BA
    await loginAs(page, 'ba@demo.com');
    await page.click('button[title="Report an Issue"]');
    await page.fill('textarea[placeholder*="Describe the issue"]', 'Automated E2E Bug Report');
    await page.click('text=Submit Report');
    await expect(page.locator('text=Issue Logged!')).toBeVisible();
    
    // 2. Admin Resolves Issue
    await loginAs(page, 'admin@demo.com');
    await launchUMS(page);
    await page.click('text=Support Inbox');
    
    const lastIssueRow = page.locator('tr:has-text("Automated E2E Bug Report")');
    await expect(lastIssueRow).toBeVisible();
    await lastIssueRow.locator('button:has-text("Respond")').click();
    
    await page.fill('textarea[placeholder*="Type your response"]', 'Resolved via automation script.');
    await page.click('text=Send Response & Resolve');
    
    // Verify status updated to RESOLVED
    await expect(lastIssueRow.locator('text=RESOLVED')).toBeVisible();
  });
});