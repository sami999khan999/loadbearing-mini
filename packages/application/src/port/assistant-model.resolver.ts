import type { AssistantModel } from "./assistant.model.js";

// The chat model and limits in force now: the platform page can change either without a
// restart. A null model is the feature switched off.
export interface ResolvedAssistant {
  readonly model: AssistantModel | null;
  readonly maxOutputTokens: number;
  // Zero is no cap.
  readonly orgDailyTokens: number;
  readonly activePerUser: number;
}

export abstract class AssistantModelResolver {
  // One answer for the life of the process: tests, scripts, and a deployment with no page.
  public static fixed(resolved: ResolvedAssistant): AssistantModelResolver {
    return { current: () => Promise.resolve(resolved) };
  }

  public abstract current(): Promise<ResolvedAssistant>;
}
