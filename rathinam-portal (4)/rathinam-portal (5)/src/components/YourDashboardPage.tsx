
import React, { useState, useMemo } from 'react';
import { useBookings } from '../contexts/BookingContext';
import { usePassenger } from '../contexts/PassengerContext';
import { Booking, Page, PaymentStatus, TripType, BookingStatus } from '../yourTypes';
import BookingTable from '../yourComponents/common/BookingTable';
import TravelReminders from '../yourComponents/common/TravelReminders';
import TravelNotification from '../yourComponents/common/TravelNotification';

import { AIRLINES } from '../constants';
// import { updateCancellationReason } from '../services/api';
// import toast from 'react-hot-toast';

// Mock functions for now
const updateCancellationReason = async (id: string, reason: string) => {
  console.log('Update cancellation reason:', id, reason);
};

const toast = {
  success: (msg: string) => console.log('Success:', msg),
  error: (msg: string) => console.log('Error:', msg)
};

interface DashboardPageProps {
  navigate: (page: Page, booking?: Booking) => void;
}

const KpiCard: React.FC<{ title: string; value: string | number; description: string; icon: string; gradient: string; iconBg: string; onClick?: () => void }> = ({ title, value, description, icon, onClick }) => (
  <div className={`group relative overflow-hidden rounded-3xl bg-white dark:bg-black backdrop-blur-xl border-2 border-gray-200 dark:border-gray-800 shadow-lg hover:shadow-2xl transition-all duration-700 transform hover:-translate-y-3 hover:scale-105 aspect-square ${onClick ? 'cursor-pointer' : ''}`} onClick={onClick}>
    {/* Animated background gradient */}
    <div className="absolute inset-0 bg-gray-100 dark:bg-gray-900 opacity-0 group-hover:opacity-50 transition-opacity duration-500"></div>

    {/* Floating particles effect */}
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute top-4 right-4 w-2 h-2 bg-gray-400 dark:bg-gray-600 rounded-full animate-ping"></div>
      <div className="absolute bottom-6 left-6 w-1 h-1 bg-gray-500 dark:bg-gray-500 rounded-full animate-pulse delay-300"></div>
      <div className="absolute top-1/2 right-8 w-1.5 h-1.5 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce delay-500"></div>
    </div>

    <div className="relative p-6 h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <div className="relative p-3 rounded-xl bg-slate-800 dark:bg-white shadow-md group-hover:scale-110 transition-transform duration-500">
          <span className="text-2xl filter drop-shadow-lg">{icon}</span>
          <div className="absolute inset-0 rounded-xl bg-gray-200 dark:bg-gray-800 opacity-0 group-hover:opacity-20 animate-pulse"></div>
        </div>
        <div className="text-right">
          <div className="flex flex-col gap-1">
            <div className="w-12 h-0.5 bg-slate-800 dark:bg-white rounded-full"></div>
            <div className="w-8 h-0.5 bg-gray-600 dark:bg-gray-400 rounded-full"></div>
            <div className="w-6 h-0.5 bg-gray-400 dark:bg-gray-600 rounded-full"></div>
          </div>
        </div>
      </div>
      <div className="space-y-2 flex-1 flex flex-col justify-center">
        <h3 className="text-sm font-bold text-gray-600 dark:text-gray-400 uppercase tracking-widest">{title}</h3>
        <p className="text-4xl font-black text-slate-800 dark:text-white leading-none">{value}</p>
        <p className="text-gray-600 dark:text-gray-400 font-medium text-base">{description}</p>
      </div>

      {/* Glowing border effect */}
      <div className="absolute inset-0 rounded-3xl bg-gray-300 dark:bg-gray-700 opacity-0 group-hover:opacity-30 transition-opacity duration-500 -z-10 blur-xl"></div>
    </div>
  </div>
);

