import "server-only";

import { getDataConfig } from "../config";
import type { NewsListQuery } from "./contracts";
import { createHttpNewsRepository } from "./http-repository";
import { createMockNewsRepository } from "./mock-repository";

export function getNewsList(query: NewsListQuery) {
  const config = getDataConfig();
  if (config.sources.news === "mock") return createMockNewsRepository(config.scenarios.news).getNewsList(query);

  return createHttpNewsRepository(config.apiEnvironment).getNewsList(query, AbortSignal.timeout(10_000));
}
