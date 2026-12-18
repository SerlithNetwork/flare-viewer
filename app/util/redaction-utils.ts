import * as z from "zod";

export const redactionPatternSchema = z
  .string()
  .trim()
  .min(1, "Must not be empty")
  .max(128, "Must be at most 128 characters long")
  .refine((v) => !/\s/.test(v), "Must not contain whitespace")
  .refine((v) => !/[:=#]/.test(v), "Must not contain : = or #")
  .refine(
    (v) => v.split(".").every((segment) => segment.length > 0),
    "Must not have empty segments (leading, trailing or doubled dots)",
  );

export const redactionPatternHint =
  "Key path, matched at any depth. * is a wildcard: rcon.password, seed-*, feature-seeds.*";
