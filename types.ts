
export interface User {
  email: string;
  name?: string;
  isVerified: boolean;
  selectedApps?: string[];
  roles: UserRole[];
  school?: School;
}

export type UserRole = 'BA' | 'QA' | 'CT' | 'Admin' | 'Viewer';
export type School = 'SOB' | 'SOCE' | 'SOIT' | 'SOP' | 'SOLA' | 'None';

// Updated StoryStatus to match the requested workflow
export type StoryStatus = 
  | 'Draft' 
  | 'Requirements in review'
  | 'Development'
  | 'UAT in review'
  | 'UAT approved'
  | 'Req_Rejected' // Internal block state for BA
  | 'UAT_Rejected'; // Internal block state for QA

export type SchoolReqStatus = 'Pending' | 'Accepted' | 'Rejected';

export interface Story {
  id: string;
  title: string;
  description: string;
  schools: School[];
  reqSignoffs: Record<string, SchoolReqStatus>;
  uatSignoffs: Record<string, SchoolReqStatus>;
  baEmail: string;
  qaEmail?: string;
  status: StoryStatus;
  expectedReqSignoff?: string;
  expectedUatSignoff?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoryComment {
  id: string;
  storyId: string;
  userEmail: string;
  userName?: string;
  text: string;
  timestamp: string;
}

export interface StoryHistory {
  id: string;
  storyId: string;
  userEmail: string;
  action: string;
  details: string;
  timestamp: string;
}

export interface PortalIssue {
  id: string;
  userEmail: string;
  description: string;
  screenshot?: string; // Base64 string
  timestamp: string;
  status: 'New' | 'Investigating' | 'Resolved';
}

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';

export interface StoryTicket {
  id: string;
  storyId: string;
  userEmail: string;
  subject: string;
  description: string;
  status: TicketStatus;
  campus: School;
  timestamp: string;
}

export interface TicketResponse {
  id: string;
  ticketId: string;
  userEmail: string;
  text: string;
  timestamp: string;
}

export type AuthMode = 'login' | 'register' | 'verify' | 'forgot';

export type AppId = 
  | 'calculator' 
  | 'content-checker' 
  | 'work-timer' 
  | 'quick-notes' 
  | 'vocab-builder' 
  | 'ums-signoff' 
  | null;

export interface AppDefinition {
  id: string;
  name: string;
  icon: string;
  color: string;
  desc: string;
}

export interface ApiResponse {
  success: boolean;
  message: string;
  data?: any;
}
