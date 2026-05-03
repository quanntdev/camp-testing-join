export type CampaignStatus = 'draft' | 'scheduled' | 'sending' | 'sent';
export type RecipientStatus = 'pending' | 'sent' | 'failed';

export interface Campaign {
  id: string;
  name: string;
  subject: string;
  body: string;
  status: CampaignStatus;
  scheduled_at: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
  recipientCount?: number;
}

export interface Recipient {
  id: string;
  email: string;
  name: string;
  created_at: string;
}

export interface CampaignRecipient {
  id: string;
  recipient_id: string;
  email: string;
  name: string;
  status: RecipientStatus;
  sent_at: string | null;
}

export interface CampaignStats {
  total: number;
  sent: number;
  failed: number;
  opened: number;
  open_rate: number;
  send_rate: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
