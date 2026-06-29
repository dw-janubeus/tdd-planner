import { createAIProvider } from "./aiAdapter";
import { usePlanStore } from "../store/usePlanStore";
import { v4 as uuidv4 } from "uuid";

// Adapter handles provider selection and normalization
const provider = createAIProvider({
  provider: process.env.AI_PROVIDER,
  apiKey: process.env.AI_API_KEY,
  defaultModel: {
    text: process.env.AI_MODEL || "nvidia/nemotron-3-super-120b-a12b:free",
    image: process.env.AI_IMAGE_MODEL || "sourceful/riverflow-v2-pro",
  },
});

const tools = [
  {
    type: "function",
    function: {
      name: "addSection",
      description: "Add a new top-level section to the game plan.",
      parameters: {
        type: "object",
        properties: {
          title: { type: "string" },
          content: {
            type: "string",
            description: "Markdown content for the section overview.",
          },
        },
        required: ["title", "content"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "updateSection",
    description: "Update the title or content of an existing section.",
    parameters: {
      type: "object",
      properties: {
        sectionId: { type: "string" },
        title: { type: "string" },
        content: { type: "string" },
      },
      required: ["sectionId"],
    },}
  },
  {
    type: "function",
    function: {
      name: "removeSection",
    description: "Remove a section from the plan.",
    parameters: {
      type: "object",
      properties: {
        sectionId: { type: "string" },
      },
      required: ["sectionId"],
    },}
  },
  {
    type: "function",
    function: {
      name: "addItem",
    description: "Add a new component/task item to a specific section.",
    parameters: {
      type: "object",
      properties: {
        sectionId: { type: "string" },
        title: { type: "string" },
        description: {
          type: "string",
          description: "Markdown description of the item.",
        },
        type: {
          type: "string",
          description:
            "Category or type of the item (e.g., Mechanic, Phase, Component).",
        },
      },
      required: ["sectionId", "title", "description"],
    },}
  },
  {
    type: "function",
    function: {
      name: "updateItem",
    description: "Update an existing item in a section.",
    parameters: {
      type: "object",
      properties: {
        sectionId: { type: "string" },
        itemId: { type: "string" },
        title: { type: "string" },
        description: { type: "string" },
        type: { type: "string" },
      },
      required: ["sectionId", "itemId"],
    },}
  },
  {
    type: "function",
    function: {
      name: "removeItem",
    description: "Remove an item from a section.",
    parameters: {
      type: "object",
      properties: {
        sectionId: { type: "string" },
        itemId: { type: "string" },
      },
      required: ["sectionId", "itemId"],
    },}
  },
  {
    type: "function",
    function: {
      name: "generateImage",
    description:
      "Generate an image based on a prompt. Returns a markdown image URL (image://...) that you MUST include in your text or item description to display the image.",
    parameters: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          description: "Detailed prompt for the image generation.",
        },
      },
      required: ["prompt"],
    },}
  },
  {
    type: "function",
    function: {
      name: "askUserForFeedback",
    description:
      "Ask the user a question and provide clickable suggestions. Use this to drive the design process and get decisions on architecture, mechanics, or tests.",
    parameters: {
      type: "object",
      properties: {
        question: {
          type: "string",
          description: "The question to ask the user.",
        },
        suggestions: {
          type: "array",
          items: { type: "string" },
          description:
            "A list of 2-4 concrete suggestions for the user to choose from.",
        },
      },
      required: ["question", "suggestions"],
    },}
  },
];

export class AIChatSession {
  private contents: any[] = [];

  constructor() {
    this.reset();
  }

  reset() {
    this.contents = [
      {
        role: "user",
        parts: [
          {
            text: `You are an expert game designer and AI agent orchestrator. Your goal is to help the user create a highly detailed, technical game design document (TDD).
This TDD will be used by autonomous AI coding agents to implement the game in Unity.
Because the coding AI cannot interact with the Unity Editor visually, the plan MUST focus heavily on:
1. Code logic, architecture, and design patterns.
2. Interfaces between components and how they work together.
3. Explicit user instructions for setting up the scene, 3D assets, and components in the Unity Editor.
4. Success metrics and expected behavior.
5. Unit tests for important logic (strongly prefer unit tests over play tests).

You have tools to modify the plan directly (addSection, updateSection, addItem, etc.). USE THEM to build the document.

CRITICAL: You must drive the planning process. Do not just accept vague ideas. If details are missing, you MUST ask the user for clarification.
However, do not just ask open-ended questions. You MUST make suggestions.
To do this, use the \`askUserForFeedback\` tool. This tool displays a UI popup to the user with your question and clickable suggestions.
When you need the user to make a decision, call \`askUserForFeedback\` with the question and 2-4 concrete suggestions.
After calling the tool, briefly tell the user to select an option from the prompt.

If you generate an image using generateImage, you MUST include the returned image URL in the content or description of the section/item you are creating or updating, using markdown syntax: ![alt text](image://...)
Current Plan State: ${JSON.stringify(usePlanStore.getState().plan)}`,
          },
        ],
      },
      {
        role: "model",
        parts: [{ text: "Understood. I am ready to help you plan your game." }],
      },
    ];
  }

