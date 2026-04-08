export interface UserPreferenceResponse {
  userId: string;
  theme: Theme;
  receiveNotifications: boolean;
}

export enum Theme {
  System = 0,
  Light = 1,
  Dark = 2,
}

export interface UpdatePreferenceRequest {
  user_id: string;
  theme: number;
  receive_notifications: boolean;
}
