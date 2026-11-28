import type { SearchMode } from "./ai-search-mode.js";

// The search mode in force now. The platform page can switch the embedding provider, so
// a caller asks per call rather than holding the one the process booted with.
export abstract class AiSearchModeResolver {
  // One mode for the life of the process: tests, scripts, and a deployment with no page.
  public static fixed(mode: SearchMode): AiSearchModeResolver {
    return { current: () => Promise.resolve(mode) };
  }

  public abstract current(): Promise<SearchMode>;
}
