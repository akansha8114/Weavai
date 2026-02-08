export const sampleWorkflows = {
  productMarketingKit: {
    name: "Product Marketing Kit Generator",
    description: "Upload a product image and video, then generate marketing content with AI",
    nodes: [
      {
        id: "upload-image-1",
        type: "uploadImage",
        position: { x: 100, y: 100 },
        data: { label: "Upload Product Image", status: "idle" },
      },
      {
        id: "crop-image-1",
        type: "cropImage",
        position: { x: 400, y: 100 },
        data: {
          label: "Crop Image",
          status: "idle",
          config: {
            x_percent: 10,
            y_percent: 10,
            width_percent: 80,
            height_percent: 80,
          },
        },
      },
      {
        id: "text-1",
        type: "text",
        position: { x: 100, y: 300 },
        data: {
          label: "Marketing Prompt",
          value: "You are a creative marketing copywriter. Generate a compelling one-paragraph product description.",
          status: "idle",
        },
      },
      {
        id: "text-2",
        type: "text",
        position: { x: 100, y: 450 },
        data: {
          label: "Product Details",
          value: "Product: Wireless Bluetooth Headphones. Features: Noise cancellation, 30-hour battery, foldable design.",
          status: "idle",
        },
      },
      {
        id: "llm-1",
        type: "llm",
        position: { x: 700, y: 200 },
        data: {
          label: "Generate Product Description",
          status: "idle",
          config: { model: "gemini-1.5-pro" },
        },
      },
      {
        id: "upload-video-1",
        type: "uploadVideo",
        position: { x: 100, y: 600 },
        data: { label: "Upload Demo Video", status: "idle" },
      },
      {
        id: "extract-frame-1",
        type: "extractFrame",
        position: { x: 400, y: 600 },
        data: {
          label: "Extract Frame",
          status: "idle",
          config: { timestamp: "50%" },
        },
      },
      {
        id: "text-3",
        type: "text",
        position: { x: 400, y: 800 },
        data: {
          label: "Social Media Prompt",
          value: "You are a social media manager. Create a tweet-length marketing post based on the product image and video frame.",
          status: "idle",
        },
      },
      {
        id: "llm-2",
        type: "llm",
        position: { x: 1000, y: 500 },
        data: {
          label: "Create Social Media Post",
          status: "idle",
          config: { model: "gemini-1.5-pro" },
        },
      },
    ],
    edges: [
      {
        id: "e1",
        source: "upload-image-1",
        target: "crop-image-1",
        sourceHandle: "output",
        targetHandle: "image_url",
      },
      {
        id: "e2",
        source: "crop-image-1",
        target: "llm-1",
        sourceHandle: "output",
        targetHandle: "images",
      },
      {
        id: "e3",
        source: "text-1",
        target: "llm-1",
        sourceHandle: "output",
        targetHandle: "system_prompt",
      },
      {
        id: "e4",
        source: "text-2",
        target: "llm-1",
        sourceHandle: "output",
        targetHandle: "user_message",
      },
      {
        id: "e5",
        source: "upload-video-1",
        target: "extract-frame-1",
        sourceHandle: "output",
        targetHandle: "video_url",
      },
      {
        id: "e6",
        source: "text-3",
        target: "llm-2",
        sourceHandle: "output",
        targetHandle: "system_prompt",
      },
      {
        id: "e7",
        source: "llm-1",
        target: "llm-2",
        sourceHandle: "output",
        targetHandle: "user_message",
      },
      {
        id: "e8",
        source: "crop-image-1",
        target: "llm-2",
        sourceHandle: "output",
        targetHandle: "images",
      },
      {
        id: "e9",
        source: "extract-frame-1",
        target: "llm-2",
        sourceHandle: "output",
        targetHandle: "images",
      },
    ],
  },

  simpleImageDescription: {
    name: "Simple Image Description",
    description: "Upload an image and get an AI-generated description",
    nodes: [
      {
        id: "upload-image-1",
        type: "uploadImage",
        position: { x: 100, y: 200 },
        data: { label: "Upload Image", status: "idle" },
      },
      {
        id: "text-1",
        type: "text",
        position: { x: 100, y: 400 },
        data: {
          label: "Prompt",
          value: "Describe this image in detail.",
          status: "idle",
        },
      },
      {
        id: "llm-1",
        type: "llm",
        position: { x: 500, y: 300 },
        data: {
          label: "Generate Description",
          status: "idle",
          config: { model: "gemini-1.5-pro" },
        },
      },
    ],
    edges: [
      {
        id: "e1",
        source: "upload-image-1",
        target: "llm-1",
        sourceHandle: "output",
        targetHandle: "images",
      },
      {
        id: "e2",
        source: "text-1",
        target: "llm-1",
        sourceHandle: "output",
        targetHandle: "user_message",
      },
    ],
  },

  videFrameAnalysis: {
    name: "Video Frame Analysis",
    description: "Extract a frame from a video and analyze it with AI",
    nodes: [
      {
        id: "upload-video-1",
        type: "uploadVideo",
        position: { x: 100, y: 200 },
        data: { label: "Upload Video", status: "idle" },
      },
      {
        id: "extract-frame-1",
        type: "extractFrame",
        position: { x: 400, y: 200 },
        data: {
          label: "Extract Frame",
          status: "idle",
          config: { timestamp: "30%" },
        },
      },
      {
        id: "text-1",
        type: "text",
        position: { x: 400, y: 400 },
        data: {
          label: "Analysis Prompt",
          value: "Analyze this video frame and describe what's happening.",
          status: "idle",
        },
      },
      {
        id: "llm-1",
        type: "llm",
        position: { x: 700, y: 300 },
        data: {
          label: "Analyze Frame",
          status: "idle",
          config: { model: "gemini-1.5-pro" },
        },
      },
    ],
    edges: [
      {
        id: "e1",
        source: "upload-video-1",
        target: "extract-frame-1",
        sourceHandle: "output",
        targetHandle: "video_url",
      },
      {
        id: "e2",
        source: "extract-frame-1",
        target: "llm-1",
        sourceHandle: "output",
        targetHandle: "images",
      },
      {
        id: "e3",
        source: "text-1",
        target: "llm-1",
        sourceHandle: "output",
        targetHandle: "user_message",
      },
    ],
  },
}

export type WorkflowTemplate = typeof sampleWorkflows[keyof typeof sampleWorkflows]