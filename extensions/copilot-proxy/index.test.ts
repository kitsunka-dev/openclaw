// Copilot Proxy tests cover index plugin behavior.
import {
  createRuntimeEnv,
  createTestWizardPrompter,
  registerSingleProviderPlugin,
  resolveProviderPluginChoice,
} from "openclaw/plugin-sdk/plugin-test-runtime";
import { describe, expect, it, vi } from "vitest";
import copilotProxyPlugin from "./index.js";
import manifest from "./openclaw.plugin.json" with { type: "json" };

type TextPrompt = { message: string; initialValue?: string; validate?: (value: string) => unknown };

function createPrompterWithAnswers(answers: { baseUrl: string; models: string }) {
  const prompts: TextPrompt[] = [];
  const text = vi.fn(async (prompt: TextPrompt) => {
    prompts.push(prompt);
    return prompts.length === 1 ? answers.baseUrl : answers.models;
  });
  return { prompter: createTestWizardPrompter({ text: text as never }), prompts };
}

async function runLocalAuth(answers: { baseUrl: string; models: string }) {
  const provider = await registerSingleProviderPlugin(copilotProxyPlugin);
  const method = provider.auth.find(({ id }) => id === "local");
  if (!method) {
    throw new Error("expected copilot-proxy local auth method");
  }
  const { prompter, prompts } = createPrompterWithAnswers(answers);
  const result = await method.run({
    config: {},
    opts: {},
    env: {},
    runtime: createRuntimeEnv(),
    prompter,
    secretInputMode: "plaintext",
    isRemote: false,
    openUrl: async () => {
      throw new Error("Unexpected browser auth");
    },
  } as never);
  return { provider, result, prompts };
}

describe("copilot-proxy provider plugin", () => {
  it("registers the local proxy provider and matches its manifest", async () => {
    const provider = await registerSingleProviderPlugin(copilotProxyPlugin);

    expect(provider.id).toBe("copilot-proxy");
    expect(provider.label).toBe("Copilot Proxy");
    expect(manifest.id).toBe(provider.id);
    expect(manifest.providers).toEqual([provider.id]);

    const choice = resolveProviderPluginChoice({
      providers: [provider],
      choice: "copilot-proxy",
    });
    expect(choice?.method.id).toBe("local");
  });

  it("writes the normalized base URL and deduplicated model list to config", async () => {
    const { result } = await runLocalAuth({
      baseUrl: "  http://127.0.0.1:4141//  ",
      models: "gpt-5-mini,\n claude-opus-4.6 , gpt-5-mini ,",
    });

    expect(result.configPatch).toEqual({
      models: {
        providers: {
          "copilot-proxy": expect.objectContaining({
            baseUrl: "http://127.0.0.1:4141/v1",
            apiKey: "n/a",
            api: "openai-completions",
            authHeader: false,
            models: [
              expect.objectContaining({ id: "gpt-5-mini", name: "gpt-5-mini" }),
              expect.objectContaining({ id: "claude-opus-4.6", name: "claude-opus-4.6" }),
            ],
          }),
        },
      },
      agents: {
        defaults: {
          models: {
            "copilot-proxy/gpt-5-mini": {},
            "copilot-proxy/claude-opus-4.6": {},
          },
        },
      },
    });
  });

  it("makes the first configured model the default and stores a placeholder token profile", async () => {
    const { result } = await runLocalAuth({
      baseUrl: "http://localhost:3000",
      models: "claude-sonnet-4.6, gpt-5-mini",
    });

    expect(result.defaultModel).toBe("copilot-proxy/claude-sonnet-4.6");
    expect(result.profiles).toEqual([
      {
        profileId: "copilot-proxy:local",
        credential: { type: "token", provider: "copilot-proxy", token: "n/a" },
      },
    ]);
  });

  it("falls back to the default base URL when the prompt is left blank", async () => {
    const { result } = await runLocalAuth({ baseUrl: "   ", models: "gpt-5-mini" });

    expect(result.configPatch).toMatchObject({
      models: { providers: { "copilot-proxy": { baseUrl: "http://localhost:3000/v1" } } },
    });
  });

  it("validates the base URL and requires at least one model id", async () => {
    const provider = await registerSingleProviderPlugin(copilotProxyPlugin);
    const method = provider.auth.find(({ id }) => id === "local");
    if (!method) {
      throw new Error("expected copilot-proxy local auth method");
    }
    const { prompter, prompts } = createPrompterWithAnswers({
      baseUrl: "http://localhost:3000",
      models: "gpt-5-mini",
    });
    await method.run({
      config: {},
      opts: {},
      env: {},
      runtime: createRuntimeEnv(),
      prompter,
      secretInputMode: "plaintext",
      isRemote: false,
      openUrl: async () => {
        throw new Error("Unexpected browser auth");
      },
    } as never);

    const [baseUrlPrompt, modelPrompt] = prompts;
    expect(baseUrlPrompt?.validate?.("http://localhost:3000")).toBeUndefined();
    expect(baseUrlPrompt?.validate?.("not a url")).toBe("Enter a valid URL");
    expect(modelPrompt?.validate?.(" , \n ")).toBe("Enter at least one model id");
    expect(modelPrompt?.validate?.("gpt-5-mini")).toBeUndefined();
  });
});
