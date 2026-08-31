import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

/**
 * React Query hooks for the tracking and detection APIs.
 * All mutations auto-invalidate relevant queries on success.
 */

/* ── Tracking Hooks ─────────────────────────────────────────────────────── */

/**
 * GET /api/v1/tracking/stats
 * Returns aggregate usage stats grouped by service.
 */
export function useTrackingStats() {
  return useQuery({
    queryKey: ['tracking', 'stats'],
    queryFn: async () => {
      const { data } = await api.get('/tracking/stats');
      return data;
    },
    staleTime: 60_000,
  });
}

/**
 * GET /api/v1/tracking/history
 * Returns the most recent tracking sessions.
 */
export function useTrackingHistory(limit = 50) {
  return useQuery({
    queryKey: ['tracking', 'history', limit],
    queryFn: async () => {
      const { data } = await api.get('/tracking/history', { params: { limit } });
      return data;
    },
    staleTime: 60_000,
  });
}

/* ── Detection Hooks ────────────────────────────────────────────────────── */

/**
 * GET /api/v1/detection/pending
 * Returns unconfirmed, non-rejected detected subscriptions.
 */
export function useDetectedSubs() {
  return useQuery({
    queryKey: ['detection', 'pending'],
    queryFn: async () => {
      const { data } = await api.get('/detection/pending');
      return data;
    },
    staleTime: 30_000,
  });
}

/**
 * POST /api/v1/detection/confirm/{id}
 * Confirm a detected subscription → creates a real Subscription row.
 */
export function useConfirmDetection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, price, billing_cycle, currency }) => {
      const { data } = await api.post(`/detection/confirm/${id}`, {
        price,
        billing_cycle,
        currency,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['detection', 'pending'] });
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] });
    },
  });
}

/**
 * POST /api/v1/detection/reject/{id}
 * Reject a detected subscription (user says "Not mine").
 */
export function useRejectDetection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const { data } = await api.post(`/detection/reject/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['detection', 'pending'] });
    },
  });
}

/**
 * POST /api/v1/detection/gmail-scan
 * Trigger a Gmail receipt scan for the authenticated user.
 */
export function useGmailScan() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/detection/gmail-scan');
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['detection', 'pending'] });
    },
  });
}

/**
 * GET /api/v1/detection/status
 * Returns connection status for all detection sources.
 */
export function useDetectionStatus() {
  return useQuery({
    queryKey: ['detection', 'status'],
    queryFn: async () => {
      const { data } = await api.get('/detection/status');
      return data;
    },
    staleTime: 30_000,
  });
}

/**
 * POST /api/v1/tracking/seed-usage
 * Seed synthetic baseline usage data based on user estimates.
 */
export function useSeedUsage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (estimates) => {
      const { data } = await api.post('/tracking/seed-usage', { estimates });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tracking', 'stats'] });
      queryClient.invalidateQueries({ queryKey: ['tracking', 'history'] });
    },
  });
}
