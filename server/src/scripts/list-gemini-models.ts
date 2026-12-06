
import {
  getGeminiClient,
} from "../config/gemini.js";

const main = async () => {
  try {
    const client = getGeminiClient();

    const models = await client.models.list();

    console.log("\nAvailable Gemini Models:\n");

    for await (const model of models) {
      console.log({
        name: model.name,
        displayName: model.displayName,
        supportedActions: model.supportedActions,
      });
    }
  } catch (error) {
    console.error("Failed to list models:", error);
    process.exitCode = 1;
  }
};

void main();
