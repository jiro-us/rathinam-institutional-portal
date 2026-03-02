export const exportSingleTicketXLSX = (booking: any) => {
  // Create a simple CSV-like export since we don't have xlsx dependency
  const data = [
    ['Booking ID', booking.id],
    ['Passenger Name', booking.passengerName],
    ['Flight Number', booking.flightNumber],
    ['Departure', booking.departure],
    ['Arrival', booking.arrival],
    ['Date', booking.date],
    ['Status', booking.status],
    ['Payment Status', booking.paymentStatus]
  ];

  const csvContent = data.map(row => row.join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv' });
  const url = window.URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `ticket-${booking.id}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};