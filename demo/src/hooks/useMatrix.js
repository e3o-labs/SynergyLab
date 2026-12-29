import { useEffect, useMemo, useState } from 'react';

import { getMatrix, normalizeMatrixDisplayMode } from '../api/apiClient.js';
import { normalizeRows, normalizeUser } from '../lib/dashboardModel.js';
import { applyScores, upsertPerson } from '../lib/teamSimulator.js';

// People on the synergy matrix: loading, display mode and the selected person.
export function useMatrix({ isConfigured, authRole, userId }) {
    const [people, setPeople] = useState([]);
    const [selected, setSelected] = useState(null);
    const [status, setStatus] = useState({ error: null, loading: false });
    // null until someone picks a mode: managers and admins then get the weighted
    // mix. normalizeMatrixDisplayMode keeps every other role on self_only.
    const [requestedMode, setDisplayMode] = useState(null);
    const displayMode = normalizeMatrixDisplayMode(requestedMode ?? 'weighted_mix', authRole ?? 'user');

    // Another account (or nobody) must not see what the last one had on screen.
    const [ownerId, setOwnerId] = useState(userId);
    if (ownerId !== userId) {
        setOwnerId(userId);
        setPeople([]);
        setSelected(null);
        setDisplayMode(null);
    }

    useEffect(() => {
        if (!isConfigured) return;
        let cancelled = false;
        const loadMatrix = async () => {
            try {
                setStatus({ error: null, loading: true });
                const res = await getMatrix({ displayMode, appRole: authRole ?? 'user' });
                const mapped = normalizeRows(res).map(normalizeUser);
                if (!cancelled) {
                    setPeople(mapped);
                    setStatus({ error: null, loading: false });
                }
            } catch (err) {
                if (!cancelled) {
                    setPeople([]);
                    setStatus({ error: err.message, loading: false });
                }
            }
        };
        loadMatrix();
        return () => {
            cancelled = true;
        };
    }, [authRole, displayMode, isConfigured, userId]);

    // Prefer the live matrix row so score changes show in the detail panel.
    const selectedPerson = useMemo(() => {
        if (!selected) return null;
        return people.find((person) => person.id === selected.id) ?? selected;
    }, [people, selected]);

    return {
        people,
        status,
        displayMode,
        setDisplayMode,
        selectedPerson,
        selectPerson: setSelected,
        savePerson: (entry) => setPeople((prev) => upsertPerson(prev, entry)),
        updatePersonProfile: ({ id, name, role }) => setPeople((prev) => prev.map((person) => (
            person.id === id ? { ...person, name, role } : person
        ))),
        updatePersonScores: (id, xScore, yScore) => {
            setPeople((prev) => applyScores(prev, id, xScore, yScore));
            setSelected((prev) => (prev ? applyScores([prev], id, xScore, yScore)[0] : prev));
        },
    };
}
