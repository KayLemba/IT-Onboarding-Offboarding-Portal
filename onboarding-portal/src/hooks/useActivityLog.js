import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';

const MOCK_LOG = [
  { id: 1, case_id: '1', actor: 'HR Admin',  action: 'created_case',   detail: 'Onboarding case created for Mwila Banda',         created_at: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 2, case_id: '1', actor: 'IT Admin',  action: 'checked_item',   detail: 'Completed: AD Account Creation',                  created_at: new Date(Date.now() - 86400000 * 2 + 3600000).toISOString() },
  { id: 3, case_id: '1', actor: 'IT Admin',  action: 'checked_item',   detail: 'Completed: Email Account Setup',                  created_at: new Date(Date.now() - 86400000 * 2 + 7200000).toISOString() },
  { id: 4, case_id: '1', actor: 'IT Admin',  action: 'checked_item',   detail: 'Completed: Asset Assignment — Laptop',            created_at: new Date(Date.now() - 86400000).toISOString() },
  { id: 5, case_id: '2', actor: 'HR Admin',  action: 'created_case',   detail: 'Offboarding case created for Chanda Mulenga',     created_at: new Date(Date.now() - 86400000 * 5).toISOString() },
  { id: 6, case_id: '2', actor: 'IT Admin',  action: 'completed_case', detail: 'All offboarding tasks completed for Chanda Mulenga', created_at: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 7, case_id: '3', actor: 'HR Admin',  action: 'created_case',   detail: 'Onboarding case created for Natasha Phiri',       created_at: new Date(Date.now() - 3600000).toISOString() },
];

export function useActivityLog() {
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLogs(MOCK_LOG);
      setLoading(false);
      return;
    }
    (async () => {
      const { data } = await supabase
        .from('activity_log')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(200);
      setLogs(data || []);
      setLoading(false);
    })();
  }, []);

  const addLog = useCallback(async (entry) => {
    const newEntry = { ...entry, id: Date.now(), created_at: new Date().toISOString() };
    setLogs((prev) => [newEntry, ...prev]);
    if (!isSupabaseConfigured) return;
    await supabase.from('activity_log').insert([{
      case_id:    entry.case_id || null,
      actor:      entry.actor,
      action:     entry.action,
      detail:     entry.detail,
    }]);
  }, []);

  return { logs, loading, addLog };
}
