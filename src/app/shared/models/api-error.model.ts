export interface ApiError {
  type: string;
  title: string;
  detail: string;
  status: number;
  errors?: { code: string; description: string; type: number }[];
}
