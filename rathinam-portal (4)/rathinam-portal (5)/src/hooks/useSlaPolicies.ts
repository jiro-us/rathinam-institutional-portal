import { useState, useCallback } from 'react';
import { SlaPolicy, TicketPriority } from '../types';

const initialSlaPolicies: SlaPolicy[] = [
    { priority: TicketPriority.High, tatHours: 4 },
    { priority: TicketPriority.Medium, tatHours: 12 },
    { priority: TicketPriority.Low, tatHours: 24 },
];

export const useSlaPolicies = () => {
    // In a real app, this initial state would likely come from an API call with useEffect.
    // For this mock environment, we'll read from localStorage as the source of truth.
    const [policies, setPolicies] = useState<SlaPolicy[]>(() => {
        try {
            const saved = localStorage.getItem('slaPolicies');
            return saved ? JSON.parse(saved) : initialSlaPolicies;
        } catch (e) {
            console.error("Failed to parse SLA policies from localStorage", e);
            return initialSlaPolicies;
        }
    });

    const updateSlaPolicies = useCallback((newPolicies: SlaPolicy[]) => {
        // In a real app, this would be a POST/PUT request to an API endpoint.
        // On success, we would update the local state and potentially re-fetch or use the response data.
        try {
            setPolicies(newPolicies);
            localStorage.setItem('slaPolicies', JSON.stringify(newPolicies));
            // In a real app using React Query, this would trigger a mutation,
            // and the success/error handling would be managed by the library.
        } catch(e) {
            console.error("Failed to save SLA policies to localStorage", e);
            // Handle error state, perhaps with a toast notification.
        }
    }, []);

    return {
        slaPolicies: policies,
        updateSlaPolicies,
        // If this were using React Query, we'd also return:
        // isLoading, isError, error
    };
};
