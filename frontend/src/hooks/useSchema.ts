/* ═══════════════════════════════════════════════════
   useSchema hook — fetch + cache schema from backend
   ═══════════════════════════════════════════════════ */

import { useState, useEffect, useCallback } from "react";
import { fetchSchema, fetchTableDetail } from "../api/client";
import type { SchemaResponse, TableDetailResponse } from "../types";

export function useSchema() {
    const [schema, setSchema] = useState<SchemaResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const loadSchema = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await fetchSchema();
            setSchema(data);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Failed to load schema");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSchema();
    }, [loadSchema]);

    const getTableDetail = useCallback(
        async (tableName: string): Promise<TableDetailResponse | null> => {
            try {
                return await fetchTableDetail(tableName);
            } catch {
                return null;
            }
        },
        []
    );

    return { schema, loading, error, refetch: loadSchema, getTableDetail };
}
