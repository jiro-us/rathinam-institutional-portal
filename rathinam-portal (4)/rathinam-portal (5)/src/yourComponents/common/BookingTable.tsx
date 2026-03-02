
import React, { useState } from 'react';
import { Booking, PaymentStatus, BookingStatus } from '../../types';
import { exportSingleTicketPDF, exportSingleTicketXLSX } from '../../utils/export';
import { exportSingleTicketPDFNew } from '../../utils/export-new';
import { getTravelTime, calculateArrivalTime } from '../../utils/travelTime';
import FilePdfIcon from '../icons/FilePdfIcon';

interface BookingTableProps {
  bookings: Booking[];
  onEdit?: (booking: Booking) => void;
  onDelete?: (booking: Booking) => void;
}

const statusColorMap: Record<PaymentStatus, string> = {
  [PaymentStatus.Paid]: 'bg-green-100 text-green-800 border border-green-200',
  [PaymentStatus.Pending]: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
  [PaymentStatus.Refunded]: 'bg-gray-100 text-gray-800 border border-gray-200',
};

const BookingTable: React.FC<BookingTableProps> = ({ bookings, onEdit, onDelete }) => {
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showCancellationModal, setShowCancellationModal] = useState(false);
  const [cancellationBooking, setCancellationBooking] = useState<Booking | null>(null);
  const [cancellationReasons, setCancellationReasons] = useState<{[key: string]: Array<{reason: string, date: string}>}>(() => {
    const saved = localStorage.getItem('cancellationReasons');
    return saved ? JSON.parse(saved) : {};
  });
  const [newReason, setNewReason] = useState('');
  const [showAddReason, setShowAddReason] = useState(false);

  const handlePDFClick = (booking: Booking) => {
    setSelectedBooking(booking);
    setShowModal(true);
  };

  const handleDownloadPDF = () => {
    if (selectedBooking) {
      generateAttractivePDF(selectedBooking);
      setShowModal(false);
    }
  };

  const generateAttractivePDF = (booking: Booking) => {
    const doc = new (window as any).jspdf.jsPDF();
    
    // Professional Header
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, 210, 40, 'F');
    
    // Company Logo Area
    doc.setFillColor(255, 255, 255);
    doc.rect(15, 8, 25, 25, 'F');
    doc.setDrawColor(30, 58, 138);
    doc.rect(15, 8, 25, 25, 'S');
    
    // Title
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(20);
    doc.text('FLIGHT BOOKING CONFIRMATION', 50, 20);
    doc.setFontSize(10);
    doc.text('RATHINAM TRAVEL SERVICES', 50, 28);
    doc.setFontSize(8);
    doc.text('Booking Reference: ' + (booking.pnr || 'N/A'), 50, 35);
    doc.text('Generated: ' + new Date().toLocaleDateString(), 140, 35);
    
    let y = 55;
    
    // Passenger Section
    doc.setFillColor(245, 245, 245);
    doc.rect(15, y-3, 180, 22, 'F');
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, y-3, 180, 22, 'S');
    
    doc.setTextColor(30, 58, 138);
    doc.setFontSize(12);
    doc.text('PASSENGER INFORMATION', 20, y+3);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text('Full Name: ' + (booking.passengerFirstName || '') + ' ' + (booking.passengerLastName || ''), 20, y+9);
    doc.text('PNR Number: ' + (booking.pnr || 'N/A'), 120, y+9);
    doc.text('Email Address: ' + (booking.passengerEmail || 'N/A'), 20, y+15);
    doc.text('Contact Number: ' + (booking.passengerPhone || 'N/A'), 120, y+15);
    
    y += 30;
    
    // Flight Section
    doc.setFillColor(250, 250, 250);
    doc.rect(15, y-3, 180, 32, 'F');
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, y-3, 180, 32, 'S');
    
    doc.setTextColor(30, 58, 138);
    doc.setFontSize(12);
    doc.text('FLIGHT DETAILS', 20, y+3);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text('Airline: ' + (booking.airline || 'N/A'), 20, y+9);
    doc.text('Flight Number: ' + (booking.flightNumber || 'N/A'), 120, y+9);
    doc.text('Route: ' + (booking.departureAirport || '') + ' to ' + (booking.arrivalAirport || ''), 20, y+15);
    doc.text('Travel Class: ' + (booking.travelClass || 'N/A'), 120, y+15);
    doc.text('Departure: ' + new Date(booking.departureDatetime).toLocaleString(), 20, y+21);
    doc.text('Seat Preference: ' + (booking.seatPreference || 'N/A'), 120, y+21);
    doc.text('Trip Type: ' + (booking.tripType || 'One Way'), 20, y+27);
    
    // Return flight information for round trips
    if (booking.tripType === 'Round Trip') {
      const returnRoute = (booking as any).returnDepartureAirport && (booking as any).returnArrivalAirport ? 
        `${(booking as any).returnDepartureAirport} to ${(booking as any).returnArrivalAirport}` : 
        `${booking.arrivalAirport} to ${booking.departureAirport}`;
      doc.text('Return Route: ' + returnRoute, 20, y+33);
      
      if ((booking as any).returnDepartureDatetime) {
        doc.text('Return Departure: ' + new Date((booking as any).returnDepartureDatetime).toLocaleString(), 20, y+39);
      }
      
      if ((booking as any).returnArrivalDatetime) {
        doc.text('Return Arrival: ' + new Date((booking as any).returnArrivalDatetime).toLocaleString(), 20, y+45);
      }
      y += 18; // Extra space for return flight info
    }
    
    y += 40;
    
    // Payment Section
    doc.setFillColor(245, 245, 245);
    doc.rect(15, y-3, 180, 28, 'F');
    doc.setDrawColor(200, 200, 200);
    doc.rect(15, y-3, 180, 28, 'S');
    
    doc.setTextColor(30, 58, 138);
    doc.setFontSize(12);
    doc.text('PAYMENT INFORMATION', 20, y+3);
    
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.text('Base Fare: ' + (booking.currency || '') + ' ' + (booking.fareAmount || '0'), 20, y+9);
    doc.text('Payment Status: ' + (booking.paymentStatus || 'N/A'), 120, y+9);
    doc.text('MakeMyTrip Amount: ' + (booking.currency || '') + ' ' + (booking.makeMyTripAmount || '0'), 20, y+15);
    doc.text('Booking Status: ' + (booking.status || 'N/A'), 120, y+15);
    doc.text('Additional Charges: ' + (booking.currency || '') + ' ' + (booking.excessPayAmount || '0'), 20, y+21);
    doc.text('Baggage: ' + (booking.numBags || 0) + ' bags (' + (booking.baggageWeight || 0) + ' kg)', 120, y+21);
    
    // Add Differential Savings
    const differentialSavings = (booking.makeMyTripAmount || 0) - ((booking.fareAmount || 0) + (booking.excessPayAmount || 0));
    doc.text('Differential Savings: ' + (booking.currency || 'INR') + ' ' + differentialSavings, 20, y+27);
    doc.text('Purpose of Visit: ' + (booking.purposeOfVisit || 'N/A'), 120, y+27);
    
    y += 42;
    
    // Additional Information
    if (booking.remarks || (booking.addons && booking.addons.length > 0)) {
      doc.setFillColor(250, 250, 250);
      doc.rect(15, y-3, 180, 18, 'F');
      doc.setDrawColor(200, 200, 200);
      doc.rect(15, y-3, 180, 18, 'S');
      
      doc.setTextColor(30, 58, 138);
      doc.setFontSize(12);
      doc.text('ADDITIONAL INFORMATION', 20, y+3);
      
      doc.setTextColor(0, 0, 0);
      doc.setFontSize(9);
      if (booking.remarks) {
        doc.text('Special Remarks: ' + booking.remarks, 20, y+9);
      }
      if (booking.addons && booking.addons.length > 0) {
        doc.text('Additional Services: ' + booking.addons.join(', '), 20, y+13);
      }
      y += 26;
    }
    
    // Professional Footer
    doc.setFillColor(245, 245, 245);
    doc.rect(0, 270, 210, 27, 'F');
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(8);
    doc.text('Thank you for choosing Rathinam Travel Services. We wish you a pleasant journey.', 20, 280);
    doc.text('For assistance, please contact: support@rathinam.com | Phone: +91-XXX-XXX-XXXX', 20, 285);
    doc.text('This is a computer-generated document and does not require a signature.', 20, 290);
    
    const fileName = `${booking.passengerFirstName || ''}_${booking.passengerLastName || ''}_${booking.pnr || ''}_booking.pdf`;
    doc.save(fileName);
  };

  if (bookings.length === 0) {
    return <p className="text-center text-gray-500 py-4">No bookings found.</p>;
  }
  
  return (
    <>
      <div className="overflow-x-auto rounded-xl border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
            <tr>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Booking ID</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Passenger</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Trip Type</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Flight</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Route</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Duration</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Departure</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Arrival</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Return Route</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Return Duration</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Return Departure</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Return Arrival</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Class</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Amt in Makemy Trip</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Ticket Fare</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Excess pay if any</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Total Amt</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Differential Savings</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Purpose of Visit</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Payment</th>
              <th scope="col" className="px-4 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">Status</th>
              <th scope="col" className="px-4 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {bookings.map((booking, index) => (
              <tr key={booking.id} className={`hover:bg-gray-50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-25'}`}>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-xs font-mono text-gray-600 bg-gray-100 px-2 py-1 rounded">
                    {booking.id.substring(0, 8)}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">PNR: {booking.pnr}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold text-xs mr-2">
                      {booking.passengerFirstName?.charAt(0) || 'N'}{booking.passengerLastName?.charAt(0) || 'A'}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-gray-900">{booking.passengerFirstName || 'N/A'} {booking.passengerLastName || 'N/A'}</div>
                      <div className="text-xs text-gray-500">{booking.passengerPhone || 'N/A'}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className="px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded-full">
                    {booking.tripType || 'One Way'}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm font-semibold text-gray-900">{booking.airline || 'N/A'}</div>
                  <div className="text-xs text-gray-500">{booking.flightNumber || 'N/A'}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{booking.departureAirport || 'N/A'} → {booking.arrivalAirport || 'N/A'}</div>
                  <div className="text-xs text-gray-500">{booking.nationality || 'N/A'}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-blue-600">{getTravelTime(booking.departureAirport || '', booking.arrivalAirport || '')}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{booking.departureDatetime ? new Date(booking.departureDatetime).toLocaleDateString() : 'N/A'}</div>
                  <div className="text-xs text-gray-500">{booking.departureDatetime ? new Date(booking.departureDatetime).toLocaleTimeString() : 'N/A'}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {(() => {
                    // Use stored arrival time first, only calculate if missing
                    const arrivalTime = booking.arrivalDatetime || calculateArrivalTime(booking.departureDatetime, booking.departureAirport, booking.arrivalAirport);
                    return (
                      <>
                        <div className="text-sm text-gray-900">{arrivalTime ? new Date(arrivalTime).toLocaleDateString() : 'N/A'}</div>
                        <div className="text-xs text-gray-500">{arrivalTime ? new Date(arrivalTime).toLocaleTimeString() : 'N/A'}</div>
                      </>
                    );
                  })()} 
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {booking.tripType === 'Round Trip' ? (
                    (booking as any).returnDepartureAirport && (booking as any).returnArrivalAirport ? (
                      <div className="text-sm text-gray-900">{(booking as any).returnDepartureAirport} → {(booking as any).returnArrivalAirport}</div>
                    ) : (
                      booking.arrivalAirport && booking.departureAirport ? (
                        <div className="text-sm text-blue-600">{booking.arrivalAirport} → {booking.departureAirport} (Default)</div>
                      ) : (
                        <div className="text-sm text-red-500">Nil - Please add return route</div>
                      )
                    )
                  ) : (
                    <div className="text-center text-gray-400 text-sm">-</div>
                  )}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {booking.tripType === 'Round Trip' ? (
                    (booking as any).returnDepartureAirport && (booking as any).returnArrivalAirport ? (
                      <div className="text-sm font-medium text-blue-600">{getTravelTime((booking as any).returnDepartureAirport, (booking as any).returnArrivalAirport)}</div>
                    ) : (
                      booking.arrivalAirport && booking.departureAirport ? (
                        <div className="text-sm font-medium text-gray-500">{getTravelTime(booking.arrivalAirport, booking.departureAirport)} (Default)</div>
                      ) : (
                        <div className="text-sm text-red-500">Nil</div>
                      )
                    )
                  ) : (
                    <div className="text-center text-gray-400 text-sm">-</div>
                  )}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {booking.tripType === 'Round Trip' ? (
                    (() => {
                      console.log('Return departure check for booking:', booking.id, (booking as any).returnDepartureDatetime);
                      return (booking as any).returnDepartureDatetime ? (
                        <>
                          <div className="text-sm text-gray-900">{new Date((booking as any).returnDepartureDatetime).toLocaleDateString()}</div>
                          <div className="text-xs text-gray-500">{new Date((booking as any).returnDepartureDatetime).toLocaleTimeString()}</div>
                        </>
                      ) : (
                        <div className="text-sm text-red-500">Nil - Please add return departure</div>
                      );
                    })()
                  ) : (
                    <div className="text-center text-gray-400 text-sm">-</div>
                  )}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  {booking.tripType === 'Round Trip' ? (
                    (booking as any).returnArrivalDatetime ? (
                      <>
                        <div className="text-sm text-gray-900">{new Date((booking as any).returnArrivalDatetime).toLocaleDateString()}</div>
                        <div className="text-xs text-gray-500">{new Date((booking as any).returnArrivalDatetime).toLocaleTimeString()}</div>
                      </>
                    ) : (
                      <div className="text-sm text-red-500">Nil - Please add return arrival</div>
                    )
                  ) : (
                    <div className="text-center text-gray-400 text-sm">-</div>
                  )}
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{booking.travelClass || 'N/A'}</div>
                  <div className="text-xs text-gray-500">{booking.seatPreference || 'N/A'}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-base font-semibold text-gray-900">{(booking.makeMyTripAmount || 0).toFixed(0)}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-base font-semibold text-gray-900">{(booking.fareAmount || 0).toFixed(0)}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-base font-semibold text-gray-900">{(booking.excessPayAmount || 0).toFixed(0)}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-base font-semibold text-gray-900">{((booking.fareAmount || 0) + (booking.excessPayAmount || 0)).toFixed(0)}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className={`text-base font-semibold ${((booking.makeMyTripAmount || 0) - ((booking.fareAmount || 0) + (booking.excessPayAmount || 0))) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {((booking.makeMyTripAmount || 0) - ((booking.fareAmount || 0) + (booking.excessPayAmount || 0))).toFixed(0)}
                  </div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <div className="text-sm text-gray-900">{booking.purposeOfVisit || 'N/A'}</div>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusColorMap[booking.paymentStatus]}`}>
                    {booking.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap">
                  <span 
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      booking.status === BookingStatus.Cancelled 
                        ? 'bg-red-100 text-red-800 border border-red-200 cursor-pointer hover:bg-red-200'
                        : booking.status === BookingStatus.Confirmed
                        ? 'bg-green-100 text-green-800 border border-green-200'
                        : booking.status === BookingStatus.Completed
                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                        : booking.status === BookingStatus.Requested
                        ? 'bg-yellow-100 text-yellow-800 border border-yellow-200'
                        : 'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      if (booking.status === BookingStatus.Cancelled) {
                        setCancellationBooking(booking);
                        setShowCancellationModal(true);
                      }
                    }}
                  >
                    {booking.status || 'N/A'}
                  </span>
                </td>
                <td className="px-4 py-4 whitespace-nowrap text-center">
                  <div className="flex items-center justify-center space-x-1">
                    {onEdit && (
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onEdit(booking);
                        }} 
                        className="text-blue-600 hover:text-blue-900 font-medium px-2 py-1 rounded-lg hover:bg-blue-50 transition-all duration-200 text-xs"
                      >
                        Edit
                      </button>
                    )}
                    {onDelete && (
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          onDelete(booking);
                        }} 
                        className="text-red-600 hover:text-red-900 font-medium px-2 py-1 rounded-lg hover:bg-red-50 transition-all duration-200 text-xs"
                      >
                        Delete
                      </button>
                    )}
                    <button 
                      onClick={() => exportSingleTicketXLSX(booking)} 
                      className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded-lg flex items-center space-x-1 transition-all duration-200 text-xs shadow-sm hover:shadow-md"
                      title="Download Excel Ticket"
                    >
                      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                      </svg>
                      <span>Excel</span>
                    </button>
                    <button 
                      onClick={() => generateAttractivePDF(booking)} 
                      className="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded-lg flex items-center space-x-1 transition-all duration-200 text-xs shadow-sm hover:shadow-md"
                      title="Download PDF Ticket"
                    >
                      <svg className="h-3 w-3" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M14,2H6A2,2 0 0,0 4,4V20A2,2 0 0,0 6,22H18A2,2 0 0,0 20,20V8L14,2M18,20H6V4H13V9H18V20Z" />
                      </svg>
                      <span>PDF</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      {/* Ticket Preview Modal */}
      {showModal && selectedBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Flight Ticket Preview</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-gray-700">
                ✕
              </button>
            </div>
            
            <div className="space-y-4 text-sm max-h-96 overflow-y-auto">
              <div className="border-b pb-4">
                <h4 className="font-semibold text-blue-600 mb-2">PASSENGER DETAILS</h4>
                <p><strong>Name:</strong> {selectedBooking.passengerFirstName} {selectedBooking.passengerLastName}</p>
                <p><strong>Email:</strong> {selectedBooking.passengerEmail}</p>
                <p><strong>Phone:</strong> {selectedBooking.passengerPhone}</p>
                <p><strong>PNR:</strong> {selectedBooking.pnr}</p>
              </div>
              
              <div className="border-b pb-4">
                <h4 className="font-semibold text-blue-600 mb-2">FLIGHT DETAILS</h4>
                <p><strong>Trip Type:</strong> {selectedBooking.tripType || 'One Way'}</p>
                <p><strong>Airline:</strong> {selectedBooking.airline}</p>
                <p><strong>Flight:</strong> {selectedBooking.flightNumber}</p>
                <p><strong>Route:</strong> {selectedBooking.departureAirport} → {selectedBooking.arrivalAirport}</p>
                <p><strong>Departure:</strong> {new Date(selectedBooking.departureDatetime).toLocaleString()}</p>
                <p><strong>Arrival:</strong> {new Date(selectedBooking.arrivalDatetime).toLocaleString()}</p>
                <p><strong>Class:</strong> {selectedBooking.travelClass}</p>
                <p><strong>Seat Preference:</strong> {selectedBooking.seatPreference}</p>
              </div>
              
              <div className="border-b pb-4">
                <h4 className="font-semibold text-blue-600 mb-2">PAYMENT & BAGGAGE</h4>
                <p><strong>Fare:</strong> {selectedBooking.currency} {selectedBooking.fareAmount}</p>
                <p><strong>Make My Trip Amount:</strong> {selectedBooking.currency} {selectedBooking.makeMyTripAmount || 0}</p>
                <p><strong>Excess Pay Amount:</strong> {selectedBooking.currency} {selectedBooking.excessPayAmount || 0}</p>
                <p><strong>Payment Status:</strong> {selectedBooking.paymentStatus}</p>
                <p><strong>Baggage:</strong> {selectedBooking.numBags} bags ({selectedBooking.baggageWeight}kg)</p>
              </div>
              
              <div>
                <h4 className="font-semibold text-blue-600 mb-2">STATUS</h4>
                <p><strong>Booking Status:</strong> {selectedBooking.status}</p>
                {selectedBooking.remarks && <p><strong>Remarks:</strong> {selectedBooking.remarks}</p>}
                {selectedBooking.addons.length > 0 && <p><strong>Add-ons:</strong> {selectedBooking.addons.join(', ')}</p>}
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
                Close
              </button>
              <button onClick={handleDownloadPDF} className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 flex items-center space-x-2">
                <FilePdfIcon className="h-4 w-4" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cancellation Reason Modal */}
      {showCancellationModal && cancellationBooking && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-gradient-to-br from-red-50 to-pink-50 border-2 border-red-200 rounded-3xl shadow-2xl p-8 max-w-lg w-full mx-4 max-h-[80vh] overflow-y-auto transform scale-105">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-full flex items-center justify-center shadow-lg">
                  <span className="text-2xl text-white">❌</span>
                </div>
                <div>
                  <h3 className="text-xl font-bold text-red-700">Cancellation Manager</h3>
                  <p className="text-sm text-red-600">Track & manage cancellation reasons</p>
                </div>
              </div>
              <button 
                onClick={() => setShowCancellationModal(false)} 
                className="w-10 h-10 bg-red-100 hover:bg-red-200 rounded-full flex items-center justify-center text-red-600 transition-all duration-200 hover:scale-110"
              >
                ✕
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-red-100 to-pink-100 border-l-4 border-red-500 rounded-xl p-5 shadow-md">
                <div className="flex items-center mb-3">
                  <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center mr-3">
                    <span className="text-white text-sm font-bold">!</span>
                  </div>
                  <span className="font-bold text-red-800 text-lg">Cancelled Booking</span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-red-600 font-medium">PNR Number</p>
                    <p className="text-red-800 font-bold">{cancellationBooking.pnr}</p>
                  </div>
                  <div className="bg-white/50 rounded-lg p-3">
                    <p className="text-red-600 font-medium">Passenger</p>
                    <p className="text-red-800 font-bold">{cancellationBooking.passengerFirstName} {cancellationBooking.passengerLastName}</p>
                  </div>
                </div>
              </div>
              
              {/* Existing Reasons */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">📋</span>
                    <h4 className="font-bold text-gray-800">Cancellation Timeline</h4>
                  </div>
                  <button 
                    onClick={() => setShowAddReason(true)}
                    className="group relative w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full flex items-center justify-center hover:from-blue-600 hover:to-purple-600 transition-all duration-300 transform hover:scale-110 shadow-lg"
                    title="Add new reason"
                  >
                    <span className="text-lg font-bold group-hover:rotate-90 transition-transform duration-300">+</span>
                  </button>
                </div>
                
                {cancellationReasons[cancellationBooking.id]?.map((item, index) => (
                  <div key={index} className="relative bg-gradient-to-r from-white to-gray-50 border-l-4 border-orange-400 rounded-xl p-4 shadow-md hover:shadow-lg transition-all duration-200">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-orange-400 rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                        <span className="text-white text-xs font-bold">{index + 1}</span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded-full font-medium">📅 {item.date}</span>
                        </div>
                        <p className="text-gray-800 font-medium leading-relaxed">{item.reason}</p>
                      </div>
                    </div>
                  </div>
                )) || (
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <span className="text-2xl">📝</span>
                    </div>
                    <p className="text-gray-500 font-medium">No cancellation reasons recorded yet</p>
                    <p className="text-gray-400 text-sm">Click the + button to add the first reason</p>
                  </div>
                )}
              </div>
              
              {/* Add New Reason Form */}
              {showAddReason && (
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 border-2 border-dashed border-blue-300 rounded-2xl p-6 animate-pulse">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-lg">✍️</span>
                    </div>
                    <h5 className="font-bold text-gray-800">Add New Cancellation Reason</h5>
                  </div>
                  <textarea
                    value={newReason}
                    onChange={(e) => setNewReason(e.target.value)}
                    placeholder="Describe the reason for cancellation in detail..."
                    className="w-full px-4 py-3 border-2 border-blue-200 rounded-xl resize-none h-24 text-sm focus:border-blue-400 focus:outline-none transition-all duration-200 bg-white/80"
                  />
                  <div className="flex justify-end gap-3 mt-4">
                    <button 
                      onClick={() => {
                        setShowAddReason(false);
                        setNewReason('');
                      }}
                      className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition-all duration-200 font-medium"
                    >
                      Cancel
                    </button>
                    <button 
                      onClick={() => {
                        if (newReason.trim()) {
                          const currentDate = new Date().toLocaleString();
                          setCancellationReasons(prev => {
                            const updated = {
                              ...prev,
                              [cancellationBooking.id]: [
                                ...(prev[cancellationBooking.id] || []),
                                { reason: newReason.trim(), date: currentDate }
                              ]
                            };
                            localStorage.setItem('cancellationReasons', JSON.stringify(updated));
                            return updated;
                          });
                          setNewReason('');
                          setShowAddReason(false);
                        }
                      }}
                      disabled={!newReason.trim()}
                      className="px-4 py-2 text-sm bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 disabled:opacity-50 transition-all duration-200 font-medium shadow-lg"
                    >
                      💾 Save Reason
                    </button>
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-center mt-8">
              <button 
                onClick={() => {
                  setShowCancellationModal(false);
                  setShowAddReason(false);
                  setNewReason('');
                }} 
                className="px-6 py-3 bg-gradient-to-r from-gray-400 to-gray-500 text-white rounded-2xl hover:from-gray-500 hover:to-gray-600 transition-all duration-200 font-medium shadow-lg transform hover:scale-105"
              >
                🚪 Close Manager
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default BookingTable;
