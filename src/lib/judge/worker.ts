import { runTests } from "./core";

self.onmessage = (e: MessageEvent<Parameters<typeof runTests>>) => {
  self.postMessage(runTests(...e.data));
};
