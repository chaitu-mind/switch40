import { transform } from "sucrase";

/** Removes TypeScript types. It does not type-check. */
export const stripTypes = (ts: string): string =>
  transform(ts, { transforms: ["typescript"], disableESTransforms: true }).code;
