import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface LivePoll {
  id: string;
  user_id: string;
  code: string;
  question: string;
  poll_type: string;
  options: string[];
  status: string;
  allow_multiple: boolean;
  show_results_to_audience: boolean;
  total_votes: number;
  created_at: string;
  updated_at: string;
  closed_at: string | null;
}

export interface PollVote {
  id: string;
  poll_id: string;
  option_index: number | null;
  text_response: string | null;
  voter_id: string;
  created_at: string;
}

export interface PollResults {
  [optionIndex: number]: number;
  total: number;
  wordCloud?: { text: string; count: number }[];
}

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function getVoterId(): string {
  let id = localStorage.getItem("poll-voter-id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("poll-voter-id", id);
  }
  return id;
}

export function useLivePolls() {
  const [polls, setPolls] = useState<LivePoll[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  const fetchPolls = useCallback(async () => {
    if (!user) { setLoading(false); return; }
    const { data } = await supabase
      .from("live_polls")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (data) setPolls(data as unknown as LivePoll[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchPolls(); }, [fetchPolls]);

  const createPoll = async (question: string, pollType: string, options: string[]) => {
    if (!user) return null;
    const code = generateCode();
    const { data, error } = await supabase
      .from("live_polls")
      .insert({
        user_id: user.id,
        code,
        question,
        poll_type: pollType,
        options: options as any,
        status: "draft",
      })
      .select()
      .single();
    if (error) { console.error(error); return null; }
    await fetchPolls();
    return data as unknown as LivePoll;
  };

  const activatePoll = async (id: string) => {
    // Deactivate all other polls first
    if (user) {
      await supabase
        .from("live_polls")
        .update({ status: "draft" })
        .eq("user_id", user.id)
        .eq("status", "active");
    }
    const { error } = await supabase
      .from("live_polls")
      .update({ status: "active" })
      .eq("id", id);
    if (!error) await fetchPolls();
  };

  const closePoll = async (id: string) => {
    const { error } = await supabase
      .from("live_polls")
      .update({ status: "closed", closed_at: new Date().toISOString() })
      .eq("id", id);
    if (!error) await fetchPolls();
  };

  const resetPoll = async (id: string) => {
    await supabase.from("live_poll_votes").delete().eq("poll_id", id);
    await supabase
      .from("live_polls")
      .update({ status: "draft", total_votes: 0, closed_at: null })
      .eq("id", id);
    await fetchPolls();
  };

  const deletePoll = async (id: string) => {
    await supabase.from("live_polls").delete().eq("id", id);
    await fetchPolls();
  };

  return { polls, loading, createPoll, activatePoll, closePoll, resetPoll, deletePoll, fetchPolls };
}

export function usePollVoting(code: string) {
  const [poll, setPoll] = useState<LivePoll | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasVoted, setHasVoted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!code) return;
    const fetchPoll = async () => {
      const { data, error: fetchError } = await supabase
        .from("live_polls")
        .select("*")
        .eq("code", code.toUpperCase())
        .single();
      if (fetchError || !data) {
        setError("Poll not found");
      } else if (data.status !== "active") {
        setError("This poll is no longer active");
        setPoll(data as unknown as LivePoll);
      } else {
        setPoll(data as unknown as LivePoll);
      }
      setLoading(false);
    };
    fetchPoll();

    // Listen for poll status changes
    const channel = supabase
      .channel(`poll-status-${code}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "live_polls", filter: `code=eq.${code.toUpperCase()}` }, (payload) => {
        setPoll(payload.new as unknown as LivePoll);
        if (payload.new.status !== "active") {
          setError("This poll has been closed");
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [code]);

  const vote = async (optionIndex?: number, textResponse?: string) => {
    if (!poll || hasVoted) return;
    const voterId = getVoterId();
    const { error: voteError } = await supabase.from("live_poll_votes").insert({
      poll_id: poll.id,
      option_index: optionIndex ?? null,
      text_response: textResponse ?? null,
      voter_id: voterId,
    });
    if (voteError) {
      if (voteError.message.includes("duplicate") || voteError.message.includes("unique")) {
        setHasVoted(true);
      }
      return;
    }
    setHasVoted(true);
  };

  return { poll, loading, hasVoted, error, vote };
}

export function usePollResults(pollId: string | null) {
  const [results, setResults] = useState<PollResults>({ total: 0 });
  const [votes, setVotes] = useState<PollVote[]>([]);

  const computeResults = useCallback((voteList: PollVote[]) => {
    const counts: PollResults = { total: voteList.length };
    const wordMap = new Map<string, number>();

    voteList.forEach((v) => {
      if (v.option_index !== null) {
        counts[v.option_index] = (counts[v.option_index] || 0) + 1;
      }
      if (v.text_response) {
        const word = v.text_response.trim().toLowerCase();
        wordMap.set(word, (wordMap.get(word) || 0) + 1);
      }
    });

    if (wordMap.size > 0) {
      counts.wordCloud = Array.from(wordMap.entries())
        .map(([text, count]) => ({ text, count }))
        .sort((a, b) => b.count - a.count);
    }

    setResults(counts);
  }, []);

  useEffect(() => {
    if (!pollId) return;

    const fetchVotes = async () => {
      const { data } = await supabase
        .from("live_poll_votes")
        .select("*")
        .eq("poll_id", pollId);
      if (data) {
        const typed = data as unknown as PollVote[];
        setVotes(typed);
        computeResults(typed);
      }
    };
    fetchVotes();

    const channel = supabase
      .channel(`poll-votes-${pollId}`)
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "live_poll_votes", filter: `poll_id=eq.${pollId}` }, (payload) => {
        setVotes((prev) => {
          const updated = [...prev, payload.new as unknown as PollVote];
          computeResults(updated);
          return updated;
        });
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [pollId, computeResults]);

  return { results, votes };
}
