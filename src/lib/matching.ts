export type MatchUser = {
  id: string;
  currentHospitalId: string;
  expectedHospitalId: string;
};

export type MutualCycle = {
  memberIds: string[];
  type: "direct" | "triangle" | "square";
};

function canonicalize(ids: string[]) {
  return [...new Set(ids)].sort().join("|");
}

export function findMutualCycles(users: MatchUser[], currentUserId: string): MutualCycle[] {
  const byId = new Map(users.map((user) => [user.id, user]));
  if (!byId.has(currentUserId)) return [];

  const outgoing = new Map<string, string[]>();
  for (const source of users) {
    const targets = users
      .filter((target) => target.id !== source.id && target.currentHospitalId === source.expectedHospitalId)
      .map((target) => target.id);
    outgoing.set(source.id, targets);
  }

  const matches = new Map<string, MutualCycle>();

  function search(path: string[], visited: Set<string>) {
    const sourceId = path[path.length - 1];

    for (const targetId of outgoing.get(sourceId) ?? []) {
      if (targetId === currentUserId) {
        const cycle = [...path];
        if (cycle.length >= 2 && cycle.length <= 4) {
          const key = canonicalize(cycle);
          matches.set(key, {
            memberIds: cycle,
            type: cycle.length === 2 ? "direct" : cycle.length === 3 ? "triangle" : "square",
          });
        }
        continue;
      }

      if (visited.has(targetId) || path.length >= 4) continue;

      visited.add(targetId);
      path.push(targetId);
      search(path, visited);
      path.pop();
      visited.delete(targetId);
    }
  }

  search([currentUserId], new Set([currentUserId]));

  return [...matches.values()].sort((a, b) => a.memberIds.join("|").localeCompare(b.memberIds.join("|")));
}
