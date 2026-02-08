/* eslint-disable @typescript-eslint/no-explicit-any */
import { eventTrigger } from "@trigger.dev/sdk";
import { client } from "./client";
import { exec } from "child_process";
import { promisify } from "util";
import fs from "fs/promises";
import path from "path";

const execPromise = promisify(exec);

client.defineJob({
  id: "ffmpeg-crop-image",
  name: "Crop Image with FFmpeg",
  version: "1.0.0",
  trigger: eventTrigger({
    name: "ffmpeg.crop",
  }),
  run: async (
  payload: any,
  io: any,
  ctx: any
) => {

    const { imageUrl, x, y, width, height } = payload;

    await io.logger.info("Starting image crop", {
      imageUrl,
      x,
      y,
      width,
      height,
    });

    try {
      // Download image
      const response = await fetch(imageUrl);
      const buffer = await response.arrayBuffer();

      const tempDir = "/tmp";
      const inputPath = path.join(tempDir, `input-${Date.now()}.jpg`);
      const outputPath = path.join(tempDir, `output-${Date.now()}.jpg`);

      await fs.writeFile(inputPath, Buffer.from(buffer));

      // Get image dimensions first
      const { stdout: probeOutput } = await execPromise(
        `ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 "${inputPath}"`
      );

      const [imgWidth, imgHeight] = probeOutput.trim().split(",").map(Number);

      // Calculate pixel values from percentages
      const cropX = Math.floor((x / 100) * imgWidth);
      const cropY = Math.floor((y / 100) * imgHeight);
      const cropWidth = Math.floor((width / 100) * imgWidth);
      const cropHeight = Math.floor((height / 100) * imgHeight);

      // Execute FFmpeg crop
      await execPromise(
        `ffmpeg -i "${inputPath}" -vf "crop=${cropWidth}:${cropHeight}:${cropX}:${cropY}" "${outputPath}"`
      );

      // Read the cropped image
      const croppedBuffer = await fs.readFile(outputPath);

      // Upload to Transloadit (or return base64)
      // For now, we'll return a data URL
      const base64 = croppedBuffer.toString("base64");
      const dataUrl = `data:image/jpeg;base64,${base64}`;

      // Clean up temp files
      await fs.unlink(inputPath);
      await fs.unlink(outputPath);

      await io.logger.info("Image crop completed");

      return { output: dataUrl };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      await io.logger.error("Image crop failed", { error: error.message });
      throw error;
    }
  },
});