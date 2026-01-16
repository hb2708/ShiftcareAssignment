export interface ApiAvailability {
  name: string;
  timezone: string;
  day_of_week: string;
  available_at: string;
  available_until: string;
}

export type ApiResponse = ApiAvailability[];
