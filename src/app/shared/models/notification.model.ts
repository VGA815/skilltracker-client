export interface NotificationResponse {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  referenceId: string | null;
  isRead: boolean;
  createdAt: string;
}