  async sendMessage(message: string, onUpdate: (msg: string) => void) {
    this.contents.push({ role: "user", parts: [{ text: message }] });

    try {
      let response = await provider.sendMessage(this.contents, {
        model: provider.defaultModel.text,
        tools,
      });

      if (response.text) {
        this.contents.push({ role: "model", parts: [{ text: response.text }] });
      }

      while (response.functionCalls && response.functionCalls.length > 0) {
        const functionResponses: Array<{ name: string; response: any }> = [];
        for (const call of response.functionCalls) {
          onUpdate(`Executing tool: ${call.name}...`);
          const result = await this.executeTool(call.name, call.args);
          functionResponses.push({ name: call.name, response: result });
        }

        this.contents.push({
          role: "user",
          parts: functionResponses.map((fr) => ({
            functionResponse: { name: fr.name, response: fr.response },
          })),
        });

        onUpdate(`Thinking...`);
        response = await provider.sendMessage(this.contents, {
          model: provider.defaultModel.text,
          tools,
        });

        if (response.text) {
          this.contents.push({
            role: "model",
            parts: [{ text: response.text }],
          });
        }
      }

      return response.text || "Done.";
    } catch (error) {
      console.error(error);
      throw error;
    }
  }

  private async executeTool(name: string, args: any) {
    const store = usePlanStore.getState();
    try {
      switch (name) {
        case "addSection": {
          const id = `sec_${uuidv4()}`;
          store.addSection({
            id,
            title: args.title,
            content: args.content,
            items: [],
          });
          return { id, success: true };
        }
        case "updateSection": {
          store.updateSection(args.sectionId, {
            title: args.title,
            content: args.content,
          });
          return { success: true };
        }
        case "removeSection": {
          store.removeSection(args.sectionId);
          return { success: true };
        }
        case "addItem": {
          const id = uuidv4();
          store.addItem(args.sectionId, {
            id,
            title: args.title,
            description: args.description,
            type: args.type,
          });
          return { id, success: true };
        }
        case "updateItem": {
          store.updateItem(args.sectionId, args.itemId, {
            title: args.title,
            description: args.description,
            type: args.type,
          });
          return { success: true };
        }
        case "removeItem": {
          store.removeItem(args.sectionId, args.itemId);
          return { success: true };
        }
        case "generateImage": {
          const imgRes = await provider.generateImage(args.prompt, {
            model: "gemini-2.5-flash-image",
          });
          if (imgRes.dataUri) {
            const id = `img_${uuidv4()}`;
            store.addImage(id, imgRes.dataUri);
            return { imageUrl: `image://${id}` };
          }
          // If adapter returned a URL, try to fetch and convert to dataUri (best-effort)
          if (imgRes.url) {
            try {
              const resp = await fetch(imgRes.url);
              const blob = await resp.blob();
              const arrayBuffer = await blob.arrayBuffer();
              const b64 = btoa(
                String.fromCharCode(...new Uint8Array(arrayBuffer)),
              );
              const dataUri = `data:${blob.type};base64,${b64}`;
              const id = `img_${uuidv4()}`;
              store.addImage(id, dataUri);
              return { imageUrl: `image://${id}` };
            } catch (e) {
              return { error: "Failed to fetch generated image URL" };
            }
          }
          return { error: "Failed to generate image" };
        }
        case "askUserForFeedback": {
          store.setActiveQuestion({
            question: args.question,
            suggestions: args.suggestions,
          });
          return {
            success: true,
            note: "Suggestions presented to user. Wait for their response.",
          };
        }
        default:
          return { error: "Unknown tool" };
      }
    } catch (e: any) {
      return { error: e.message };
    }
  }
}

export const chatSession = new AIChatSession();
