# IUConnect Remote Regression Testing Guide

This guide explains how to run the automated test suite from your laptop targeting your live deployment.

## 1. Local Prerequisites
1. **Node.js**: Ensure Node.js is installed.
2. **Setup**:
   ```bash
   # Initialize playwright in your project folder
   npm install @playwright/test
   npx playwright install chromium
   ```

## 2. Target URL Configuration
The `playwright.config.ts` is currently configured to:
`https://iuconnect-auth-portal-245923999841.us-west1.run.app/`

If you want to override this from the command line without changing the file, use:
```bash
# Example override
PLAYWRIGHT_BASE_URL=https://your-new-url.com npx playwright test
```

## 3. Running Remote Tests
Since the app is live, you do **not** need to run a local server.

### Run the full suite
```bash
npx playwright test
```

### Run with UI Mode (Highly Recommended)
This opens a window where you can watch the tests interact with your live site in real-time:
```bash
npx playwright test --ui
```

### Debugging Failures
If a test fails, Playwright saves a trace. View it with:
```bash
npx playwright show-report
```

## 4. Important: Data Clean-up
Automated tests interact with your **live Google Sheet**. 
- The `Discussion` test will post a real comment.
- The `Story Creation` test (if added) will create a real row.
- **Tip**: Create a dedicated "Test Requirement" story in your sheet (e.g., ID: `STORY-TEST-001`) and update the tests in `tests/e2e.spec.ts` to target that specific ID to avoid cluttering real governance data.

## 5. Troubleshooting Remote Tests
- **Timeout Errors**: If the Cloud Run service is "cold," the first test might time out. The config is set to 60s to mitigate this, but you can run it again.
- **Verification Errors**: Ensure your test users in the sheet have `Verified` set to `true`.
- **Latency**: If your internet is slow, use `--timeout=120000` to give the browser more time.
