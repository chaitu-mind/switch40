import { hldExercises } from "./hld";
import { lldExercises } from "./lld";

export const EXERCISES = [...hldExercises, ...lldExercises];
export const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));
