/* eslint-disable @typescript-eslint/no-explicit-any */
import { eventTrigger } from "@trigger.dev/sdk";
import { client } from "./client";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";

const execPromise = promisify(exec);

client.defineJob({
  id: "ffmpeg-extract-frame",
  name: "Extract Frame from Video",
  version: "1.0.0",
  trigger: eventTrigger({
    name: "ffmpeg.extractFrame",
  }),
  run: async (
  payload: any,
  io: any,
  ctx: any
) => {

    const { videoUrl, timestamp } = payload;

    await io.logger.info("Starting frame extraction", {
      videoUrl,
      timestamp,
    });

    try {
      // Download video
      const response = await fetch(videoUrl);
      const buffer = await response.arrayBuffer();

      const tempDir = "/tmp";
      const inputPath = path.join(tempDir, `video-${Date.now()}.mp4`);
      const outputPath = path.join(tempDir, `frame-${Date.now()}.jpg`);

      await fs.writeFile(inputPath, Buffer.from(buffer));

      // Parse timestamp
      let timeArg: string;
      if (timestamp.includes("%")) {
        // Percentage-based timestamp
        const percent = parseFloat(timestamp.replace("%", ""));

        // Get video duration
        const { stdout: durationOutput } = await execPromise(
          `ffprobe -v error -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "${inputPath}"`
        );

        const duration = parseFloat(durationOutput.trim());
        const seconds = (percent / 100) * duration;
        timeArg = seconds.toFixed(2);
      } else {
        // Direct seconds
        timeArg = timestamp;
      }

      // Extract frame using FFmpeg
      await execPromise(
        `ffmpeg -i "${inputPath}" -ss ${timeArg} -vframes 1 "${outputPath}"`
      );

      // Read the extracted frame
      const frameBuffer = await fs.readFile(outputPath);

      // Convert to base64 data URL
      const base64 = frameBuffer.toString("base64");
      const dataUrl = `data:image/jpeg;base64,${base64}`;

      // Clean up temp files
      await fs.unlink(inputPath);
      await fs.unlink(outputPath);

      await io.logger.info("Frame extraction completed");

      return { output: dataUrl };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      await io.logger.error("Frame extraction failed", { error: error.message });
      throw error;
    }
  },
});