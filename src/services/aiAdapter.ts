export type NormalizedFunctionCall = { name: string; args: any };

export type NormalizedResponse = {
  text?: string;
  functionCalls?: NormalizedFunctionCall[];
  images?: { dataUri?: string; url?: string }[];
  raw?: any;
};

export interface AIProvider {
  defaultModel?: { text?: string; image?: string };
  apiKey?: string;
  sendMessage(contents: any[], options?: { model?: string; tools?: any[] }): Promise<NormalizedResponse>;
  generateImage(prompt: string, options?: { model?: string }): Promise<{ dataUri?: string; url?: string; raw?: any }>;
}

async function fetchToDataUri(url: string) {
  try {
    const res = await fetch(url);
    const blob = await res.blob();
    const arrayBuffer = await blob.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    let binary = '';
    for (let i = 0; i < bytes.byteLength; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    const base64 = btoa(binary);
    return `data:${blob.type};base64,${base64}`;
  } catch (e) {
    return undefined;
  }
}

function openrouterAdapter(config: any): AIProvider {
  const base = config.openRouterUrl || 'https://openrouter.ai/api/v1';

  return {
    apiKey: config.apiKey,
    defaultModel: config.defaultModel,

    async sendMessage(contents: any[], options?: { model?: string; tools?: any[] }) {
      const model = options?.model || this.defaultModel?.text;
      const messages = contents.map((c: any) => ({ role: c.role, content: c.parts?.map((p: any) => p.text || '').join('') }));
      const tools = options?.tools || [];
      console.log('Sending message to OpenRouter with payload:', { model, messages, tools });

      try {
        const res = await fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.apiKey}`
          },
          body: JSON.stringify({ model, messages, tools })
        });
        const j = await res.json();
        const choice = j.choices?.[0]?.message || {};
        const text = choice.content || choice.message || j.text || undefined;
        const functionCalls: NormalizedFunctionCall[] = [];
        if (choice.tool_choice) {
          let args = choice.tool_choice.arguments;
          try {
            args = typeof args === 'string' && args.trim().startsWith('{') ? JSON.parse(args) : args;
          } catch (e) {
            // leave as-is
          }
          functionCalls.push({ name: choice.tool_choice.name, args });
        }

        return { text, functionCalls, raw: j };
      } catch (e) {
        return { raw: e };
      }
    },

    async generateImage(prompt: string, options?: { model?: string }) {
      const model = options?.model || this.defaultModel?.image;
      try {
        const res = await fetch(`${base}/images/generate`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.apiKey}`
          },
          body: JSON.stringify({ model, prompt })
        });
        const j = await res.json();

        const out = j?.output?.[0] || j?.data?.[0] || {};
        const b64 = out?.b64_json || out?.b64 || undefined;
        const url = out?.url || undefined;

        if (b64) return { dataUri: `data:image/png;base64,${b64}`, raw: j };
        if (url) {
          const dataUri = await fetchToDataUri(url);
          return { url, dataUri, raw: j };
        }

        return { raw: j };
      } catch (e) {
        return { raw: e };
      }
    }
  };
}

export function createAIProvider(config: any): AIProvider {
  const cfg = { ...config };
  console.log(`Using AI provider: openrouter`);
  return openrouterAdapter(cfg);
}
