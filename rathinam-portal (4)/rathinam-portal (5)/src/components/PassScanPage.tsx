import React, { useEffect, useState } from 'react';

const PassScanPage: React.FC = () => {
    const [visitorData, setVisitorData] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const urlPath = window.location.pathname;
        const token = urlPath.split('/pass/scan/')[1];
        
        if (token) {
            fetchVisitorData(token);
        } else {
            setError('No token provided');
            setLoading(false);
        }
    }, []);

    const fetchVisitorData = async (token: string) => {
        try {
            const response = await fetch(`/api/pass/scan/${token}`);
            const result = await response.json();
            
            if (result.success) {
                setVisitorData(result.data);
            } else {
                setError('Pass not found');
            }
        } catch (err) {
            setError('Failed to load pass data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md">
                    <h1 className="text-2xl font-bold mb-4">Loading...</h1>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md">
                    <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
                    <p>{error}</p>
                </div>
            </div>
        );
    }

    if (!visitorData) {
        return (
            <div className="min-h-screen bg-gray-100 flex items-center justify-center">
                <div className="bg-white p-8 rounded-lg shadow-md">
                    <h1 className="text-2xl font-bold mb-4">No data found</h1>
                </div>
            </div>
        );
    }

    const isExpired = visitorData.is_expired || new Date() > new Date(visitorData.valid_to);
    const statusColor = isExpired ? 'text-red-600' : 'text-green-600';
    const statusBg = isExpired ? 'bg-red-100' : 'bg-green-100';

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="bg-blue-600 text-white p-6 text-center">
                    <h1 className="text-2xl font-bold">Visitor Pass</h1>
                    <p className="text-blue-100">Pass ID: {visitorData.pass_id}</p>
                </div>
                
                <div className="p-6">
                    <div className="text-center mb-6">
                        <img 
                            src={visitorData.profile_photo || `https://api.dicebear.com/8.x/initials/png?seed=${encodeURIComponent(visitorData.full_name)}`}
                            alt={visitorData.full_name}
                            className="w-24 h-24 rounded-full mx-auto mb-4 border-4 border-gray-200"
                        />
                        <h2 className="text-xl font-bold text-gray-800">{visitorData.full_name}</h2>
                    </div>

                    <div className="space-y-4">
                        <div className="flex justify-between">
                            <span className="font-medium text-gray-600">Mobile:</span>
                            <span className="text-gray-800">{visitorData.mobile}</span>
                        </div>
                        
                        {visitorData.vehicle_number && (
                            <div className="flex justify-between">
                                <span className="font-medium text-gray-600">Vehicle Number:</span>
                                <span className="text-gray-800">{visitorData.vehicle_number}</span>
                            </div>
                        )}
                        
                        <div className="flex justify-between">
                            <span className="font-medium text-gray-600">Person to Meet:</span>
                            <span className="text-gray-800">{visitorData.meet_person}</span>
                        </div>
                        
                        <div className="flex justify-between">
                            <span className="font-medium text-gray-600">Purpose:</span>
                            <span className="text-gray-800">{visitorData.purpose}</span>
                        </div>
                        
                        {visitorData.check_in && (
                            <div className="flex justify-between">
                                <span className="font-medium text-gray-600">Check-in Time:</span>
                                <span className="text-gray-800">{new Date(visitorData.check_in).toLocaleString()}</span>
                            </div>
                        )}
                        
                        {visitorData.check_out && (
                            <div className="flex justify-between">
                                <span className="font-medium text-gray-600">Check-out Time:</span>
                                <span className="text-gray-800">{new Date(visitorData.check_out).toLocaleString()}</span>
                            </div>
                        )}
                        
                        <div className="border-t pt-4">
                            <div className="flex justify-between mb-2">
                                <span className="font-medium text-gray-600">Valid From:</span>
                                <span className="text-gray-800">{new Date(visitorData.valid_from).toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between mb-3">
                                <span className="font-medium text-gray-600">Valid To:</span>
                                <span className="text-gray-800">{new Date(visitorData.valid_to).toLocaleString()}</span>
                            </div>
                        </div>
                        
                        <div className="flex justify-between items-center pt-2 border-t">
                            <span className="font-medium text-gray-600">Status:</span>
                            <span className={`px-4 py-2 rounded-full text-sm font-bold ${statusBg} ${statusColor}`}>
                                {isExpired ? 'EXPIRED' : 'ACTIVE'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PassScanPage;
