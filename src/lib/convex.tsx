import { ConvexProvider, ConvexReactClient } from "convex/react";
import { anyApi } from "convex/server";
import type { ReactNode } from "react";

const convexUrl = import.meta.env.PUBLIC_CONVEX_URL as string | undefined;

export const api = anyApi;
export const isConvexConfigured = Boolean(
  convexUrl && convexUrl.startsWith("https://") && convexUrl.includes(".convex.cloud"),
);

const client = isConvexConfigured && convexUrl ? new ConvexReactClient(convexUrl) : null;

export function ConvexBoundary({ children }: { children: ReactNode }) {
  if (!client) {
    throw new Error("Convex is not configured. Set PUBLIC_CONVEX_URL before using Convex forms.");
  }
  return <ConvexProvider client={client}>{children}</ConvexProvider>;
}
