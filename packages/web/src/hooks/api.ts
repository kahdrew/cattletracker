import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type {
  Cattle,
  BreedingEvent,
  Pregnancy,
  FertilityScore,
  HerdFertilitySummary,
  NutritionLog,
  NutritionSummary,
  PaginatedResponse,
} from '../types';

const BASE = '/api';

async function fetchJson<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// Cattle
export function useCattleList(params: {
  page?: number;
  sex?: string;
  breed?: string;
  status?: string;
  search?: string;
}) {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.sex) qs.set('sex', params.sex);
  if (params.breed) qs.set('breed', params.breed);
  if (params.status) qs.set('status', params.status);
  if (params.search) qs.set('search', params.search);
  return useQuery<PaginatedResponse<Cattle>>({
    queryKey: ['cattle', params],
    queryFn: () => fetchJson(`/cattle?${qs}`),
  });
}

export function useCattle(id: string) {
  return useQuery<Cattle>({
    queryKey: ['cattle', id],
    queryFn: () => fetchJson(`/cattle/${id}`),
    enabled: !!id,
  });
}

export function useCreateCattle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<Cattle>) =>
      fetchJson('/cattle', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cattle'] }),
  });
}

export function useUpdateCattle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Cattle> }) =>
      fetchJson(`/cattle/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cattle'] }),
  });
}

export function useDeleteCattle() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson(`/cattle/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['cattle'] }),
  });
}

// Breeding
export function useBreedingEvents(params: {
  page?: number;
  confirmed?: string;
}) {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.confirmed) qs.set('confirmed', params.confirmed);
  return useQuery<PaginatedResponse<BreedingEvent>>({
    queryKey: ['breeding-events', params],
    queryFn: () => fetchJson(`/breeding-events?${qs}`),
  });
}

export function useDetectBreeding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () =>
      fetchJson('/breeding-events/detect', { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['breeding-events'] }),
  });
}

export function useConfirmBreeding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson(`/breeding-events/${id}/confirm`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['breeding-events'] }),
  });
}

export function useDismissBreeding() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      fetchJson(`/breeding-events/${id}/dismiss`, { method: 'POST' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['breeding-events'] }),
  });
}

// Pregnancies
export function usePregnancies(params: { page?: number; status?: string }) {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.status) qs.set('status', params.status);
  return useQuery<PaginatedResponse<Pregnancy>>({
    queryKey: ['pregnancies', params],
    queryFn: () => fetchJson(`/pregnancies?${qs}`),
  });
}

export function useCreatePregnancy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: {
      breedingEventId: string;
      cowId: string;
      conceptionDate: string;
    }) =>
      fetchJson('/pregnancies', { method: 'POST', body: JSON.stringify(data) }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pregnancies'] }),
  });
}

export function useUpdatePregnancy() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Pregnancy> }) =>
      fetchJson(`/pregnancies/${id}`, {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pregnancies'] }),
  });
}

// Fertility
export function useFertility(animalId: string) {
  return useQuery<FertilityScore>({
    queryKey: ['fertility', animalId],
    queryFn: () => fetchJson(`/fertility/${animalId}`),
    enabled: !!animalId,
  });
}

export function useHerdFertility() {
  return useQuery<HerdFertilitySummary>({
    queryKey: ['fertility', 'herd-summary'],
    queryFn: () => fetchJson('/fertility/herd-summary'),
  });
}

// Nutrition
export function useNutritionLogs(animalId: string, page?: number) {
  const qs = new URLSearchParams();
  if (page) qs.set('page', String(page));
  return useQuery<PaginatedResponse<NutritionLog>>({
    queryKey: ['nutrition', animalId, page],
    queryFn: () => fetchJson(`/nutrition/${animalId}?${qs}`),
    enabled: !!animalId,
  });
}

export function useNutritionSummary(
  animalId: string,
  period: 'week' | 'month' = 'month',
) {
  return useQuery<NutritionSummary>({
    queryKey: ['nutrition-summary', animalId, period],
    queryFn: () => fetchJson(`/nutrition/${animalId}/summary?period=${period}`),
    enabled: !!animalId,
  });
}

export function useCreateNutritionLog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      animalId,
      data,
    }: {
      animalId: string;
      data: Partial<NutritionLog>;
    }) =>
      fetchJson(`/nutrition/${animalId}`, {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['nutrition'] }),
  });
}
