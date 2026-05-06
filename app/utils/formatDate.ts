/**
 * Format a date string for display in the UI.
 *
 * Always uses the "en-US" locale with an explicit UTC-based approach so the
 * output is identical on the server (Node.js) and the client regardless of
 * the system timezone — preventing React hydration mismatches.
 *
 * Returns "—" for invalid/empty input.
 */
export function formatDate(dateStr: string): string {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "—";

    // Use UTC values so server and client always agree on the date parts
    const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    const month = months[d.getUTCMonth()];
    const day   = d.getUTCDate();
    const year  = d.getUTCFullYear();

    return `${month} ${day}, ${year}`;
}