const DashboardPage: React.FC<DashboardPageProps> = ({ navigate }) => {
  const { bookings, loading, deleteBooking, updateBooking, setBookings, fetchBookings } = useBookings();
  const { savedPassengers, savePassengerDetails, deletePassengerDetails } = usePassenger();
  const [filters, setFilters] = useState({
    search: '',
  });
  const [showTodayModal, setShowTodayModal] = useState(false);
  const [showTicketModal, setShowTicketModal] = useState(false);
  const [showNormalTicket, setShowNormalTicket] = useState(false);
  const [showOfferTicket, setShowOfferTicket] = useState(false);
  const [showPassengersModal, setShowPassengersModal] = useState(false);
  const [isMigrating, setIsMigrating] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedPassenger, setSelectedPassenger] = useState<any>(null);
  const [boardingPassFile, setBoardingPassFile] = useState<File | null>(null);
  const [showTravelNotifications, setShowTravelNotifications] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [cancellationBooking, setCancellationBooking] = useState<Booking | null>(null);
  const [cancelReason, setCancelReason] = useState('');
  const [newFlightDate, setNewFlightDate] = useState('');
  const [newFlightTime, setNewFlightTime] = useState('');
  const [newReturnDate, setNewReturnDate] = useState('');
  const [newReturnTime, setNewReturnTime] = useState('');
  const [showCompletionTicket, setShowCompletionTicket] = useState(false);
  const [showArrivalsModal, setShowArrivalsModal] = useState(false);
  const [showPendingModal, setShowPendingModal] = useState(false);

  const allPassengers = useMemo(() => {
    const passengerMap = new Map();

    // Only add passengers from bookings if they have valid data
    bookings.forEach(booking => {
      const key = booking.passengerEmail;
      if (key && booking.passengerFirstName && !passengerMap.has(key)) {
        passengerMap.set(key, {
          passengerFirstName: booking.passengerFirstName,
          passengerLastName: booking.passengerLastName,
          passengerEmail: booking.passengerEmail,
          passengerPhone: booking.passengerPhone,
          dob: booking.dob,
          gender: booking.gender,
          passportNumber: booking.passportNumber,
          nationality: booking.nationality
        });
      }
    });

    // Only add saved passengers if they have valid data
    savedPassengers.forEach(passenger => {
      const key = passenger.passengerEmail;
      if (key && passenger.passengerFirstName && !passengerMap.has(key)) {
        passengerMap.set(key, passenger);
      }
    });

    return Array.from(passengerMap.values());
  }, [bookings, savedPassengers]);

  const migratePassengersToSupabase = async () => {
    setIsMigrating(true);
    try {
      const uniquePassengers = new Map();

      bookings.forEach(booking => {
        const key = booking.passengerEmail;
        if (!uniquePassengers.has(key)) {
          uniquePassengers.set(key, {
            passengerFirstName: booking.passengerFirstName,
            passengerLastName: booking.passengerLastName,
            passengerEmail: booking.passengerEmail,
            passengerPhone: booking.passengerPhone,
            dob: booking.dob,
            gender: booking.gender,
            passportNumber: booking.passportNumber,
            nationality: booking.nationality
          });
        }
      });

      const passengers = Array.from(uniquePassengers.values());
      for (const passenger of passengers) {
        if (passenger.passengerFirstName && passenger.passengerEmail) {
          await savePassengerDetails(passenger);
        }
      }

      toast.success(`Successfully migrated ${passengers.length} passengers to database!`);
    } catch (error) {
      console.error('Migration failed:', error);
      toast.error('Failed to migrate passengers');
    } finally {
      setIsMigrating(false);
    }
  };

  const kpiData = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);

    // Calculate total amount (Fare Amount + Excess Pay) for all bookings
    const totalAmount = bookings.reduce((sum, b) => {
      return sum + ((b.fareAmount || 0) + (b.excessPayAmount || 0));
    }, 0);

    const revenueDisplay = totalAmount > 0 ? totalAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 }) : 'No payments';

    return {
      totalBookings: bookings.length,
      bookingsToday: bookings.filter(b => b.departureDatetime && b.departureDatetime.startsWith(today)).length,
      pendingPayments: bookings.filter(b => b.paymentStatus === PaymentStatus.Pending).length,
      totalRevenue: revenueDisplay,
      totalPassengers: allPassengers.length || 0,
      arrivalsToday: bookings.filter(b => b.arrivalDatetime && b.arrivalDatetime.startsWith(today)).length
    };
  }, [bookings, allPassengers]);

  const todayDepartures = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return bookings.filter(b => b.departureDatetime && b.departureDatetime.startsWith(today));
  }, [bookings]);

  const todayArrivals = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    return bookings.filter(b => b.arrivalDatetime && b.arrivalDatetime.startsWith(today));
  }, [bookings]);

  const pendingPayments = useMemo(() => {
    return bookings.filter(b => b.status === BookingStatus.Confirmed || b.status === BookingStatus.Requested);
  }, [bookings]);

  const filteredBookings = useMemo(() => {
    return bookings
      .filter(b => {
        const searchTerm = filters.search.toLowerCase();
        return (
          b.id.toLowerCase().includes(searchTerm) ||
          `${b.passengerFirstName} ${b.passengerLastName}`.toLowerCase().includes(searchTerm) ||
          b.pnr.toLowerCase().includes(searchTerm) ||
          b.flightNumber.toLowerCase().includes(searchTerm)
        );
      })

      .slice(0, 10); // Show recent 10 on dashboard
  }, [bookings, filters]);

  const handleFilterChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-blue-50 dark:bg-slate-800 relative overflow-hidden">
      <TravelNotification bookings={bookings} />
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gray-200 dark:bg-gray-900 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-gray-100 dark:bg-gray-800 rounded-full blur-3xl opacity-20 animate-bounce"></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-gray-200 dark:bg-gray-900 rounded-full blur-3xl opacity-20 animate-pulse delay-1000"></div>
      </div>

      <div className="relative z-10 w-full px-6 py-8">
        {/* Header Section */}
        <div className="mb-12 text-center">
          <div className="inline-flex items-center justify-center w-32 h-32 bg-white rounded-full mb-6 shadow-lg border-4 border-slate-200">
            <img 
              src="/rathinam-logo.png" 
              alt="Rathinam Logo" 
              className="w-24 h-24 object-contain"
              onError={(e) => {
                // Fallback to airplane emoji if logo doesn't load
                e.currentTarget.style.display = 'none';
                e.currentTarget.nextElementSibling.style.display = 'block';
              }}
            />
            <span className="text-6xl text-slate-800" style={{ display: 'none' }}>✈️</span>
          </div>
          <h1 className="text-6xl font-black text-slate-800 mb-6 tracking-tight leading-tight">
            Rathinam Flight Ticketing
          </h1>
          <p className="text-2xl text-gray-600 font-medium">Real-time aviation operations at your fingertips</p>
          <div className="w-32 h-1 bg-slate-800 mx-auto mt-6 rounded-full"></div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
          <KpiCard
            title="Fleet Operations"
            value={kpiData.totalBookings}
            description="Active flight bookings"
            icon="🛩️"
            gradient="bg-gradient-to-br from-blue-500 to-cyan-500"
            iconBg="bg-gradient-to-br from-blue-400/20 to-cyan-400/20 text-blue-100 backdrop-blur-sm"
          />
          <KpiCard
            title="Today's Departures"
            value={kpiData.bookingsToday}
            description="Flights scheduled today"
            icon="🚀"
            gradient="bg-gradient-to-br from-emerald-500 to-teal-500"
            iconBg="bg-gradient-to-br from-emerald-400/20 to-teal-400/20 text-emerald-100 backdrop-blur-sm"
            onClick={() => setShowTodayModal(true)}
          />
          <KpiCard
            title="Today's Arrivals"
            value={kpiData.arrivalsToday}
            description="Flights arriving today"
            icon="🛬"
            gradient="bg-gradient-to-br from-cyan-500 to-blue-500"
            iconBg="bg-gradient-to-br from-cyan-400/20 to-blue-400/20 text-cyan-100 backdrop-blur-sm"
            onClick={() => setShowArrivalsModal(true)}
          />
          <KpiCard
            title="Pending Clearance"
            value={bookings.filter(b => b.status === BookingStatus.Confirmed || b.status === BookingStatus.Requested).length}
            description="Awaiting confirmation"
            icon="⚡"
            gradient="bg-gradient-to-br from-amber-500 to-orange-500"
            iconBg="bg-gradient-to-br from-amber-400/20 to-orange-400/20 text-amber-100 backdrop-blur-sm"
            onClick={() => setShowPendingModal(true)}
          />
          <KpiCard
            title="Sum of Total Amount"
            value={`₹${kpiData.totalRevenue}`}
            description="Total amt by passengers"
            icon="💰"
            gradient="bg-gradient-to-br from-purple-500 to-pink-500"
            iconBg="bg-gradient-to-br from-purple-400/20 to-pink-400/20 text-purple-100 backdrop-blur-sm"
          />
          <KpiCard
            title="Passengers"
            value={kpiData.totalPassengers}
            description="Registered passengers"
            icon="👥"
            gradient="bg-gradient-to-br from-pink-500 to-rose-500"
            iconBg="bg-gradient-to-br from-pink-400/20 to-rose-400/20 text-pink-100 backdrop-blur-sm"
            onClick={() => setShowPassengersModal(true)}
          />
        </div>

        {/* Recent Bookings Section */}
        <div className="bg-gray-50 dark:bg-gray-900 backdrop-blur-xl rounded-3xl shadow-lg border-2 border-gray-200 dark:border-gray-800 overflow-hidden">
          <div className="bg-gray-100 dark:bg-gray-800 p-8 border-b-2 border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-3 h-3 bg-gray-600 dark:bg-gray-400 rounded-full animate-pulse"></div>
                  <h3 className="text-3xl font-bold text-slate-800 dark:text-white">Live Flight Operations</h3>
                </div>
                <p className="text-lg text-gray-600 dark:text-gray-400">Real-time passenger manifest & booking status</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => navigate(Page.Reports)}
                  className="px-6 py-3 bg-slate-800 dark:bg-white text-white dark:text-slate-800 rounded-2xl hover:bg-slate-700 dark:hover:bg-gray-200 transition-all duration-300 font-semibold text-base shadow-md hover:shadow-lg transform hover:-translate-y-1"
                >
                  <span className="flex items-center gap-2">
                    Full Analytics
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                    </svg>
                  </span>
                </button>
                <button
                  onClick={() => setShowTicketModal(true)}
                  className="px-6 py-3 bg-gray-700 dark:bg-gray-300 text-white dark:text-slate-800 rounded-2xl hover:bg-gray-600 dark:hover:bg-gray-400 transition-all duration-300 font-semibold text-base shadow-md hover:shadow-lg transform hover:-translate-y-1"
                >
                  <span className="flex items-center gap-2">
                    View Tickets
                  </span>
                </button>
                <button
                  onClick={() => setShowTravelNotifications(true)}
                  className="px-6 py-3 bg-gray-600 dark:bg-gray-400 text-white dark:text-slate-800 rounded-2xl hover:bg-gray-500 dark:hover:bg-gray-500 transition-all duration-300 font-semibold text-base shadow-md hover:shadow-lg transform hover:-translate-y-1"
                >
                  <span className="flex items-center gap-2">
                    Travel Reminders
                  </span>
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="max-w-md">
              <div className="relative">
                <input
                  type="text"
                  name="search"
                  placeholder="Search flights, passengers, PNR..."
                  value={filters.search}
                  onChange={handleFilterChange}
                  className="w-full pl-12 pr-4 py-4 text-base bg-white dark:bg-slate-800 backdrop-blur-sm border-2 border-gray-300 dark:border-gray-700 rounded-2xl text-slate-800 dark:text-white placeholder-gray-500 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 dark:focus:ring-gray-600 focus:border-slate-800 dark:focus:border-white transition-all duration-300"
                />
                <div className="absolute left-4 top-4 text-gray-500 dark:text-gray-400">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-gray-300 dark:border-gray-700 border-t-slate-800 dark:border-t-white"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-2xl">✈️</span>
                  </div>
                </div>
                <span className="mt-4 text-gray-600 dark:text-gray-400 font-medium text-lg">Loading flight data...</span>
                <div className="flex gap-1 mt-2">
                  <div className="w-2 h-2 bg-gray-600 dark:bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 dark:bg-gray-500 rounded-full animate-bounce delay-100"></div>
                  <div className="w-2 h-2 bg-gray-400 dark:bg-gray-600 rounded-full animate-bounce delay-200"></div>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800 backdrop-blur-sm rounded-2xl border-2 border-gray-200 dark:border-gray-800 overflow-hidden">
                <BookingTable bookings={filteredBookings} onEdit={(booking) => navigate(Page.BookingForm, booking)} onDelete={deleteBooking} />
              </div>
            )}
          </div>
        </div>

        {/* Floating action button */}
        <div className="fixed bottom-8 right-8 z-20">
          <button
            onClick={() => navigate(Page.BookingForm)}
            className="group relative w-16 h-16 bg-slate-800 dark:bg-white rounded-full shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 hover:-translate-y-1"
          >
            <div className="absolute inset-0 bg-gray-600 dark:bg-gray-400 rounded-full blur-lg opacity-30 group-hover:opacity-50 transition-opacity"></div>
            <div className="relative flex items-center justify-center w-full h-full text-white dark:text-slate-800 text-2xl">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
          </button>
        </div>

        {/* Ticket Selection Modal */}
        {showTicketModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-md w-full">
              <div className="bg-gradient-to-r from-green-600/20 to-emerald-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-400/20 to-emerald-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">🎫</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Select Ticket Type</h3>
                      <p className="text-green-100/70">Choose the type of ticket to view</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowTicketModal(false)}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <button
                  onClick={() => {
                    setShowTicketModal(false);
                    setShowNormalTicket(true);
                  }}
                  className="w-full p-4 bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-white/20 rounded-2xl text-white hover:from-blue-500/30 hover:to-purple-500/30 transition-all duration-300 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🎟️</span>
                    <div>
                      <h4 className="font-semibold">Normal Ticket</h4>
                      <p className="text-sm text-blue-100/70">Original ticket fare with passenger details</p>
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => {
                    setShowTicketModal(false);
                    setShowOfferTicket(true);
                  }}
                  className="w-full p-4 bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-white/20 rounded-2xl text-white hover:from-orange-500/30 hover:to-red-500/30 transition-all duration-300 text-left"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🏷️</span>
                    <div>
                      <h4 className="font-semibold">Offer Ticket</h4>
                      <p className="text-sm text-orange-100/70">Special offer prices with passenger details</p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Normal Ticket Modal */}
        {showNormalTicket && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">🎟️</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Normal Tickets</h3>
                      <p className="text-blue-100/70">Original fare tickets with passenger details</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowNormalTicket(false)}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                <div className="grid gap-4">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-xl font-bold text-white mb-2">{booking.passengerFirstName} {booking.passengerLastName}</h4>
                          <p className="text-blue-100/70">PNR: {booking.pnr} | Flight: {booking.flightNumber}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-400">₹{booking.fareAmount?.toLocaleString()}</p>
                          <p className="text-sm text-blue-100/70">Ticket Fare</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-blue-100/70">From</p>
                          <p className="text-white font-semibold">{booking.departureAirport}</p>
                        </div>
                        <div>
                          <p className="text-blue-100/70">To</p>
                          <p className="text-white font-semibold">{booking.arrivalAirport}</p>
                        </div>
                        <div>
                          <p className="text-blue-100/70">Date</p>
                          <p className="text-white font-semibold">{new Date(booking.departureDatetime).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-blue-100/70">Status</p>
                          <p className="text-white font-semibold">{booking.paymentStatus}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Offer Ticket Modal */}
        {showOfferTicket && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-orange-600/20 to-red-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-400/20 to-red-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">🏷️</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Offer Tickets</h3>
                      <p className="text-orange-100/70">MakeMyTrip amounts with passenger details</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowOfferTicket(false)}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                <div className="grid gap-4">
                  {bookings.map((booking) => (
                    <div key={booking.id} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-xl font-bold text-white mb-2">{booking.passengerFirstName} {booking.passengerLastName}</h4>
                          <p className="text-orange-100/70">PNR: {booking.pnr} | Flight: {booking.flightNumber}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-orange-400">₹{booking.makeMyTripAmount?.toLocaleString()}</p>
                          <p className="text-sm text-orange-100/70">MakeMyTrip Amount</p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-orange-100/70">From</p>
                          <p className="text-white font-semibold">{booking.departureAirport}</p>
                        </div>
                        <div>
                          <p className="text-orange-100/70">To</p>
                          <p className="text-white font-semibold">{booking.arrivalAirport}</p>
                        </div>
                        <div>
                          <p className="text-orange-100/70">Date</p>
                          <p className="text-white font-semibold">{new Date(booking.departureDatetime).toLocaleDateString()}</p>
                        </div>
                        <div>
                          <p className="text-orange-100/70">Status</p>
                          <p className="text-white font-semibold">{booking.paymentStatus}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Passengers Modal */}
        {showPassengersModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-pink-600/20 to-rose-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-pink-400/20 to-rose-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">👥</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Passengers</h3>
                      <p className="text-pink-100/70">Manage registered passengers</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={migratePassengersToSupabase}
                      disabled={isMigrating}
                      className="px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-xl hover:from-purple-600 hover:to-indigo-700 transition-all duration-300 font-medium text-sm shadow-lg disabled:opacity-50"
                    >
                      {isMigrating ? '⏳ Migrating...' : '📤 Migrate to DB'}
                    </button>
                    <button
                      onClick={() => {
                        setShowPassengersModal(false);
                        navigate(Page.BookingForm);
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 font-medium text-sm shadow-lg"
                    >
                      ➕ Add New
                    </button>
                    <button
                      onClick={() => setShowPassengersModal(false)}
                      className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {allPassengers.length > 0 ? (
                  <div className="grid gap-4">
                    {allPassengers.map((passenger, index) => (
                      <div key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h4 className="text-xl font-bold text-white mb-2">{passenger.passengerFirstName} {passenger.passengerLastName}</h4>
                            <p className="text-pink-100/70">Email: {passenger.passengerEmail}</p>
                            <p className="text-pink-100/70">Phone: {passenger.passengerPhone}</p>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                setSelectedPassenger(passenger);
                                setShowProfileModal(true);
                              }}
                              className="px-3 py-2 bg-gradient-to-r from-cyan-500 to-blue-600 text-white rounded-xl hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 font-medium text-sm shadow-lg"
                            >
                              👤 Profile
                            </button>
                            <button
                              onClick={() => {
                                setShowPassengersModal(false);
                                navigate(Page.BookingForm);
                              }}
                              className="px-3 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 font-medium text-sm shadow-lg"
                            >
                              ✏️ Edit
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Are you sure you want to delete ${passenger.passengerFirstName} ${passenger.passengerLastName}?`)) {
                                  deletePassengerDetails(passenger.passengerEmail);
                                }
                              }}
                              className="px-3 py-2 bg-gradient-to-r from-red-500 to-rose-600 text-white rounded-xl hover:from-red-600 hover:to-rose-700 transition-all duration-300 font-medium text-sm shadow-lg"
                            >
                              🗑️ Delete
                            </button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-pink-100/70">DOB</p>
                            <p className="text-white font-semibold">{passenger.dob || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-pink-100/70">Gender</p>
                            <p className="text-white font-semibold">{passenger.gender || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-pink-100/70">Passport</p>
                            <p className="text-white font-semibold">{passenger.passportNumber || 'N/A'}</p>
                          </div>
                          <div>
                            <p className="text-pink-100/70">Nationality</p>
                            <p className="text-white font-semibold">{passenger.nationality || 'N/A'}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-pink-400/20 to-rose-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-4xl">👥</span>
                    </div>
                    <h4 className="text-xl font-semibold text-white mb-2">No Passengers Yet</h4>
                    <p className="text-pink-100/70">Create your first booking to add passengers.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Today's Departures Modal */}
        {showTodayModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-emerald-600/20 to-teal-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">🚀</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Today's Departures</h3>
                      <p className="text-emerald-100/70">Passengers flying today ({new Date().toLocaleDateString()})</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowTodayModal(false)}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {todayDepartures.length > 0 ? (
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                    <BookingTable bookings={todayDepartures} onEdit={(booking) => navigate(Page.BookingForm, booking)} onDelete={deleteBooking} />
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-emerald-400/20 to-teal-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-4xl">✈️</span>
                    </div>
                    <h4 className="text-xl font-semibold text-white mb-2">No Departures Today</h4>
                    <p className="text-blue-100/70">There are no flights scheduled to depart today.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Travel Notifications Modal */}
        {showTravelNotifications && (
          <TravelReminders
            bookings={bookings}
            onClose={() => setShowTravelNotifications(false)}
          />
        )}

        {/* Cancellation Reason Modal */}
        {showCancellationModal && cancellationBooking && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-md w-full mx-4">
              <div className="bg-gradient-to-r from-red-600/20 to-pink-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-400/20 to-pink-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">❌</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Cancellation Reason</h3>
                      <p className="text-red-100/70">Manage booking cancellation</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowCancellationModal(false)}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl p-4">
                  <div className="flex items-center mb-2">
                    <span className="text-red-600 mr-2">❌</span>
                    <span className="font-medium text-red-800 dark:text-red-200">Booking Cancelled</span>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                    <strong>PNR:</strong> {cancellationBooking.pnr}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    <strong>Passenger:</strong> {cancellationBooking.passengerFirstName} {cancellationBooking.passengerLastName}
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Cancellation Reason:</label>
                      <textarea
                        value={cancelReason}
                        onChange={(e) => setCancelReason(e.target.value)}
                        placeholder="Enter reason for cancellation..."
                        className="w-full px-3 py-2 border border-red-200 dark:border-red-700 rounded-lg bg-white dark:bg-slate-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-red-500/50 resize-none"
                        rows={3}
                      />
                    </div>
                    {cancellationBooking.cancellationReason && (
                      <div className="bg-white dark:bg-slate-800 border border-red-200 dark:border-red-700 rounded p-3">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Reason:</p>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {cancellationBooking.cancellationReason}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-end gap-3 p-6 pt-0">
                <button
                  onClick={() => setShowCancellationModal(false)}
                  className="px-4 py-2 bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-700 transition-all"
                >
                  Close
                </button>
                <button
                  onClick={async () => {
                    if (cancelReason.trim()) {
                      try {
                        console.log('Saving cancellation reason:', {
                          bookingId: cancellationBooking.id,
                          reason: cancelReason.trim(),
                          currentReason: cancellationBooking.cancellationReason
                        });

                        await updateCancellationReason(cancellationBooking.id, cancelReason.trim());
                        await fetchBookings();
                        setShowCancellationModal(false);
                        setCancelReason('');
                        toast.success('Cancellation reason saved successfully!');
                      } catch (error) {
                        console.error('Error saving cancellation reason:', error);
                        toast.error('Failed to save cancellation reason');
                      }
                    }
                  }}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-all disabled:opacity-50"
                  disabled={!cancelReason.trim()}
                >
                  Save Reason
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Reschedule Modal */}
        {showRescheduleModal && selectedPassenger && (() => {
          const connectedBookings = bookings.filter(b => b.passengerEmail === selectedPassenger.passengerEmail);
          const tripTypes = [...new Set(connectedBookings.map(b => b.tripType))];
          const hasRoundTrip = tripTypes.includes('Round Trip');
          const hasMultiCity = tripTypes.includes('Multi City');

          return (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
              <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="bg-gradient-to-r from-orange-600/20 to-yellow-600/20 p-6 border-b border-white/10">
                  <h3 className="text-2xl font-bold text-white">Reschedule Flights</h3>
                  <p className="text-orange-100/70">Update {connectedBookings.length} connected ticket(s) for {selectedPassenger.passengerFirstName}</p>
                  <div className="flex gap-2 mt-2">
                    {tripTypes.map(type => (
                      <span key={type} className="px-2 py-1 bg-orange-500/30 rounded-lg text-xs text-orange-100">
                        {type}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-6 space-y-6">

                  {/* Outbound Flight */}
                  <div className="bg-white/5 rounded-xl p-4 space-y-3">
                    <h4 className="text-white font-semibold flex items-center gap-2">
                      <span className="text-xl">🛫</span> Outbound Flight
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-white text-sm mb-2 block">Departure Date</label>
                        <input
                          type="date"
                          value={newFlightDate}
                          onChange={(e) => setNewFlightDate(e.target.value)}
                          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm"
                        />
                      </div>
                      <div>
                        <label className="text-white text-sm mb-2 block">Departure Time</label>
                        <input
                          type="time"
                          value={newFlightTime}
                          onChange={(e) => setNewFlightTime(e.target.value)}
                          className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Return Flight - Only for Round Trip */}
                  {hasRoundTrip && (
                    <div className="bg-white/5 rounded-xl p-4 space-y-3">
                      <h4 className="text-white font-semibold flex items-center gap-2">
                        <span className="text-xl">🛬</span> Return Flight
                      </h4>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-white text-sm mb-2 block">Return Date</label>
                          <input
                            type="date"
                            value={newReturnDate}
                            onChange={(e) => setNewReturnDate(e.target.value)}
                            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm"
                          />
                        </div>
                        <div>
                          <label className="text-white text-sm mb-2 block">Return Time</label>
                          <input
                            type="time"
                            value={newReturnTime}
                            onChange={(e) => setNewReturnTime(e.target.value)}
                            className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Multi-City Notice */}
                  {hasMultiCity && (
                    <div className="bg-purple-500/20 border border-purple-500/30 rounded-xl p-4">
                      <p className="text-purple-100 text-sm flex items-center gap-2">
                        <span className="text-lg">🌍</span>
                        Multi-city bookings detected. All segments will be rescheduled proportionally.
                      </p>
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={async () => {
                        if (!newFlightDate || !newFlightTime) {
                          toast.error('Please select outbound date and time');
                          return;
                        }
                        if (hasRoundTrip && (!newReturnDate || !newReturnTime)) {
                          toast.error('Please select return date and time for round trip');
                          return;
                        }

                        try {
                          for (const booking of connectedBookings) {
                            let updatedBooking;

                            if (booking.tripType === 'Round Trip') {
                              // For round trip, check if it's outbound or return based on route
                              const isOutbound = booking.departureAirport < booking.arrivalAirport; // Simple logic
                              if (isOutbound) {
                                const newDepartureDateTime = `${newFlightDate}T${newFlightTime}:00`;
                                const newArrivalDateTime = new Date(new Date(newDepartureDateTime).getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 19);
                                updatedBooking = {
                                  ...booking,
                                  departureDatetime: newDepartureDateTime,
                                  arrivalDatetime: newArrivalDateTime
                                };
                              } else {
                                const newDepartureDateTime = `${newReturnDate}T${newReturnTime}:00`;
                                const newArrivalDateTime = new Date(new Date(newDepartureDateTime).getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 19);
                                updatedBooking = {
                                  ...booking,
                                  departureDatetime: newDepartureDateTime,
                                  arrivalDatetime: newArrivalDateTime
                                };
                              }
                            } else {
                              // For one-way and multi-city, use outbound timing
                              const newDepartureDateTime = `${newFlightDate}T${newFlightTime}:00`;
                              const newArrivalDateTime = new Date(new Date(newDepartureDateTime).getTime() + 2 * 60 * 60 * 1000).toISOString().slice(0, 19);
                              updatedBooking = {
                                ...booking,
                                departureDatetime: newDepartureDateTime,
                                arrivalDatetime: newArrivalDateTime
                              };
                            }

                            await updateCancellationReason(booking.id, cancelReason.trim());
                          }

                          await fetchBookings();

                          for (const booking of connectedBookings) {
                          }

                          toast.success(`Successfully rescheduled ${connectedBookings.length} connected ticket(s)!`);
                          setShowRescheduleModal(false);
                          setNewFlightDate('');
                          setNewFlightTime('');
                          setNewReturnDate('');
                          setNewReturnTime('');
                        } catch (error) {
                          toast.error('Failed to reschedule flights');
                        }
                      }}
                      className="flex-1 px-4 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition-all font-medium"
                    >
                      Reschedule All Flights
                    </button>
                    <button
                      onClick={() => {
                        setShowRescheduleModal(false);
                        setNewFlightDate('');
                        setNewFlightTime('');
                        setNewReturnDate('');
                        setNewReturnTime('');
                      }}
                      className="flex-1 px-4 py-3 bg-gray-500 text-white rounded-xl hover:bg-gray-600 transition-all font-medium"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* Cancel Modal */}
        {showCancelModal && selectedPassenger && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-[60] p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-md w-full">
              <div className="bg-gradient-to-r from-red-600/20 to-pink-600/20 p-6 border-b border-white/10">
                <h3 className="text-2xl font-bold text-white">Enter</h3>
                <p className="text-red-100/70">Cancel all connected tickets for {selectedPassenger.passengerFirstName}</p>
                <div className="bg-red-500/20 border border-red-500/30 rounded-xl p-3 mt-3">
                  <p className="text-red-100 text-sm">
                    ⚠️ This will cancel {bookings.filter(b => b.passengerEmail === selectedPassenger.passengerEmail).length} connected booking(s)
                  </p>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="text-white text-sm mb-2 block">Cancellation Reason</label>
                  <textarea
                    value={cancelReason}
                    onChange={(e) => setCancelReason(e.target.value)}
                    placeholder="Please explain why you want to cancel these bookings..."
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl text-white placeholder-white/50 h-24 resize-none"
                  />
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={async () => {
                      if (!cancelReason.trim()) {
                        toast.error('Please provide a cancellation reason');
                        return;
                      }

                      const connectedBookings = bookings.filter(b => b.passengerEmail === selectedPassenger.passengerEmail);

                      try {
                        for (const booking of connectedBookings) {
                          const updatedBooking = {
                            ...booking,
                            status: BookingStatus.Cancelled,
                            cancellationReason: cancelReason.trim()
                          };
                          await updateBooking(updatedBooking);
                        }

                        toast.success(`Successfully cancelled ${connectedBookings.length} connected booking(s)!`);
                        setShowCancelModal(false);
                        setShowProfileModal(false);
                        setCancelReason('');
                      } catch (error) {
                        toast.error('Failed to cancel bookings');
                      }
                    }}
                    className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-all"
                  >
                    Keep Bookings
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Completion Ticket Modal */}
        {showCompletionTicket && selectedPassenger && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70] p-4">
            <div className="bg-gradient-to-br from-green-900/90 to-emerald-900/90 backdrop-blur-xl border-2 border-green-500/50 rounded-3xl shadow-2xl max-w-2xl w-full p-8 transform scale-110">
              <div className="text-center mb-8">
                <div className="w-24 h-24 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-6xl">🎫</span>
                </div>
                <h2 className="text-4xl font-bold text-white mb-2">Journey Complete!</h2>
                <p className="text-green-100/80 text-xl">Thank you for traveling with us</p>
              </div>

              <div className="bg-white/10 rounded-2xl p-6 mb-6">
                <div className="grid grid-cols-2 gap-6 text-center">
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">{selectedPassenger.passengerFirstName} {selectedPassenger.passengerLastName}</h3>
                    <p className="text-green-100/70">Passenger Name</p>
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-white mb-2">✅ COMPLETED</h3>
                    <p className="text-green-100/70">Travel Status</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center justify-center">
                    <div className="text-center">
                      <p className="text-2xl font-bold text-white">{selectedPassenger.booking?.departureAirport || 'N/A'}</p>
                      <p className="text-green-100/70">Departure</p>
                    </div>
                    <div className="flex items-center mx-8">
                      <div className="w-16 h-1 bg-gradient-to-r from-green-400 to-emerald-400"></div>
                      <span className="text-4xl mx-4">✈️</span>
                      <div className="w-16 h-1 bg-gradient-to-r from-emerald-400 to-green-400"></div>
                    </div>
                    <div className="text-center">
                      <p className="text-2xl font-bold text-white">{selectedPassenger.booking?.arrivalAirport || 'N/A'}</p>
                      <p className="text-green-100/70">Arrival</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6 text-center">
                    <div className="bg-white/10 rounded-xl p-4">
                      <p className="text-green-100/70 text-sm">Departure Time</p>
                      <p className="text-white font-bold">{selectedPassenger.booking?.departureDatetime ? new Date(selectedPassenger.booking.departureDatetime).toLocaleString() : 'N/A'}</p>
                    </div>
                    <div className="bg-white/10 rounded-xl p-4">
                      <p className="text-green-100/70 text-sm">Arrival Time</p>
                      <p className="text-white font-bold">{selectedPassenger.booking?.arrivalDatetime ? new Date(selectedPassenger.booking.arrivalDatetime).toLocaleString() : 'N/A'}</p>
                    </div>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-green-100/80 text-lg">Safe travels and thank you for choosing our airline!</p>
                </div>
              </div>

              <div className="text-center">
                <button
                  onClick={() => setShowCompletionTicket(false)}
                  className="px-8 py-4 bg-green-500 text-white rounded-2xl hover:bg-green-600 transition-all font-semibold text-lg"
                >
                  Close Ticket
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Today's Arrivals Modal */}
        {showArrivalsModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">🛬</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Today's Arrivals</h3>
                      <p className="text-cyan-100/70">Passengers arriving today ({new Date().toLocaleDateString()})</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowArrivalsModal(false)}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {todayArrivals.length > 0 ? (
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                    <BookingTable bookings={todayArrivals} onEdit={(booking) => navigate(Page.BookingForm, booking)} onDelete={deleteBooking} />
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-4xl">🛬</span>
                    </div>
                    <h4 className="text-xl font-semibold text-white mb-2">No Arrivals Today</h4>
                    <p className="text-blue-100/70">There are no flights scheduled to arrive today.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Pending Clearance Modal */}
        {showPendingModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-amber-600/20 to-orange-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400/20 to-orange-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">⚡</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">Pending Clearance</h3>
                      <p className="text-amber-100/70">Passengers with confirmed or requested bookings</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowPendingModal(false)}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh]">
                {pendingPayments.length > 0 ? (
                  <div className="bg-white/5 backdrop-blur-sm rounded-2xl border border-white/10 overflow-hidden">
                    <BookingTable bookings={pendingPayments} onEdit={(booking) => navigate(Page.BookingForm, booking)} onDelete={deleteBooking} />
                  </div>
                ) : (
                  <div className="text-center py-16">
                    <div className="w-20 h-20 bg-gradient-to-br from-amber-400/20 to-orange-400/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-4xl">⚡</span>
                    </div>
                    <h4 className="text-xl font-semibold text-white mb-2">No Pending Clearances</h4>
                    <p className="text-blue-100/70">There are no confirmed or requested bookings at this time.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Passenger Profile Modal */}
        {showProfileModal && selectedPassenger && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
              <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 p-6 border-b border-white/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-400/20 to-blue-400/20 rounded-2xl flex items-center justify-center">
                      <span className="text-2xl">👤</span>
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-white">{selectedPassenger.passengerFirstName} {selectedPassenger.passengerLastName}</h3>
                      <p className="text-cyan-100/70">Passenger Profile & Flight Management</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setShowProfileModal(false);
                      setSelectedPassenger(null);
                    }}
                    className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white transition-all"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6">
                {/* Passenger Info */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <span className="text-xl mr-2">💼</span>
                    Personal Information
                  </h4>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-cyan-100/70">Email</p>
                      <p className="text-white font-semibold">{selectedPassenger.passengerEmail}</p>
                    </div>
                    <div>
                      <p className="text-cyan-100/70">Phone</p>
                      <p className="text-white font-semibold">{selectedPassenger.passengerPhone || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-cyan-100/70">DOB</p>
                      <p className="text-white font-semibold">{selectedPassenger.dob || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-cyan-100/70">Gender</p>
                      <p className="text-white font-semibold">{selectedPassenger.gender || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-cyan-100/70">Passport</p>
                      <p className="text-white font-semibold">{selectedPassenger.passportNumber || 'N/A'}</p>
                    </div>
                    <div>
                      <p className="text-cyan-100/70">Nationality</p>
                      <p className="text-white font-semibold">{selectedPassenger.nationality || 'N/A'}</p>
                    </div>
                  </div>
                </div>

                {/* Boarding Pass Upload */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <span className="text-xl mr-2">🎟️</span>
                    Boarding Pass
                  </h4>
                  <div className="space-y-4">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setBoardingPassFile(e.target.files?.[0] || null)}
                      className="w-full px-4 py-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-cyan-500 file:text-white hover:file:bg-cyan-600 transition-all"
                    />
                    {boardingPassFile && (
                      <div className="flex items-center gap-3 p-3 bg-cyan-500/20 rounded-xl">
                        <span className="text-cyan-400">📄</span>
                        <div>
                          <p className="text-white font-medium">{boardingPassFile.name}</p>
                          <p className="text-cyan-100/70 text-sm">{(boardingPassFile.size / 1024 / 1024).toFixed(2)} MB</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Flight Notifications */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <span className="text-xl mr-2">🔔</span>
                    Flight Notifications
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-yellow-500/20 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="text-yellow-400">⚠️</span>
                        <div>
                          <p className="text-white font-medium">Departure Reminder</p>
                          <p className="text-yellow-100/70 text-sm">Flight departs in 2 hours - Please arrive at airport</p>
                        </div>
                      </div>
                      <span className="text-xs text-yellow-200 bg-yellow-500/30 px-2 py-1 rounded-full">Active</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-blue-500/20 rounded-xl">
                      <div className="flex items-center gap-3">
                        <span className="text-blue-400">ℹ️</span>
                        <div>
                          <p className="text-white font-medium">Check-in Available</p>
                          <p className="text-blue-100/70 text-sm">Online check-in is now open for your flight</p>
                        </div>
                      </div>
                      <span className="text-xs text-blue-200 bg-blue-500/30 px-2 py-1 rounded-full">New</span>
                    </div>
                  </div>
                </div>

                {/* Flight Status Management */}
                <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6">
                  <h4 className="text-lg font-semibold text-white mb-4 flex items-center">
                    <span className="text-xl mr-2">✈️</span>
                    Flight Status & Actions
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => setSelectedPassenger({ ...selectedPassenger, status: 'traveling' })}
                      className={`p-4 border rounded-xl text-white transition-all ${selectedPassenger?.status === 'traveling'
                        ? 'bg-green-500/40 border-green-500/60'
                        : 'bg-green-500/20 border-green-500/30 hover:bg-green-500/30'
                        }`}>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{selectedPassenger?.status === 'traveling' ? '✅' : '🛩️'}</span>
                        <div className="text-left">
                          <p className="font-semibold">Traveling</p>
                          <p className="text-sm text-green-100/70">Mark as currently traveling</p>
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => {
                        const passengerBooking = bookings.find(b => b.passengerEmail === selectedPassenger.passengerEmail);
                        if (passengerBooking) {
                          setSelectedPassenger({ ...selectedPassenger, status: 'completed', booking: passengerBooking });
                          setShowCompletionTicket(true);
                        }
                      }}
                      className={`p-4 border rounded-xl text-white transition-all ${selectedPassenger?.status === 'completed'
                        ? 'bg-blue-500/40 border-blue-500/60'
                        : 'bg-blue-500/20 border-blue-500/30 hover:bg-blue-500/30'
                        }`}>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{selectedPassenger?.status === 'completed' ? '✅' : '✅'}</span>
                        <div className="text-left">
                          <p className="font-semibold">Travel Complete</p>
                          <p className="text-sm text-blue-100/70">Mark journey as completed</p>
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => setShowRescheduleModal(true)}
                      className="p-4 bg-orange-500/20 border border-orange-500/30 rounded-xl text-white hover:bg-orange-500/30 transition-all">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">🔄</span>
                        <div className="text-left">
                          <p className="font-semibold">Reschedule</p>
                          <p className="text-sm text-orange-100/70">Change flight date/time</p>
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => setShowCancelModal(true)}
                      className="p-4 bg-red-500/20 border border-red-500/30 rounded-xl text-white hover:bg-red-500/30 transition-all">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">❌</span>
                        <div className="text-left">
                          <p className="font-semibold">Cancel All</p>
                          <p className="text-sm text-red-100/70">Cancel all connected bookings</p>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
