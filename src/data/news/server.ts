import "server-only";

import { getDataConfig } from "../config";
import type { NewsListQuery } from "./contracts";
import { createHttpNewsRepository } from "./http-repository";
import { createMockNewsRepository } from "./mock-repository";

function getNewsSource() {
  const config = getDataConfig();
  if (config.sources.news === "mock") {
    return { repository: createMockNewsRepository(config.scenarios.news), signal: undefined };
  }

  return { repository: createHttpNewsRepository(config.apiEnvironment), signal: AbortSignal.timeout(10_000) };
}

export function getNewsList(query: NewsListQuery) {
  const { repository, signal } = getNewsSource();
  return repository.getNewsList(query, signal);
}

export function getNewsDetail(id: string) {
  const { repository, signal } = getNewsSource();
  return repository.getNewsDetail(id, signal);
}
