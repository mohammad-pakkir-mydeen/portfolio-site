/** Role-based access control: people get a role, roles get permissions, and the rest is refused. */
export const roles = ["Viewer", "Support", "Manager"] as const; // Each role includes the ones before it.
export const actions = ["View orders", "Refund an order", "Edit customer data", "Export reports"] as const;

export type Role = (typeof roles)[number];
export type Action = (typeof actions)[number];
export type Policy = Record<Role, readonly Action[]>;

export interface AccessSystem {
  /** `code`: rules are part of the program. `service`: the program asks a central service. */
  rulesIn: "code" | "service";
  /** What the table says. */
  policy: Policy;
  /** What the running portal obeys. */
  live: Policy;
}

export const createSystem = (): AccessSystem => {
  const policy: Policy = {
    Viewer: ["View orders"],
    Support: ["Refund an order"],
    Manager: ["Export reports"],
  };
  return { rulesIn: "service", policy, live: policy };
};

/** The role that brings the permission, or null when nobody granted it. */
export function grantedBy(policy: Policy, role: Role, action: Action): Role | null {
  if (policy[role].includes(action)) return role;
  return roles.slice(0, roles.indexOf(role)).find((lower) => policy[lower].includes(action)) ?? null;
}

export function toggleGrant(system: AccessSystem, role: Role, action: Action): AccessSystem {
  const own = system.policy[role];
  const policy = {
    ...system.policy,
    [role]: own.includes(action) ? own.filter((item) => item !== action) : [...own, action],
  };
  return { ...system, policy, live: system.rulesIn === "service" ? policy : system.live };
}

/** The central service always answers with the newest rules, so moving to it needs no deploy later. */
export const moveRules = (system: AccessSystem, rulesIn: AccessSystem["rulesIn"]): AccessSystem => ({
  ...system,
  rulesIn,
  live: rulesIn === "service" ? system.policy : system.live,
});

/** Puts the rules that were built into the running portal. */
export const deploy = (system: AccessSystem, built: Policy): AccessSystem => ({ ...system, live: built });

export const isWaiting = ({ policy, live }: AccessSystem) =>
  roles.some((role) => actions.some((action) => policy[role].includes(action) !== live[role].includes(action)));
