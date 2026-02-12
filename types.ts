
export enum GameType {
  WINGO = 'Win Go',
  TRX = 'TRX Win',
  LOTTO = '5D Lotto',
  K3 = 'K3',
  AVIATOR = 'Aviator'
}

export interface GameRecord {
  period: string;
  number: number;
  bigSmall: 'Big' | 'Small';
  color: 'Red' | 'Green' | 'Violet' | 'Red-Violet' | 'Green-Violet';
}

export interface RegisteredUser {
  phone: string;
  password?: string;
  balance: number;
  uid: string;
  role: 'user' | 'admin';
  createdAt: string;
}

export interface UserState {
  balance: number;
  userId: string;
  level: number;
  role: 'user' | 'admin';
}

export type TabType = 'Home' | 'Activity' | 'Promotion' | 'Wallet' | 'Account' | 'Admin';
