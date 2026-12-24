import source from "../../data/doctor-specialties/nh-specialties.json" with { type: "json" };

export interface SpecialtyNode {
  id: string;
  label: string;
  path: string[];
  level: 1 | 2 | 3;
  children: SpecialtyNode[];
}

const normalize = (value: string) => value.trim().toLocaleLowerCase("en").replace(/\s+/g, " ");
const aliases = source.aliases as Record<string, Record<string, string | null>>;
const levels = [1, 2, 3] as const;
const aliasIndex = new Map<number, Map<string, string | null>>();
for (const level of levels) {
  const entries = new Map<string, string | null>();
  for (const [key, value] of Object.entries(aliases[`L${level}`] ?? {})) {
    const name = normalize(key);
    if (!entries.has(name)) entries.set(name, value);
  }
  aliasIndex.set(level, entries);
}

export function canonicalSpecialty(value: string, level: number): string | null {
  const alias = aliasIndex.get(level)?.get(normalize(value));
  return alias === undefined ? value : alias;
}

// Compatibility with the existing directory's clinician-role labels. These
// resolve only to broad L1/L2 branches, never to an inferred subspecialty.
const legacyBranches: Record<string, string> = {
  cardiologist: "Cardiology", orthopaedician: "Orthopaedic Surgery", oncologist: "Oncology/Cancer Care",
  neurologist: "Neurology", pediatrician: "Paediatric Medicine", "cardiac surgeon": "Cardiac Surgery",
  "general surgeon": "General Surgery", "vascular surgeon": "Vascular & Endovascular Surgery",
  "plastic surgeon": "Plastic Surgery", gastroenterologist: "Medical Gastroenterology",
  pulmonologist: "Pulmonology", endocrinologist: "Endocrinology, Diabetes & Metabolic Medicine",
  nephrologist: "Nephrology", urologist: "Urology", gynecologist: "Gynaecology",
  "ent specialist": "ENT", dermatologist: "Dermatology & Cosmetology",
};

export const specialtyTree: SpecialtyNode[] = [];
export const specialtyNodes = new Map<string, SpecialtyNode>();
for (const row of source.paths) {
  let siblings = specialtyTree;
  const path: string[] = [];
  for (const level of levels) {
    const raw = row[`L${level}`];
    if (!raw) break;
    const label = canonicalSpecialty(raw, level);
    if (!label) break;
    path.push(label);
    const id = `nhs:${path.map(encodeURIComponent).join("/")}`;
    let node = specialtyNodes.get(id);
    if (!node) {
      node = { id, label, path: [...path], level, children: [] };
      siblings.push(node);
      specialtyNodes.set(id, node);
    }
    siblings = node.children;
  }
}

export const specialtyLabel = (value: string) => specialtyNodes.get(value)?.label ?? value;
export const specialtyPathLabel = (value: string) => specialtyNodes.get(value)?.path.join(" › ") ?? value;
const contains = (parent: SpecialtyNode, child: SpecialtyNode) => child.path.length >= parent.path.length && parent.path.every((part, index) => child.path[index] === part);

// Index only the supplied taxonomy. Doctor eligibility and hospital counts
// stay live, while each clinical label is resolved once across all filters.
const labels = new Map<string, SpecialtyNode[]>();
for (const node of specialtyNodes.values()) {
  const key = normalize(node.label);
  const nodes = labels.get(key) ?? [];
  nodes.push(node);
  labels.set(key, nodes);
}
const knownLabels = new Set<string>();
const selectionIds = new Map<string, string[]>();
const matchingIds = new Map<string, Set<string>>();
const keys = new Set([...labels.keys(), ...Object.keys(legacyBranches)]);
for (const aliasesByLevel of aliasIndex.values()) {
  for (const key of aliasesByLevel.keys()) keys.add(key);
}
for (const key of keys) {
  const clinical = levels.flatMap(level => {
    const name = canonicalSpecialty(key, level);
    return name ? labels.get(normalize(name))?.filter(node => node.level === level) ?? [] : [];
  });
  if (clinical.length) knownLabels.add(key);
  // A role like "cardiologist" identifies a branch, never an inferred L3.
  const broad = legacyBranches[key];
  const nodes = broad ? labels.get(normalize(broad))?.filter(node => node.level < 3) ?? [] : clinical;
  if (!nodes.length) continue;
  const deepest = Math.max(...nodes.map(node => node.level));
  selectionIds.set(key, nodes.filter(node => node.level === deepest).map(node => node.id));
  const ids = new Set<string>();
  for (const node of nodes) {
    // Separators inside labels are URI-encoded in the node ID.
    const path = node.id.split("/");
    for (let n = 1; n <= path.length; n++) ids.add(path.slice(0, n).join("/"));
  }
  matchingIds.set(key, ids);
}

