import type { Connector } from "./types.ts";

const connectors = new Map<string, Connector>();

/** Register a connector. Third-party plugins call this from their entry module. */
export function registerConnector(connector: Connector): void {
  if (connectors.has(connector.service)) {
    throw new Error(`Connector already registered for service "${connector.service}"`);
  }
  connectors.set(connector.service, connector);
}

export function getConnector(service: string): Connector | undefined {
  return connectors.get(service);
}

export function listConnectors(): Connector[] {
  return [...connectors.values()];
}
