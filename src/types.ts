/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Role = 'farmer' | 'owner' | 'admin';
export type BookingStatus = 'requested' | 'awaiting_payment' | 'payment_submitted' | 'confirmed' | 'in_progress' | 'completed';
export type MachineryType = 'tractor' | 'drone' | 'harvester' | 'other';

export interface User {
  id: string;
  name: string;
  phone: string;
  role: Role;
  createdAt: string;
  bankName?: string;
  bankAccount?: string;
}

export interface Machinery {
  id: string;
  ownerId: string;
  ownerName?: string;
  ownerPhone?: string;
  type: MachineryType;
  price: number;
  location: string;
  availableDates: string[]; // ISO date strings
  rating: number;
  ratingCount: number;
  description?: string;
}

export interface Booking {
  id: string;
  machineryId: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  ownerId: string;
  ownerName?: string;
  ownerPhone: string;
  ownerBankName?: string;
  ownerBankAccount?: string;
  date: string; // ISO date string
  status: BookingStatus;
  receiptUrl?: string;
  farmerConfirmed: boolean;
  ownerConfirmed: boolean;
  rating?: number;
  createdAt: string;
}

export interface JobApplication {
  id: string;
  name: string;
  phone: string;
  location: string;
  experience: string;
  createdAt: string;
}
