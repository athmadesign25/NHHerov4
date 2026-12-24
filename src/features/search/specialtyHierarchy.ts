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
export function canonicalSpecialty(value: string, level: number): string | null {
  const alias = Object.entries(aliases[`L${level}`] ?? {}).find(([name]) => normalize(name) === normalize(value));
  return alias ? alias[1] : value;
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
  for (const level of [1, 2, 3] as const) {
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

/** Legacy URLs with a known clinical label resolve to its most specific supplied level. */
export function resolveSpecialtySelection(selected: readonly string[]): string[] {
  return [...new Set(selected.flatMap(value => {
    if (specialtyNodes.has(value)) return [value];
    const broad = legacyBranches[normalize(value)];
    const matches = [...specialtyNodes.values()].filter(node => broad
      ? node.level < 3 && normalize(broad) === normalize(node.label)
      : normalize(canonicalSpecialty(value, node.level) ?? "") === normalize(node.label));
    const level = Math.max(...matches.map(node => node.level));
    return matches.length ? matches.filter(node => node.level === level).map(node => node.id) : [value];
  }))];
}

export function specialtyState(node: SpecialtyNode, selected: readonly string[]): "checked" | "mixed" | "empty" {
  return selectionState(node, resolveSpecialtySelection(selected));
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

function nameMatchesNode(name: string, node: SpecialtyNode): boolean {
  const broad = legacyBranches[normalize(name)];
  if (broad) return (node.level < 3 && normalize(broad) === normalize(node.label)) || node.children.some(child => nameMatchesNode(name, child));
  const canonical = canonicalSpecialty(name, node.level);
  return Boolean(canonical && normalize(canonical) === normalize(node.label)) || node.children.some(child => nameMatchesNode(name, child));
}

/** Prefer structured names: clinical labels can themselves contain commas and slashes. */
export function doctorSpecialtyNames(doctor: { speciality: string; specialtyNames?: readonly string[] }): readonly string[] {
  if (doctor.specialtyNames?.length) return doctor.specialtyNames;
  if ([...specialtyNodes.values()].some(node => normalize(canonicalSpecialty(doctor.speciality, node.level) ?? "") === normalize(node.label))) return [doctor.speciality];
  return doctor.speciality.split(/\s*[,|/]\s*/).filter(Boolean);
}

export function matchesSpecialtySelection(names: readonly string[], selected: readonly string[]): boolean {
  return !selected.length || selected.some(id => {
    const node = specialtyNodes.get(id);
    return names.some(name => node ? nameMatchesNode(name, node) : normalize(name) === normalize(id));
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
