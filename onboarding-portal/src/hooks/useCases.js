import { useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabaseClient';
import { deriveStatus } from '../lib/utils';

export function useCases() {
  const [cases,   setCases]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  /* ── LOAD ── */
  useEffect(() => {
    if (!isSupabaseConfigured) {
      setCases([]);
      setLoading(false);
      return;
    }
    (async () => {
      const { data: casesData, error: casesErr } = await supabase
        .from('cases')
        .select('*')
        .order('created_at', { ascending: false });
      if (casesErr) { setError(casesErr.message); setLoading(false); return; }

      const { data: items } = await supabase
        .from('checklist_items')
        .select('*')
        .order('sort_order');

      const merged = (casesData || []).map((c) => ({
        ...c,
        checklist: (items || []).filter((i) => i.case_id === c.id),
      }));
      setCases(merged);
      setLoading(false);
    })();
  }, []);

  /* ── CREATE CASE ── */
  const createCase = useCallback(async (newCase) => {
    if (!isSupabaseConfigured) {
      setCases((prev) => [newCase, ...prev]);
      return newCase;
    }

    const { checklist, ...caseFields } = newCase;

    const insertRow = {
      id:            caseFields.id,
      type:          caseFields.type,
      employee_name: caseFields.employee_name,
      department:    caseFields.department,
      position:      caseFields.position,
      email:         caseFields.email      || null,
      phone:         caseFields.phone      || null,
      supervisor:    caseFields.supervisor || null,
      start_date:    caseFields.start_date || null,
      status:        caseFields.status,
      notes:         caseFields.notes      || null,
      signature:     caseFields.signature    || null,
      it_signature:  caseFields.it_signature || null,
      created_by:    caseFields.created_by,
    };

    const { data, error: err } = await supabase
      .from('cases')
      .insert([insertRow])
      .select()
      .single();
    if (err) throw new Error(err.message);

    const itemRows = checklist.map((c) => ({ ...c, case_id: data.id }));
    const { error: itemErr } = await supabase
      .from('checklist_items')
      .insert(itemRows);
    if (itemErr) throw new Error(itemErr.message);

    const full = { ...data, checklist };
    setCases((prev) => [full, ...prev]);
    return full;
  }, []);

  /* ── UPDATE CASE ── */
  const updateCase = useCallback(async (updated) => {
    setCases((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    if (!isSupabaseConfigured) return;

    const { checklist, ...caseFields } = updated;
    await supabase.from('cases').update({
      employee_name: caseFields.employee_name,
      department:    caseFields.department,
      position:      caseFields.position,
      email:         caseFields.email      || null,
      phone:         caseFields.phone      || null,
      supervisor:    caseFields.supervisor || null,
      start_date:    caseFields.start_date || null,
      notes:         caseFields.notes      || null,
      status:        caseFields.status,
      signature:     caseFields.signature    || null,
      it_signature:  caseFields.it_signature || null,
    }).eq('id', caseFields.id);

    for (const item of checklist) {
      await supabase.from('checklist_items').update({
        done:    item.done,
        done_by: item.done_by,
        done_at: item.done_at,
      }).eq('id', item.id);
    }
  }, []);

  /* ── DELETE CASE ── */
  const deleteCase = useCallback(async (caseId) => {
    setCases((prev) => prev.filter((c) => c.id !== caseId));
    if (!isSupabaseConfigured) return;
    await supabase.from('cases').delete().eq('id', caseId);
  }, []);

  /* ── TOGGLE CHECKLIST ITEM ── */
  const toggleItem = useCallback((caseId, itemId, actorName = 'IT Admin') => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const checklist = c.checklist.map((item) =>
          item.id === itemId
            ? {
                ...item,
                done:    !item.done,
                done_by: !item.done ? actorName : null,
                done_at: !item.done ? new Date().toISOString() : null,
              }
            : item
        );
        const status  = deriveStatus(checklist);
        const updated = { ...c, checklist, status };
        if (isSupabaseConfigured) updateCase(updated);
        return updated;
      })
    );
  }, [updateCase]);

  /* ── SAVE SIGNATURE ── */
  const saveSignature = useCallback((caseId, sig, field = 'signature') => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        const updated = { ...c, [field]: sig };
        if (isSupabaseConfigured) updateCase(updated);
        return updated;
      })
    );
  }, [updateCase]);

  return { cases, loading, error, createCase, updateCase, deleteCase, toggleItem, saveSignature };
}
