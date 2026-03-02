import React, { useState } from 'react';
import { ArrowLeftIcon, AirplaneIcon, UsersIcon, CalendarDaysIcon } from './icons';

interface Flight {
    id: string;
    flightNumber: string;
    airline: string;
    from: string;
    to: string;
    departure: string;
    arrival: string;
    price: number;
    seats: number;
    duration: string;
    aircraft: string;
}

interface Passenger {
    id: string;
    title: string;
    firstName: string;
    lastName: string;
    dateOfBirth: string;
    nationality: string;
    passportNumber?: string;
    seatPreference: string;
}

interface Booking {
    id: string;
    flightId: string;
    passengers: Passenger[];
    contactEmail: string;
    contactPhone: string;
    totalAmount: number;
    bookingDate: Date;
    status: 'confirmed' | 'pending' | 'cancelled';
    pnr: string;
    paymentStatus: 'paid' | 'pending' | 'failed';
}

const FlightBooking: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'search' | 'bookings' | 'new-booking'>('search');
    const [searchForm, setSearchForm] = useState({
        from: '',
        to: '',
        departure: '',
        return: '',
        passengers: 1,
        tripType: 'one-way'
    });
    const [selectedFlight, setSelectedFlight] = useState<Flight | null>(null);
    const [passengers, setPassengers] = useState<Passenger[]>([]);
    const [contactInfo, setContactInfo] = useState({ email: '', phone: '' });
    const [flights] = useState<Flight[]>([
        {
            id: '1',
            flightNumber: 'AI101',
            airline: 'Air India',
            from: 'Chennai',
            to: 'Mumbai',
            departure: '08:00',
            arrival: '10:30',
            price: 5500,
            seats: 45,
            duration: '2h 30m',
            aircraft: 'Boeing 737'
        },
        {
            id: '2',
            flightNumber: 'SG205',
            airline: 'SpiceJet',
            from: 'Chennai',
            to: 'Delhi',
            departure: '14:15',
            arrival: '17:00',
            price: 7200,
            seats: 32,
            duration: '2h 45m',
            aircraft: 'Airbus A320'
        },
        {
            id: '3',
            flightNumber: '6E301',
            airline: 'IndiGo',
            from: 'Mumbai',
            to: 'Bangalore',
            departure: '11:45',
            arrival: '13:15',
            price: 4800,
            seats: 28,
            duration: '1h 30m',
            aircraft: 'Airbus A320neo'
        },
        // Add your custom flights here
        {
            id: '4',
            flightNumber: 'UK955',
            airline: 'Vistara',
            from: 'Delhi',
            to: 'Chennai',
            departure: '06:30',
            arrival: '09:15',
            price: 6800,
            seats: 22,
            duration: '2h 45m',
            aircraft: 'Airbus A321'
        }
    ]);
    const [bookings, setBookings] = useState<Booking[]>([]);

    const handleSearch = () => {
        console.log('Searching flights:', searchForm);
    };

    const handleBookFlight = (flight: Flight) => {
        setSelectedFlight(flight);
        const passengerList: Passenger[] = [];
        for (let i = 0; i < searchForm.passengers; i++) {
            passengerList.push({
                id: `p${i + 1}`,
                title: 'Mr',
                firstName: '',
                lastName: '',
                dateOfBirth: '',
                nationality: 'Indian',
                passportNumber: '',
                seatPreference: 'Window'
            });
        }
        setPassengers(passengerList);
        setActiveTab('new-booking');
    };

    const handleConfirmBooking = () => {
        if (selectedFlight && passengers.length > 0 && contactInfo.email) {
            const newBooking: Booking = {
                id: `BK${Date.now()}`,
                flightId: selectedFlight.id,
                passengers,
                contactEmail: contactInfo.email,
                contactPhone: contactInfo.phone,
                totalAmount: selectedFlight.price * passengers.length,
                bookingDate: new Date(),
                status: 'confirmed',
                pnr: `PNR${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
                paymentStatus: 'paid'
            };
            setBookings(prev => [...prev, newBooking]);
            setSelectedFlight(null);
            setPassengers([]);
            setContactInfo({ email: '', phone: '' });
            setActiveTab('bookings');
            alert('Booking confirmed successfully!');
        }
    };

    const updatePassenger = (index: number, field: keyof Passenger, value: string) => {
        setPassengers(prev => prev.map((p, i) => i === index ? { ...p, [field]: value } : p));
    };

    return (
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="flex space-x-8 px-6">
                        <button
                            onClick={() => setActiveTab('search')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'search'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Search Flights
                        </button>
                        <button
                            onClick={() => setActiveTab('bookings')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm ${
                                activeTab === 'bookings'
                                    ? 'border-blue-500 text-blue-600'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            My Bookings ({bookings.length})
                        </button>
                        {activeTab === 'new-booking' && (
                            <button
                                className="py-4 px-1 border-b-2 border-blue-500 text-blue-600 font-medium text-sm"
                            >
                                New Booking
                            </button>
                        )}
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'search' && (
                        <div className="space-y-6">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                Flight Search
                            </h1>
                            
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        From
                                    </label>
                                    <select
                                        value={searchForm.from}
                                        onChange={(e) => setSearchForm(prev => ({ ...prev, from: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select City</option>
                                        <option value="Chennai">Chennai</option>
                                        <option value="Mumbai">Mumbai</option>
                                        <option value="Delhi">Delhi</option>
                                        <option value="Bangalore">Bangalore</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        To
                                    </label>
                                    <select
                                        value={searchForm.to}
                                        onChange={(e) => setSearchForm(prev => ({ ...prev, to: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="">Select City</option>
                                        <option value="Chennai">Chennai</option>
                                        <option value="Mumbai">Mumbai</option>
                                        <option value="Delhi">Delhi</option>
                                        <option value="Bangalore">Bangalore</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Departure
                                    </label>
                                    <input
                                        type="date"
                                        value={searchForm.departure}
                                        onChange={(e) => setSearchForm(prev => ({ ...prev, departure: e.target.value }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Passengers
                                    </label>
                                    <select
                                        value={searchForm.passengers}
                                        onChange={(e) => setSearchForm(prev => ({ ...prev, passengers: parseInt(e.target.value) }))}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    >
                                        {[1,2,3,4,5,6].map(num => (
                                            <option key={num} value={num}>{num}</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex items-end">
                                    <button
                                        onClick={handleSearch}
                                        className="w-full bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 transition"
                                    >
                                        Search
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-4">
                                {flights.map(flight => (
                                    <div key={flight.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                                        <div className="flex justify-between items-center">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-4 mb-2">
                                                    <AirplaneIcon className="w-6 h-6 text-blue-600" />
                                                    <div>
                                                        <h3 className="font-semibold text-lg">{flight.airline}</h3>
                                                        <p className="text-gray-600 dark:text-gray-400">{flight.flightNumber} • {flight.aircraft}</p>
                                                    </div>
                                                </div>
                                                <div className="grid grid-cols-3 gap-4 text-center">
                                                    <div>
                                                        <p className="font-medium text-lg">{flight.departure}</p>
                                                        <p className="text-sm text-gray-500">{flight.from}</p>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm text-gray-500">{flight.duration}</p>
                                                        <div className="flex items-center justify-center">
                                                            <div className="w-8 h-px bg-gray-300"></div>
                                                            <AirplaneIcon className="w-4 h-4 mx-2 text-gray-400" />
                                                            <div className="w-8 h-px bg-gray-300"></div>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-lg">{flight.arrival}</p>
                                                        <p className="text-sm text-gray-500">{flight.to}</p>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="text-right ml-6">
                                                <p className="text-2xl font-bold text-blue-600">₹{flight.price}</p>
                                                <p className="text-sm text-gray-500">{flight.seats} seats left</p>
                                                <button
                                                    onClick={() => handleBookFlight(flight)}
                                                    className="mt-2 bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition"
                                                >
                                                    Book Now
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {activeTab === 'new-booking' && selectedFlight && (
                        <div className="space-y-6">
                            <div className="flex items-center gap-4 mb-6">
                                <button
                                    onClick={() => setActiveTab('search')}
                                    className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                    <ArrowLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-300" />
                                </button>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    Complete Your Booking
                                </h1>
                            </div>

                            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
                                <h3 className="font-semibold text-lg mb-2">{selectedFlight.airline} - {selectedFlight.flightNumber}</h3>
                                <p className="text-gray-600 dark:text-gray-400">
                                    {selectedFlight.from} → {selectedFlight.to} | {selectedFlight.departure} - {selectedFlight.arrival}
                                </p>
                                <p className="text-blue-600 font-semibold">₹{selectedFlight.price} per passenger</p>
                            </div>

                            <div className="space-y-6">
                                <h3 className="text-lg font-semibold">Passenger Details</h3>
                                {passengers.map((passenger, index) => (
                                    <div key={passenger.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                        <h4 className="font-medium mb-4">Passenger {index + 1}</h4>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Title</label>
                                                <select
                                                    value={passenger.title}
                                                    onChange={(e) => updatePassenger(index, 'title', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                >
                                                    <option value="Mr">Mr</option>
                                                    <option value="Ms">Ms</option>
                                                    <option value="Mrs">Mrs</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">First Name</label>
                                                <input
                                                    type="text"
                                                    value={passenger.firstName}
                                                    onChange={(e) => updatePassenger(index, 'firstName', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Last Name</label>
                                                <input
                                                    type="text"
                                                    value={passenger.lastName}
                                                    onChange={(e) => updatePassenger(index, 'lastName', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Date of Birth</label>
                                                <input
                                                    type="date"
                                                    value={passenger.dateOfBirth}
                                                    onChange={(e) => updatePassenger(index, 'dateOfBirth', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Nationality</label>
                                                <input
                                                    type="text"
                                                    value={passenger.nationality}
                                                    onChange={(e) => updatePassenger(index, 'nationality', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Seat Preference</label>
                                                <select
                                                    value={passenger.seatPreference}
                                                    onChange={(e) => updatePassenger(index, 'seatPreference', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                                >
                                                    <option value="Window">Window</option>
                                                    <option value="Aisle">Aisle</option>
                                                    <option value="Middle">Middle</option>
                                                </select>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                                    <h4 className="font-medium mb-4">Contact Information</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Email</label>
                                            <input
                                                type="email"
                                                value={contactInfo.email}
                                                onChange={(e) => setContactInfo(prev => ({ ...prev, email: e.target.value }))}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Phone</label>
                                            <input
                                                type="tel"
                                                value={contactInfo.phone}
                                                onChange={(e) => setContactInfo(prev => ({ ...prev, phone: e.target.value }))}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                                    <div className="flex justify-between items-center">
                                        <span className="text-lg font-semibold">Total Amount:</span>
                                        <span className="text-2xl font-bold text-blue-600">
                                            ₹{selectedFlight.price * passengers.length}
                                        </span>
                                    </div>
                                </div>

                                <div className="flex space-x-4">
                                    <button
                                        onClick={() => setActiveTab('search')}
                                        className="flex-1 px-6 py-3 border border-gray-300 rounded-md hover:bg-gray-50"
                                    >
                                        Back to Search
                                    </button>
                                    <button
                                        onClick={handleConfirmBooking}
                                        className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                                    >
                                        Confirm Booking
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'bookings' && (
                        <div className="space-y-6">
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                My Bookings
                            </h1>
                            
                            {bookings.length === 0 ? (
                                <div className="text-center py-12">
                                    <AirplaneIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                    <p className="text-gray-500 dark:text-gray-400">No bookings found.</p>
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {bookings.map(booking => {
                                        const flight = flights.find(f => f.id === booking.flightId);
                                        return (
                                            <div key={booking.id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-6">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="font-semibold text-lg">PNR: {booking.pnr}</span>
                                                            <span className={`px-3 py-1 rounded-full text-sm ${
                                                                booking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                                                                booking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-red-100 text-red-800'
                                                            }`}>
                                                                {booking.status.toUpperCase()}
                                                            </span>
                                                        </div>
                                                        {flight && (
                                                            <div className="mb-4">
                                                                <p className="font-medium">{flight.airline} - {flight.flightNumber}</p>
                                                                <p className="text-gray-600 dark:text-gray-400">
                                                                    {flight.from} → {flight.to} | {flight.departure} - {flight.arrival}
                                                                </p>
                                                            </div>
                                                        )}
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                            <div>
                                                                <p className="text-gray-500">Passengers:</p>
                                                                {booking.passengers.map((p, i) => (
                                                                    <p key={i} className="font-medium">{p.title} {p.firstName} {p.lastName}</p>
                                                                ))}
                                                            </div>
                                                            <div>
                                                                <p className="text-gray-500">Contact:</p>
                                                                <p>{booking.contactEmail}</p>
                                                                <p>{booking.contactPhone}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-2xl font-bold text-blue-600">₹{booking.totalAmount}</p>
                                                        <p className="text-sm text-gray-500">
                                                            Booked on {booking.bookingDate.toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FlightBooking;