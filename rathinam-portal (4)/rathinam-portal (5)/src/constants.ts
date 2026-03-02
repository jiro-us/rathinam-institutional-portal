
import { Booking, BookingStatus, PaymentMethod, PaymentStatus, TravelClass, SeatPreference, MealType } from './types';

export const COUNTRIES = [
  'United States', 'Canada', 'Mexico', 'United Kingdom', 'Germany', 'France',
  'Japan', 'China', 'India', 'Australia', 'Brazil', 'South Africa'
];

export const AIRLINES = [
  // North America
  'American Airlines', 'Delta Air Lines', 'United Airlines', 'Southwest Airlines', 'JetBlue Airways', 'Alaska Airlines', 'Spirit Airlines', 'Frontier Airlines', 'Air Canada', 'WestJet', 'Porter Airlines', 'Aeromexico', 'Volaris', 'Interjet',
  
  // Europe
  'British Airways', 'Lufthansa', 'Air France', 'KLM', 'Ryanair', 'EasyJet', 'Wizz Air', 'Vueling', 'Iberia', 'Alitalia', 'Swiss International Air Lines', 'Austrian Airlines', 'Brussels Airlines', 'TAP Air Portugal', 'Scandinavian Airlines', 'Norwegian Air', 'Finnair', 'Turkish Airlines', 'Aeroflot', 'LOT Polish Airlines', 'Czech Airlines', 'Air Serbia', 'Croatia Airlines', 'Aegean Airlines', 'Blue Air', 'Pegasus Airlines',
  
  // Middle East
  'Emirates', 'Qatar Airways', 'Etihad Airways', 'Saudi Arabian Airlines', 'Kuwait Airways', 'Royal Jordanian', 'Middle East Airlines', 'Oman Air', 'Gulf Air', 'flydubai', 'Air Arabia', 'Jazeera Airways',
  
  // Asia Pacific
  'Singapore Airlines', 'Cathay Pacific', 'Japan Airlines', 'All Nippon Airways', 'Korean Air', 'Asiana Airlines', 'China Southern Airlines', 'China Eastern Airlines', 'Air China', 'Hainan Airlines', 'Spring Airlines', 'China Express Airlines', 'Thai Airways', 'Bangkok Airways', 'AirAsia', 'Malaysia Airlines', 'Garuda Indonesia', 'Lion Air', 'Cebu Pacific', 'Philippine Airlines', 'Vietnam Airlines', 'VietJet Air', 'Jetstar Airways', 'Qantas', 'Virgin Australia', 'Air New Zealand', 'Fiji Airways', 'Air India', 'IndiGo', 'SpiceJet', 'Vistara', 'GoAir', 'Air India Express', 'Jet Airways', 'Pakistan International Airlines', 'Shaheen Air', 'Sri Lankan Airlines', 'Druk Air', 'Biman Bangladesh Airlines',
  
  // Africa
  'South African Airways', 'Ethiopian Airlines', 'Kenya Airways', 'EgyptAir', 'Royal Air Maroc', 'Tunisair', 'Air Algerie', 'Libyan Airlines', 'Air Botswana', 'Air Namibia', 'RwandAir', 'Precision Air', 'Fastjet', 'Kulula', 'Mango Airlines', 'FlySafair',
  
  // South America
  'LATAM Airlines', 'Avianca', 'Copa Airlines', 'Azul Brazilian Airlines', 'GOL Linhas Aereas', 'TAM Airlines', 'Aerolineas Argentinas', 'Sky Airline', 'JetSMART', 'Viva Air', 'Wingo', 'Peruvian Airlines', 'Star Peru', 'Boliviana de Aviacion', 'Surinam Airways',
  
  // Low Cost Carriers
  'Allegiant Air', 'Sun Country Airlines', 'Breeze Airways', 'Condor', 'Eurowings', 'Transavia', 'Jet2.com', 'TUI Airways', 'Corendon Airlines', 'Sunexpress', 'Pobeda', 'S7 Airlines', 'Ural Airlines', 'Red Wings Airlines', 'Smartwings', 'Travel Service Airlines',
  
  // Cargo Airlines
  'FedEx Express', 'UPS Airlines', 'DHL Aviation', 'Atlas Air', 'Kalitta Air', 'Polar Air Cargo', 'Southern Air', 'ABX Air', 'Amerijet International', 'Cargo Three', 'Western Global Airlines'
];

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'JPY', 'CAD', 'AUD', 'INR'];

