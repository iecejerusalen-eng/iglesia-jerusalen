import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { supabase } from '../../../config/supabase';
import { useAuthStore } from '../../../store/useAuthStore';
import { fetchIdeas, fetchUserVotes, setIdeaStatus, toggleIdeaPin, toggleIdeaVote } from '../service';
import type { Idea, IdeaStatus } from '../types';

export function useIdeas() {
  const userId = useAuthStore((state) => state.user?.id ?? null);
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [votedIds, setVotedIds] = useState<Set<string>>(() => new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ideasData, userVotes] = await Promise.all([
        fetchIdeas(),
        userId ? fetchUserVotes(userId) : Promise.resolve([]),
      ]);
      setIdeas(ideasData);
      setVotedIds(new Set(userVotes));
    } catch (loadError) {
      console.error('No se pudieron cargar las ideas:', loadError);
      setError(loadError instanceof Error ? loadError.message : 'No se pudieron cargar las ideas.');
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    const channel = supabase
      .channel('ideas-wall-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'ideas' }, (payload) => {
        const incoming = payload.new as unknown as Idea;
        setIdeas((current) =>
          current.some((idea) => idea.id === incoming.id)
            ? current
            : [{ ...incoming, adjuntos: [], etiquetas: [] }, ...current],
        );
        toast.success('Nueva idea publicada en el muro.');
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'ideas' }, (payload) => {
        const incoming = payload.new as unknown as Idea;
        setIdeas((current) =>
          current.map((idea) => (idea.id === incoming.id ? { ...idea, ...incoming } : idea)),
        );
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'ideas' }, (payload) => {
        const deletedId = (payload.old as { id: string }).id;
        setIdeas((current) => current.filter((idea) => idea.id !== deletedId));
        setVotedIds((current) => {
          if (!current.has(deletedId)) return current;
          const next = new Set(current);
          next.delete(deletedId);
          return next;
        });
      })
      .subscribe((status) => {
        if (status === 'CHANNEL_ERROR') console.error('El canal Realtime de ideas no pudo conectarse.');
      });
    return () => { void supabase.removeChannel(channel); };
  }, []);

  const toggleVote = useCallback(async (ideaId: string) => {
    if (!userId) {
      toast.error('Inicia sesión para apoyar una idea.');
      return;
    }
    const wasVoted = votedIds.has(ideaId);
    const delta = wasVoted ? -1 : 1;

    setVotedIds((current) => {
      const next = new Set(current);
      if (wasVoted) next.delete(ideaId);
      else next.add(ideaId);
      return next;
    });
    setIdeas((current) =>
      current.map((idea) =>
        idea.id === ideaId ? { ...idea, votos_count: Math.max(0, idea.votos_count + delta) } : idea,
      ),
    );

    try {
      const isNowVoted = await toggleIdeaVote(ideaId, userId);
      setVotedIds((current) => {
        const next = new Set(current);
        if (isNowVoted) next.add(ideaId);
        else next.delete(ideaId);
        return next;
      });
    } catch (voteError) {
      console.error('No se pudo registrar el voto:', voteError);
      setVotedIds((current) => {
        const next = new Set(current);
        if (wasVoted) next.add(ideaId);
        else next.delete(ideaId);
        return next;
      });
      setIdeas((current) =>
        current.map((idea) =>
          idea.id === ideaId ? { ...idea, votos_count: Math.max(0, idea.votos_count - delta) } : idea,
        ),
      );
      toast.error('No se pudo registrar el voto.');
    }
  }, [userId, votedIds]);

  const pinIdea = useCallback(async (idea: Idea) => {
    const nextPinned = !idea.es_fijada;
    setIdeas((current) =>
      current
        .map((item) => (item.id === idea.id ? { ...item, es_fijada: nextPinned } : item))
        .sort((a, b) => Number(b.es_fijada) - Number(a.es_fijada) || new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
    );
    try {
      await toggleIdeaPin(idea.id, nextPinned);
      toast.success(nextPinned ? 'Idea fijada arriba del muro.' : 'Idea desfijada.');
    } catch (pinError) {
      console.error('No se pudo actualizar el fijado:', pinError);
      await load();
      toast.error('No se pudo fijar la idea.');
    }
  }, [load]);

  const changeStatus = useCallback(async (ideaId: string, estado: IdeaStatus, nota = '') => {
    const previous = ideas;
    setIdeas((current) => current.map((item) => (item.id === ideaId ? { ...item, estado } : item)));
    try {
      await setIdeaStatus(ideaId, estado, nota);
      toast.success('Estado actualizado.');
    } catch (statusError) {
      console.error('No se pudo cambiar el estado:', statusError);
      setIdeas(previous);
      toast.error('No se pudo cambiar el estado.');
    }
  }, [ideas]);

  return { ideas, votedIds, loading, error, reload: load, toggleVote, pinIdea, changeStatus };
}
