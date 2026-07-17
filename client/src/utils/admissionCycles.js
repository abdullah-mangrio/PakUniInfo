export function parseAdmissionCycles(raw) {
  if (!raw || !raw.trim()) return undefined;

  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const cycles = [];

  for (const line of lines) {
    const parts = line.split("|").map((part) => part.trim());
    if (!parts[0]) continue;

    const [name, openDateStr, deadlineStr, notes] = parts;
    const cycle = { name };

    if (openDateStr) {
      const openDate = new Date(openDateStr);
      if (!Number.isNaN(openDate.getTime())) {
        cycle.applicationOpenDate = openDate.toISOString();
      }
    }

    if (deadlineStr) {
      const deadline = new Date(deadlineStr);
      if (!Number.isNaN(deadline.getTime())) {
        cycle.applicationDeadline = deadline.toISOString();
      }
    }

    if (notes) cycle.notes = notes;
    cycles.push(cycle);
  }

  return cycles.length > 0 ? cycles : undefined;
}

export function formatAdmissionCycles(cycles) {
  if (!Array.isArray(cycles) || cycles.length === 0) return "";

  return cycles
    .map((cycle) => {
      const name = cycle.name || "";
      const open = cycle.applicationOpenDate
        ? new Date(cycle.applicationOpenDate)
        : null;
      const deadline = cycle.applicationDeadline
        ? new Date(cycle.applicationDeadline)
        : null;
      const openStr =
        open && !Number.isNaN(open.getTime())
          ? open.toISOString().slice(0, 10)
          : "";
      const deadlineStr =
        deadline && !Number.isNaN(deadline.getTime())
          ? deadline.toISOString().slice(0, 10)
          : "";

      return [name, openStr, deadlineStr, cycle.notes || ""]
        .join(" | ")
        .trim();
    })
    .join("\n");
}
