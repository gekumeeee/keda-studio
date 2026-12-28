// The impact numbers. "projects" and "clients" are counted from the work and
// clients in the admin, never typed; the others show what was typed, and only
// once they're switched on and have a value.
export const AUTO_KINDS = ['projects', 'clients'];

export function siteCounts(projects = [], clients = []) {
  return {
    // what the portfolio page shows: live, with a picture or a video
    projects: projects.filter((p) => p.status === 'live' && ((p.image || '').trim() || (p.video || '').trim())).length,
    clients: clients.length,
  };
}

export function visibleImpact(impact = [], counts = {}) {
  return impact
    .map((it) => (AUTO_KINDS.includes(it.kind) ? { ...it, value: counts[it.kind] ? String(counts[it.kind]) : '' } : it))
    .filter((it) => it.show && it.value);
}
