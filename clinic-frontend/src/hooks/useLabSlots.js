import { useState, useEffect, useCallback } from 'react';
import { labService } from '../services/labService';

export function useLabSlots(testId, date) {
    const [slots, setSlots] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchSlots = useCallback(async (signal) => {
        if (!testId || !date) return;
        setIsLoading(true);
        setError(null);
        try {
            // In a real app, the API might take the testId into account if different 
            // tests require different machines/rooms. Here we pass just the date for simplicity.
            const res = await labService.getAvailableSlots(date);
            if (!signal?.aborted) setSlots(res.data);
        } catch (err) {
            if (!signal?.aborted) setError(err?.response?.data?.message || 'Failed to load laboratory slots');
        } finally {
            if (!signal?.aborted) setIsLoading(false);
        }
    }, [testId, date]);

    useEffect(() => {
        const controller = new AbortController();
        fetchSlots(controller.signal);
        return () => controller.abort();
    }, [fetchSlots]);

    return { slots, isLoading, error, refetch: () => fetchSlots() };
}
