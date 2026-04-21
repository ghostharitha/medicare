import { useState, useEffect, useCallback } from 'react';
import api from '../services/api';

/**
 * Fetches available appointment slots for a doctor on a given date.
 * Uses the uuid-based endpoint: GET /api/doctors/{uuid}/availability?date=YYYY-MM-DD
 */
export function useAvailableSlots(doctorUuid, date) {
    const [slots, setSlots] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchSlots = useCallback(async (signal) => {
        if (!doctorUuid || !date) return;
        setIsLoading(true);
        setError(null);
        try {
            const res = await api.get(`/doctors/${doctorUuid}/availability`, {
                params: { date },
                signal,
            });
            // Backend returns List<LocalTime> — convert to slot objects
            const rawSlots = res.data;
            const mapped = rawSlots.map((time, index) => {
                const timeStr = Array.isArray(time)
                    ? `${String(time[0]).padStart(2, '0')}:${String(time[1]).padStart(2, '0')}`
                    : String(time).substring(0, 5);
                return { id: `slot_${index}`, startTime: timeStr, isAvailable: true };
            });
            if (!signal?.aborted) setSlots(mapped);
        } catch (err) {
            if (!signal?.aborted) {
                setError(err?.response?.data?.message || 'Failed to load slots');
            }
        } finally {
            if (!signal?.aborted) setIsLoading(false);
        }
    }, [doctorUuid, date]);

    useEffect(() => {
        const controller = new AbortController();
        fetchSlots(controller.signal);
        return () => controller.abort();
    }, [fetchSlots]);

    return { slots, isLoading, error, refetch: () => fetchSlots() };
}
