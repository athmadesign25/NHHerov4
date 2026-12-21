import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export function resolve(specifier, context, nextResolve) {
  const candidate = specifier.startsWith("@/") ? path.join(root, "src", specifier.slice(2))
    : specifier.startsWith(".") && context.parentURL?.startsWith(pathToFileURL(root).href) && !context.parentURL.includes("/node_modules/")
      ? fileURLToPath(new URL(specifier, context.parentURL)) : null;
  if (candidate) {
    for (const extension of ["", ".ts", ".tsx"]) {
      if (existsSync(candidate + extension)) return nextResolve(pathToFileURL(candidate + extension).href, context);
    }
  }
  return nextResolve(specifier, context);
}

export function load(url, context, nextLoad) {
  if (!url.startsWith(pathToFileURL(root).href) || url.includes("/node_modules/")) return nextLoad(url, context);
  if (url.endsWith(".module.css")) return { format: "module", shortCircuit: true,
    source: "export default new Proxy({}, { get: (_, key) => String(key) });" };
  if (url.endsWith(".json")) return { format: "module", shortCircuit: true,
    source: "export default " + readFileSync(fileURLToPath(url), "utf8") + ";" };
  if (/\.tsx?$/.test(url)) return { format: "module", shortCircuit: true,
    source: ts.transpileModule(readFileSync(fileURLToPath(url), "utf8"), {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
    }).outputText };
  return nextLoad(url, context);
}
