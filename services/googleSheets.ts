
import { ApiResponse, Story, StoryComment, StoryHistory, School, UserRole, TicketStatus } from '../types';

// IMPORTANT: Replace this with your actual Google Apps Script Web App URL from Deployment
const SCRIPT_URL: string = 'https://script.google.com/macros/s/AKfycbx_VdKG_RxZRkfwbjNAOAKDWs3gdB81oA_Xyoe4R9lWdvih5TJrQGKC2O0SymV445reLQ/exec';

export const obfuscate = (str: string): string => {
  return btoa(str).split('').reverse().join('');
};

class GoogleSheetService {
  private async request(action: string, payload: any): Promise<ApiResponse> {
    if (SCRIPT_URL.includes('PASTE_YOUR_GOOGLE_APPS_SCRIPT_URL_HERE')) {
      return { success: false, message: 'Google Sheets SCRIPT_URL not configured. Please see setup-instructions.md.' };
    }

    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ action, payload })
      });

      if (!response.ok) {
        throw new Error(`Server responded with status: ${response.status}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('Request failed:', error);
      return { 
        success: false, 
        message: 'Sync Error: Could not connect to the backend service. Check SCRIPT_URL.' 
      };
    }
  }

  async register(email: string) {
    const appUrl = window.location.origin + window.location.pathname;
    return this.request('register', { email, appUrl });
  }

  async login(email: string, password: string) {
    return this.request('login', { email, password });
  }

  async changePassword(email: string, newPassword: string) {
    return this.request('changePassword', { email, newPassword });
  }

  async updateProfile(email: string, name: string) {
    return this.request('updateProfile', { email, name });
  }

  async updateSelectedApps(email: string, apps: string[]) {
    return this.request('updateSelectedApps', { email, apps: apps.join(',') });
  }
  
  async verifyEmail(email: string) {
    return this.request('verify', { email });
  }

  // UMS Specific Methods
  async getUMSData() {
    return this.request('getUMSData', {});
  }

  async createStory(story: Partial<Story>, userEmail: string) {
    return this.request('createStory', { story, userEmail });
  }

  async createStoriesBulk(stories: any[], userEmail: string) {
    return this.request('createStoriesBulk', { stories, userEmail });
  }

  async updateStory(storyId: string, updates: { title?: string, description?: string }, userEmail: string) {
    return this.request('updateStory', { storyId, ...updates, userEmail });
  }

  async updateStoryStatus(
    storyId: string, 
    status: string, 
    userEmail: string, 
    details: string, 
    reqSignoffs?: string,
    uatSignoffs?: string,
    notifySchool?: string
  ) {
    return this.request('updateStoryStatus', { 
      storyId, 
      status, 
      userEmail, 
      details, 
      reqSignoffs, 
      uatSignoffs,
      notifySchool 
    });
  }

  async addComment(storyId: string, userEmail: string, text: string) {
    return this.request('addComment', { storyId, userEmail, text });
  }

  async setUatDate(storyId: string, date: string, userEmail: string) {
    return this.request('setUatDate', { storyId, date, userEmail });
  }

  async adminUpdateUser(targetEmail: string, roles: UserRole[], school: School) {
    return this.request('adminUpdateUser', { targetEmail, roles: roles.join(','), school });
  }

  async adminResetPassword(targetEmail: string) {
    return this.request('adminResetPassword', { targetEmail });
  }

  async adminDeleteUser(targetEmail: string) {
    return this.request('adminDeleteUser', { targetEmail });
  }

  // Ticket Methods
  async createTicket(storyId: string, userEmail: string, subject: string, description: string, campus: string) {
    return this.request('createTicket', { storyId, userEmail, subject, description, campus });
  }

  async addTicketResponse(ticketId: string, userEmail: string, text: string) {
    return this.request('addTicketResponse', { ticketId, userEmail, text });
  }

  async updateTicketStatus(ticketId: string, userEmail: string, status: TicketStatus) {
    return this.request('updateTicketStatus', { ticketId, userEmail, status });
  }

  // Global Issue Reporting
  async submitIssue(userEmail: string, description: string, screenshot?: string) {
    return this.request('submitIssue', { userEmail, description, screenshot });
  }

  async getIssues() {
    return this.request('getIssues', {});
  }

  async respondToIssue(issueId: string, responseText: string, adminEmail: string) {
    return this.request('respondToIssue', { issueId, responseText, adminEmail });
  }
}

export const googleSheetService = new GoogleSheetService();
