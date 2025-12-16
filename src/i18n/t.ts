// src/i18n/t.ts
import { ru, RuDict } from "./ru";

type Path = string;

function get(obj: any, path: Path): unknown {
  return path.split(".").reduce((acc, key) => (acc ? acc[key] : undefined), obj);
}

export function t(path: keyof RuDict | string, fallback?: string): string {
  const v = get(ru, path);
  if (typeof v === "string") return v;
  return fallback ?? String(path);
}

