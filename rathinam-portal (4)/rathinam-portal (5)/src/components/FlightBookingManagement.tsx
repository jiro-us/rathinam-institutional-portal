import React from 'react';
import FlightBookingIntegration from './FlightBookingIntegration';

interface FlightBookingManagementProps {
    onNavigate: (view: string) => void;
}

const FlightBookingManagement: React.FC<FlightBookingManagementProps> = ({ onNavigate }) => {
    return <FlightBookingIntegration onNavigate={onNavigate} />;
};

export default FlightBookingManagement;