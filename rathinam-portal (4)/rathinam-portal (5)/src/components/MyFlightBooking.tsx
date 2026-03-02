import React, { useState, useMemo } from 'react';
import { AirplaneIcon, UsersIcon, CalendarDaysIcon, ClockIcon, ChartPieIcon, TicketIcon, BellIcon, DownloadIcon, PlusIcon } from './icons';

// Types from your system
enum PaymentStatus {
  Pending = 'Pending',
  Paid = 'Paid',
  Refunded = 'Refunded',
}

enum TravelClass {
  Economy = 'Economy',
  PremiumEconomy = 'Premium Economy',
  Business = 'Business',
  First = 'First',
}

enum TripType {
  OneWay = 'One Way',
  RoundTrip = 'Round Trip',
  MultiCity = 'Multi City',
}

enum BookingStatus {
  Draft = 'Draft',
  Confirmed = 'Confirmed',
  Cancelled = 'Cancelled',
  Completed = 'Completed',
  Requested = 'Requested',
}

interface Booking {
  id: string;
  bookingDate: string;
  pnr: string;
  tripType: TripType;
  passengerFirstName: string;
  passengerLastName: string;
  passengerEmail: string;
  passengerPhone: string;
  airline: string;
  flightNumber: string;
  departureAirport: string;
  arrivalAirport: string;
  departureDatetime: string;
  arrivalDatetime: string;
  travelClass: TravelClass;
  fareAmount: number;
  makeMyTripAmount: number;
  excessPayAmount: number;
  paymentStatus: PaymentStatus;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

interface FlightStats {
  totalActiveBookings: number;
  todayDepartures: number;
  todayArrivals: number;
  pendingClearance: number;
  totalAmount: number;
  totalPassengers: number;
}

interface MyFlightBookingProps {
  onNavigate?: (view: string) => void;
}

const MyFlightBooking: React.FC<MyFlightBookingProps> = ({ onNavigate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'form'>('dashboard');

  // Mock data - replace with your actual data
  const [bookings] = useState<Booking[]>([
    {
      id: '1',
      bookingDate: '2024-01-10',
      pnr: 'PNR123456',
      tripType: TripType.OneWay,
      passengerFirstName: 'John',
      passengerLastName: 'Doe',
      passengerEmail: 'john@rathinam.com',
      passengerPhone: '+91 9876543210',
      airline: 'Air India',
      flightNumber: 'AI101',
      departureAirport: 'Chennai',
      arrivalAirport: 'Mumbai',
      departureDatetime: '2024-01-15T08:00:00',
      arrivalDatetime: '2024-01-15T10:30:00',
      travelClass: TravelClass.Economy,
      fareAmount: 5500,
      makeMyTripAmount: 6000,
      excessPayAmount: 500,
      paymentStatus: PaymentStatus.Paid,
      status: BookingStatus.Confirmed,
      createdAt: '2024-01-10T10:00:00',
      updatedAt: '2024-01-10T10:00:00'
    },
    {
      id: '2',
      bookingDate: '2024-01-12',
      pnr: 'PNR789012',
      tripType: TripType.RoundTrip,
      passengerFirstName: 'Jane',
      passengerLastName: 'Smith',
      passengerEmail: 'jane@rathinam.com',
      passengerPhone: '+91 9876543211',
      airline: 'IndiGo',
      flightNumber: '6E301',
      departureAirport: 'Delhi',
      arrivalAirport: 'Bangalore',
      departureDatetime: '2024-01-16T14:15:00',
      arrivalDatetime: '2024-01-16T17:00:00',
      travelClass: TravelClass.Business,
      fareAmount: 12000,
      makeMyTripAmount: 13000,
      excessPayAmount: 1000,
      paymentStatus: PaymentStatus.Pending,
      status: BookingStatus.Requested,
      createdAt: '2024-01-12T15:00:00',
      updatedAt: '2024-01-12T15:00:00'
    }
  ]);

  const stats: FlightStats = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return {
      totalActiveBookings: bookings.length,
      todayDepartures: bookings.filter(b => b.departureDatetime.startsWith(today)).length,
      todayArrivals: bookings.filter(b => b.arrivalDatetime.startsWith(today)).length,
      pendingClearance: bookings.filter(b => b.status === BookingStatus.Requested).length,
      totalAmount: bookings.reduce((sum, b) => sum + b.fareAmount + b.excessPayAmount, 0),
      totalPassengers: new Set(bookings.map(b => b.passengerEmail)).size
    };
  }, [bookings]);

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.passengerFirstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        booking.passengerLastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        booking.pnr.toLowerCase().includes(searchTerm.toLowerCase()) ||
                        booking.flightNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || booking.status.toLowerCase() === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string; onClick?: () => void }> = 
    ({ title, value, icon, color, onClick }) => (
    <div 
      className={`bg-gradient-to-br ${color} p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:scale-105`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/80 text-sm font-medium">{title}</p>
          <p className="text-white text-2xl font-bold mt-1">{value}</p>
        </div>
        <div className="text-white/80">
          {icon}
        </div>
      </div>
    </div>
  );

  const getStatusColor = (status: BookingStatus) => {
    switch (status) {
      case BookingStatus.Requested: return 'bg-yellow-100 text-yellow-800';
      case BookingStatus.Confirmed: return 'bg-green-100 text-green-800';
      case BookingStatus.Cancelled: return 'bg-red-100 text-red-800';
      case BookingStatus.Completed: return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (activeTab === 'dashboard') {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Flight Booking Management</h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">Manage corporate flight bookings and travel requests</p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={() => setActiveTab('bookings')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <ChartPieIcon className="w-5 h-5" />
              View All Bookings
            </button>
            <button
              onClick={() => setActiveTab('form')}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
            >
              <PlusIcon className="w-5 h-5" />
              New Booking
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatCard
            title="Fleet Operations"
            value={stats.totalActiveBookings}
            icon={<AirplaneIcon className="w-8 h-8" />}
            color="from-blue-500 to-blue-600"
          />
          <StatCard
            title="Today's Departures"
            value={stats.todayDepartures}
            icon={<CalendarDaysIcon className="w-8 h-8" />}
            color="from-green-500 to-green-600"
          />
          <StatCard
            title="Today's Arrivals"
            value={stats.todayArrivals}
            icon={<CalendarDaysIcon className="w-8 h-8" />}
            color="from-purple-500 to-purple-600"
          />
          <StatCard
            title="Pending Clearance"
            value={stats.pendingClearance}
            icon={<ClockIcon className="w-8 h-8" />}
            color="from-orange-500 to-orange-600"
          />
          <StatCard
            title="Total Amount"
            value={`₹${(stats.totalAmount / 100000).toFixed(1)}L`}
            icon={<ChartPieIcon className="w-8 h-8" />}
            color="from-indigo-500 to-indigo-600"
          />
          <StatCard
            title="Passengers"
            value={stats.totalPassengers}
            icon={<UsersIcon className="w-8 h-8" />}
            color="from-pink-500 to-pink-600"
          />
        </div>

        {/* Recent Bookings */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Recent Bookings</h3>
            <button
              onClick={() => setActiveTab('bookings')}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              View All →
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">PNR</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Passenger</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Route</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Date</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Amount</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredBookings.slice(0, 5).map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-4">
                      <p className="font-medium text-gray-900 dark:text-white">{booking.pnr}</p>
                      <p className="text-sm text-gray-500">{booking.flightNumber}</p>
                    </td>
                    <td className="py-4">
                      <p className="font-medium text-gray-900 dark:text-white">{booking.passengerFirstName} {booking.passengerLastName}</p>
                      <p className="text-sm text-gray-500">{booking.passengerEmail}</p>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 dark:text-white">{booking.departureAirport}</span>
                        <AirplaneIcon className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900 dark:text-white">{booking.arrivalAirport}</span>
                      </div>
                      <p className="text-sm text-gray-500 capitalize">{booking.tripType}</p>
                    </td>
                    <td className="py-4">
                      <p className="text-gray-900 dark:text-white">{new Date(booking.departureDatetime).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-500">{new Date(booking.departureDatetime).toLocaleTimeString()}</p>
                    </td>
                    <td className="py-4">
                      <span className="font-medium text-gray-900 dark:text-white">₹{booking.fareAmount.toLocaleString()}</span>
                    </td>
                    <td className="py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'bookings') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <button
              onClick={() => setActiveTab('dashboard')}
              className="text-blue-600 hover:text-blue-700 font-medium mb-2"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">All Flight Bookings</h1>
          </div>
          <button
            onClick={() => setActiveTab('form')}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center gap-2"
          >
            <PlusIcon className="w-5 h-5" />
            New Booking
          </button>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Search by PNR, Passenger Name, or Flight Number..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Status</option>
              <option value="requested">Requested</option>
              <option value="confirmed">Confirmed</option>
              <option value="cancelled">Cancelled</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">PNR</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Passenger</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Route</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Date</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Class</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Amount</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Status</th>
                  <th className="pb-3 font-semibold text-gray-900 dark:text-white">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {filteredBookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="py-4">
                      <p className="font-medium text-gray-900 dark:text-white">{booking.pnr}</p>
                      <p className="text-sm text-gray-500">{booking.flightNumber}</p>
                    </td>
                    <td className="py-4">
                      <p className="font-medium text-gray-900 dark:text-white">{booking.passengerFirstName} {booking.passengerLastName}</p>
                      <p className="text-sm text-gray-500">{booking.passengerEmail}</p>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-gray-900 dark:text-white">{booking.departureAirport}</span>
                        <AirplaneIcon className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900 dark:text-white">{booking.arrivalAirport}</span>
                      </div>
                      <p className="text-sm text-gray-500 capitalize">{booking.tripType}</p>
                    </td>
                    <td className="py-4">
                      <p className="text-gray-900 dark:text-white">{new Date(booking.departureDatetime).toLocaleDateString()}</p>
                      <p className="text-sm text-gray-500">{new Date(booking.departureDatetime).toLocaleTimeString()}</p>
                    </td>
                    <td className="py-4">
                      <span className="capitalize text-gray-900 dark:text-white">{booking.travelClass}</span>
                    </td>
                    <td className="py-4">
                      <span className="font-medium text-gray-900 dark:text-white">₹{booking.fareAmount.toLocaleString()}</span>
                    </td>
                    <td className="py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium capitalize ${getStatusColor(booking.status)}`}>
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-4">
                      <div className="flex space-x-2">
                        <button className="px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition">
                          Edit
                        </button>
                        <button className="px-3 py-1 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition">
                          View
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'form') {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <button
              onClick={() => setActiveTab('dashboard')}
              className="text-blue-600 hover:text-blue-700 font-medium mb-2"
            >
              ← Back to Dashboard
            </button>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">New Flight Booking</h1>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6">
          <div className="text-center py-12">
            <AirplaneIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Booking Form</h3>
            <p className="text-gray-600 dark:text-gray-400">Your comprehensive booking form will be integrated here</p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export default MyFlightBooking;