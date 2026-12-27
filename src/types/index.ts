export type UserRole = "customer" | "manager" | "admin";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "in_progress"
  | "completed"
  | "rejected";

export type PaymentStatus = "unpaid" | "paid";

export interface User {
  _id?: string;
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  phone?: string;
  bio?: string;
  createdAt: Date | string;
}

export interface Category {
  _id?: string;
  name: string;
  slug: string;
  description: string;
}

export interface CateringPackage {
  _id: string;
  title: string;
  category: string;
  pricePerGuest: number;
  basePrice: number;
  minGuests: number;
  maxGuests: number;
  shortDescription: string;
  description: string;
  menuItems: string[];
  highlights: string[];
  image: string;
  managerName: string;
  managerEmail: string;
  rating: number;
  reviewCount: number;
  isAvailable: boolean;
  createdAt: Date | string;
}

export interface Booking {
  _id: string;
  packageId: string;
  packageTitle: string;
  category: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  managerName: string;
  managerEmail: string;
  eventDate: string;
  eventLocation: string;
  guestCount: number;
  specialRequirements?: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  reviewSubmitted?: boolean;
  createdAt: Date | string;
}

export interface Review {
  _id: string;
  packageId: string;
  bookingId?: string;
  customerName: string;
  customerEmail: string;
  rating: number;
  comment: string;
  createdAt: Date | string;
}
