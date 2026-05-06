import { AnalyticsDataPoint } from "./AnalyticsChart";

/**
 * Normalises the analytics API response into { month: string, count: number }[].
 *
 * The server now returns: { success: true, last12Months: [{ month, count }, ...] }
 *
 * We also handle the old nested shapes as a fallback so nothing breaks if the
 * server hasn't restarted yet.
 */
export function normaliseAnalytics(data: unknown): AnalyticsDataPoint[] {
    if (!data || typeof data !== "object") return [];

    const obj = data as Record<string, unknown>;

    // Primary shape: { last12Months: [...] }
    if (Array.isArray(obj.last12Months)) {
        return obj.last12Months.map(coerce);
    }

    // Legacy nested shapes: { users: { last12Months } }, { courses: ... }, etc.
    const nestedKeys = ["users", "courses", "orders"];
    for (const key of nestedKeys) {
        const nested = obj[key];
        if (nested && typeof nested === "object") {
            const inner = (nested as Record<string, unknown>).last12Months;
            if (Array.isArray(inner)) return inner.map(coerce);
        }
    }

    // Last resort: find any array whose items have a "month" field
    for (const val of Object.values(obj)) {
        if (Array.isArray(val) && val.length > 0 && "month" in (val[0] as object)) {
            return val.map(coerce);
        }
    }

    return [];
}

/** Ensure count is always a number regardless of what the server sends. */
function coerce(item: unknown): AnalyticsDataPoint {
    const i = item as Record<string, unknown>;
    return {
        month: String(i.month ?? ""),
        count: Number(i.count ?? 0),
    };
}
