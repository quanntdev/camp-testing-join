import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import * as campaignApi from '../api/campaigns';
import * as recipientApi from '../api/recipients';
import type { Campaign } from '../types';

export const useCampaigns = (page: number, limit: number, status?: string) =>
  useQuery({
    queryKey: ['campaigns', page, limit, status],
    queryFn: () => campaignApi.getCampaigns(page, limit, status),
  });

export const useCampaign = (id: string) =>
  useQuery({
    queryKey: ['campaign', id],
    queryFn: () => campaignApi.getCampaign(id),
    enabled: !!id,
    refetchInterval: (query) => {
      const data = query.state.data as Campaign | undefined;
      return data?.status === 'sending' ? 2000 : false;
    },
  });

export const useCampaignStats = (id: string, enabled: boolean) =>
  useQuery({
    queryKey: ['campaign-stats', id],
    queryFn: () => campaignApi.getCampaignStats(id),
    enabled: enabled && !!id,
    refetchInterval: (query) => {
      const data = query.state.data as { status?: string } | undefined;
      return data?.status === 'sending' ? 2000 : false;
    },
  });

export const useCampaignRecipients = (id: string) =>
  useQuery({
    queryKey: ['campaign-recipients', id],
    queryFn: () => campaignApi.getCampaignRecipients(id),
    enabled: !!id,
  });

export const useRecipients = () =>
  useQuery({
    queryKey: ['recipients'],
    queryFn: () => recipientApi.getRecipients(1, 500),
  });

export const useCreateCampaign = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: campaignApi.createCampaign,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['campaigns'] }),
  });
};

export const useUpdateCampaign = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: Partial<{ name: string; subject: string; body: string }>) =>
      campaignApi.updateCampaign(id, data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['campaign', id] });
      qc.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
};

export const useDeleteCampaign = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: campaignApi.deleteCampaign,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['campaigns'] }),
  });
};

export const useScheduleCampaign = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (scheduled_at: string) => campaignApi.scheduleCampaign(id, scheduled_at),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['campaign', id] });
      qc.invalidateQueries({ queryKey: ['campaigns'] });
    },
  });
};

export const useSendCampaign = (id: string) => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => campaignApi.sendCampaign(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['campaign', id] });
      qc.invalidateQueries({ queryKey: ['campaign-stats', id] });
      qc.invalidateQueries({ queryKey: ['campaign-recipients', id] });
    },
  });
};
