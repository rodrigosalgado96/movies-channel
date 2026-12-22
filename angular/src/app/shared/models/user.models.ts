export interface LoginAsGuestResponse {
  success: boolean;
  guest_session_id: string;
  expires_at: string;
}

export interface UserCollection {
  id: string;
  title: string;
  description: string;
  movieIds: number[];
  createdAt: string;
  updatedAt: string;
}