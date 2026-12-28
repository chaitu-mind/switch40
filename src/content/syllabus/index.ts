import type { Topic } from "../types";
import { aws } from "./aws";
import { data } from "./data";
import { hld, lld } from "./design";
import { htmlcss } from "./htmlcss";
import { javascript } from "./javascript";
import { leadership } from "./leadership";
import { nextjs } from "./nextjs";
import { node } from "./node";
import { react } from "./react";
import { typescript } from "./typescript";

export const TOPICS: Topic[] = [
  ...javascript,
  ...typescript,
  ...react,
  ...nextjs,
  ...htmlcss,
  ...node,
  ...data,
  ...aws,
  ...hld,
  ...lld,
  ...leadership,
];

export const TOPIC_BY_ID = new Map(TOPICS.map((t) => [t.id, t]));
