import type { Project } from "./types";

export type KindFilter = "all" | Project["kind"];

/** HAL's filter: ids of the projects that match a kind and (optionally) a technology. */
export function filterProjects(list: Pick<Project, "id" | "kind" | "stack">[], kind: KindFilter, tech: string | "any"): string[] {
  return list
    .filter((p) => (kind === "all" || p.kind === kind) && (tech === "any" || p.stack.includes(tech)))
    .map((p) => p.id);
}