export const MEAL_TYPES: MealType[] = ['Breakfast', 'Lunch', 'Dinner'];

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: 'b7a3c3f9',
    bookingDate: '2024-07-20T10:00:00Z',
    pnr: 'WX3YZ1',
    passengerFirstName: 'John',
    passengerLastName: 'Doe',
    passengerEmail: 'john.doe@example.com',
    passengerPhone: '+1234567890',
    dob: '1985-05-15',
    passportNumber: 'A12345678',
    nationality: 'United States',
    airline: 'Delta Air Lines',
    flightNumber: 'DL456',
    departureAirport: 'JFK',
    arrivalAirport: 'LAX',
    departureDatetime: '2024-08-10T14:00:00Z',
    arrivalDatetime: '2024-08-10T17:00:00Z',
    travelClass: TravelClass.Economy,
    seatPreference: SeatPreference.Window,
    numBags: 2,
    baggageWeight: 40,
    fareAmount: 450.75,
    makeMyTripAmount: 420.00,
    excessPayAmount: 30.75,
    currency: 'USD',
    paymentStatus: PaymentStatus.Paid,
    paymentMethod: PaymentMethod.Card,
    paymentTxnId: 'txn_12345',
    agent: 'agent@example.com',
    refundable: true,
    addons: ['priority boarding'],
    remarks: 'Vegetarian meal requested.',
    status: BookingStatus.Confirmed,
    createdAt: '2024-07-20T10:00:00Z',
    updatedAt: '2024-07-20T10:00:00Z',
    updatedBy: 'agent@example.com'
  },
  {
    id: 'c8b4d4a0',
    bookingDate: '2024-07-21T11:30:00Z',
    pnr: 'AB1CD2',
    passengerFirstName: 'Jane',
    passengerLastName: 'Smith',
    passengerEmail: 'jane.smith@example.com',
    passengerPhone: '+44123456789',
    dob: '1990-02-20',
    passportNumber: 'B87654321',
    nationality: 'United Kingdom',
    airline: 'British Airways',
    flightNumber: 'BA284',
    departureAirport: 'LHR',
    arrivalAirport: 'JFK',
    departureDatetime: '2024-09-05T09:00:00Z',
    arrivalDatetime: '2024-09-05T12:00:00Z',
    travelClass: TravelClass.Business,
    seatPreference: SeatPreference.Aisle,
    numBags: 1,
    baggageWeight: 23,
    fareAmount: 2200.00,
    makeMyTripAmount: 2100.00,
    excessPayAmount: 100.00,
    currency: 'GBP',
    paymentStatus: PaymentStatus.Paid,
    paymentMethod: PaymentMethod.BankTransfer,
    paymentTxnId: 'txn_67890',
    agent: 'agent@example.com',
    refundable: false,
    addons: ['lounge access', 'extra legroom'],
    remarks: '',
    status: BookingStatus.Confirmed,
    createdAt: '2024-07-21T11:30:00Z',
    updatedAt: '2024-07-21T11:30:00Z',
    updatedBy: 'agent@example.com'
  },
  {
    id: 'd9c5e5b1',
    bookingDate: '2024-07-22T09:00:00Z',
    pnr: 'PQ7RS8',
    passengerFirstName: 'Peter',
    passengerLastName: 'Jones',
    passengerEmail: 'peter.jones@example.com',
    passengerPhone: '+1987654321',
    dob: '1978-11-30',
    passportNumber: 'C56789123',
    nationality: 'Canada',
    airline: 'United Airlines',
    flightNumber: 'UA812',
    departureAirport: 'YYZ',
    arrivalAirport: 'SFO',
    departureDatetime: '2024-08-20T18:00:00Z',
    arrivalDatetime: '2024-08-20T21:00:00Z',
    travelClass: TravelClass.PremiumEconomy,
    seatPreference: SeatPreference.NoPreference,
    numBags: 1,
    baggageWeight: 20,
    fareAmount: 950.50,
    makeMyTripAmount: 900.00,
    excessPayAmount: 50.50,
    currency: 'CAD',
    paymentStatus: PaymentStatus.Paid,
    paymentMethod: PaymentMethod.Card,
    agent: 'another_agent@example.com',
    refundable: true,
    addons: [],
    remarks: 'Needs wheelchair assistance.',
    status: BookingStatus.Confirmed,
    createdAt: '2024-07-22T09:00:00Z',
    updatedAt: '2024-07-22T09:00:00Z',
    updatedBy: 'another_agent@example.com'
  }
];
