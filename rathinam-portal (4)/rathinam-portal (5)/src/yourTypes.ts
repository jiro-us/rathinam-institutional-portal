
export enum Page {
  Login = 'LOGIN',
  Dashboard = 'DASHBOARD',
  BookingForm = 'BOOKING_FORM',
  Reports = 'REPORTS',
  Profile = 'PROFILE'
}

export enum PaymentStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Refunded = 'Refunded',
}

export enum PaymentMethod {
  Card = 'Card',
  BankTransfer = 'Bank Transfer',
  Cash = 'Cash',
  Wallet = 'Wallet',
}

export enum TravelClass {
  Economy = 'Economy',
  PremiumEconomy = 'Premium Economy',
  Business = 'Business',
  First = 'First',
}

export enum SeatPreference {
  Aisle = 'Aisle',
  Window = 'Window',
  Middle = 'Middle',
  NoPreference = 'No preference',
}

export enum TripType {
  OneWay = 'One Way',
  RoundTrip = 'Round Trip',
  MultiCity = 'Multi City',
}

export enum Gender {
  Male = 'Male',
  Female = 'Female',
  Other = 'Other',
}

export enum BookingStatus {
  Draft = 'Draft',
  Confirmed = 'Confirmed',
  Cancelled = 'Cancelled',
  Completed = 'Completed',
  Requested = 'Requested',
}

export enum NotificationType {
  Booking = 'Booking',
  Payment = 'Payment',
  Flight = 'Flight',
  System = 'System',
}

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface Booking {
  id: string;
  bookingDate: string;
  pnr: string;
  tripType: TripType;
  passengerFirstName: string;
  passengerLastName: string;
  passengerEmail: string;
  passengerPhone: string;
  dob: string;
  gender?: Gender;
  passportNumber: string;
  nationality: string;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureDatetime: string;
  arrivalDatetime: string;
  returnDepartureDatetime?: string;
  returnArrivalDatetime?: string;
  returnDepartureAirport?: string;
  returnArrivalAirport?: string;
  travelClass: TravelClass;
  seatPreference: SeatPreference;
  numBags: number;
  baggageWeight: number;
  fareAmount: number;
  makeMyTripAmount: number;
  excessPayAmount: number;
  currency: string;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod | '';
  paymentTxnId?: string;
  agent: string;
  ticketingDate?: string;
  refundable: boolean;
  addons: string[];
  remarks: string;
  purposeOfVisit: string;
  status: BookingStatus;
  cancellationReason?: string;
  createdAt: string;
  updatedAt: string;
  updatedBy: string;
}
