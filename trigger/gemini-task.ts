/* eslint-disable @typescript-eslint/no-explicit-any */
import { eventTrigger } from "@trigger.dev/sdk";
import { client } from "./client";
import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_AI_API_KEY!);

client.defineJob({
  id: "gemini-completion",
  name: "Execute Gemini LLM",
  version: "1.0.0",
  trigger: eventTrigger({
    name: "gemini.execute",
  }),
  run: async (payload, io, ctx) => {
    const { model, systemPrompt, userMessage, images } = payload;

    await io.logger.info("Starting Gemini execution", {
      model,
      hasImages: images && images.length > 0,
    });

    try {
      const geminiModel = genAI.getGenerativeModel({
        model: model || "gemini-1.5-pro",
        systemInstruction: systemPrompt,
      });
      // let ki jgh const 
      const content: any[] = [];

      // Add text
      if (userMessage) {
        content.push({ text: userMessage });
      }

      // Add images (if provided)
      if (images && images.length > 0) {
        for (const imageUrl of images) {
          try {
            // Fetch image and convert to base64
            const response = await fetch(imageUrl);
            const buffer = await response.arrayBuffer();
            const base64 = Buffer.from(buffer).toString("base64");

            // Determine MIME type
            const mimeType = response.headers.get("content-type") || "image/jpeg";

            content.push({
              inlineData: {
                mimeType,
                data: base64,
              },
            });
          } catch (error) {
            await io.logger.error("Failed to fetch image", { imageUrl, error });
          }
        }
      }

      const result = await geminiModel.generateContent(content);
      const response = result.response;
      const text = response.text();

      await io.logger.info("Gemini execution completed", {
        responseLength: text.length,
      });

      return { output: text };
    } catch (error: any) {
      await io.logger.error("Gemini execution failed", { error: error.message });
      throw error;
    }
  },
});