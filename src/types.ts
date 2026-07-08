export type Language = 'az' | 'ru' | 'en';

export interface Quote {
  id: number;
  name: string;
  email: string;
  origin: string;
  destination: string;
  weight: number;
  volume: number;
  transportMode: 'road' | 'air' | 'ocean' | 'rail';
  estimatedCost: number;
  status: 'pending' | 'approved' | 'declined';
  createdAt: string;
}

export interface Dictionary {
  [key: string]: {
    az: string;
    ru: string;
    en: string;
  };
}