const noMatches = new Set<string>();
export function matchingSpecialtyIds(name: string): ReadonlySet<string> {
  return matchingIds.get(normalize(name)) ?? noMatches;
}

/** Legacy URLs with a known clinical label resolve to its most specific supplied level. */
export function resolveSpecialtySelection(selected: readonly string[]): string[] {
  return [...new Set(selected.flatMap(value =>
    specialtyNodes.has(value) ? [value] : selectionIds.get(normalize(value)) ?? [value]))];
}

export function specialtyState(node: SpecialtyNode, selected: readonly string[]): "checked" | "mixed" | "empty" {
  return selected.length ? selectionState(node, resolveSpecialtySelection(selected)) : "empty";
}

function selectionState(node: SpecialtyNode, selected: readonly string[]): "checked" | "mixed" | "empty" {
  if (selected.some(id => { const parent = specialtyNodes.get(id); return parent ? contains(parent, node) : false; })) return "checked";
  const states = node.children.map(child => selectionState(child, selected));
  if (states.length && states.every(state => state === "checked")) return "checked";
  return states.some(state => state !== "empty") ? "mixed" : "empty";
}
/** Store a compact selection frontier; removing a child expands a selected ancestor into its remaining branches. */
export function toggleSpecialty(selected: readonly string[], node: SpecialtyNode): string[] {
  selected = resolveSpecialtySelection(selected);
  if (specialtyState(node, selected) !== "checked") {
    return [...selected.filter(id => { const child = specialtyNodes.get(id); return !child || !contains(node, child); }), node.id];
  }
  const subtract = (parent: SpecialtyNode): string[] => {
    if (contains(node, parent)) return [];
    if (contains(parent, node)) return parent.children.flatMap(subtract);
    return [parent.id];
  };
  return [...new Set(selected.flatMap(id => {
    const parent = specialtyNodes.get(id);
    return parent ? subtract(parent) : normalize(id) === normalize(node.label) ? [] : [id];
  }))];
}

/** Prefer structured names: clinical labels can themselves contain commas and slashes. */
export function doctorSpecialtyNames(doctor: { speciality: string; specialtyNames?: readonly string[] }): readonly string[] {
  if (doctor.specialtyNames?.length) return doctor.specialtyNames;
  if (knownLabels.has(normalize(doctor.speciality))) return [doctor.speciality];
  return doctor.speciality.split(/\s*[,|/]\s*/).filter(Boolean);
}

export function matchesSpecialtySelection(names: readonly string[], selected: readonly string[]): boolean {
  return !selected.length || selected.some(id => {
    const node = specialtyNodes.get(id);
    return names.some(name => node ? matchingSpecialtyIds(name).has(node.id) : normalize(name) === normalize(id));
  });
}

export function specialtySearchMatches(node: SpecialtyNode, query: string): boolean {
  const terms = normalize(query).split(" ").filter(Boolean);
  const names = [...node.path];
  node.path.forEach((label, index) => {
    for (const [alias, canonical] of Object.entries(aliases[`L${index + 1}`] ?? {})) if (canonical === label) names.push(alias);
  });
  return terms.every(term => normalize(names.join(" ")).includes(term));
}
