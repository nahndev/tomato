"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clientsKeys } from "../clients.keys";
import type { ClientInput } from "../clients.types";
import { createClient, deleteClient, listClients, updateClient } from "../services/clients.service";

export function useClients() {
  const queryClient = useQueryClient();
  const onSuccess = () => queryClient.invalidateQueries({ queryKey: clientsKeys.all });
  const { data, isLoading, error } = useQuery({ queryKey: clientsKeys.all, queryFn: listClients, retry: false });
  const createMutation = useMutation({ mutationFn: createClient, onSuccess });
  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ClientInput }) => updateClient(id, input),
    onSuccess,
  });
  const removeMutation = useMutation({ mutationFn: deleteClient, onSuccess });

  return {
    clients: data ?? [],
    isLoading,
    error,
    create: createMutation.mutateAsync,
    update: async (id: string, input: ClientInput) => {
      await updateMutation.mutateAsync({ id, input });
    },
    remove: removeMutation.mutateAsync,
  };
}
