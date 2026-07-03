import { configure, getConsoleSink } from "@logtape/logtape";

export async function configureLogging(level: "debug" | "info" | "warning" = "info") {
  await configure({
    sinks: { console: getConsoleSink() },
    loggers: [
      { category: "fedify", sinks: ["console"], lowestLevel: level },
      { category: ["logtape", "meta"], sinks: [], lowestLevel: "warning" },
    ],
  });
}
