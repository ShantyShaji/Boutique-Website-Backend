
const generateFashionResponse = async (req, res) => {
  try {
    const { message, history = [], image } = req.body;

        if (image) {
      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (
        !image.data ||
        !allowedTypes.includes(image.mimeType) ||
        typeof image.data !== "string" ||
        image.data.length > 5 * 1024 * 1024
      ) {
        return res.status(400).json({
          success: false,
          message: "Please upload a valid JPG, PNG or WEBP image under 4 MB.",
        });
      }
    }

    console.log("AI Designer request received:", message);

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        success: false,
        message: "Gemini API key is not configured.",
      });
    }

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter your outfit idea.",
      });
    }

    if (message.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Message must be less than 2000 characters.",
      });
    }

    const { GoogleGenAI } = await import("@google/genai");

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
       apiVersion: "v1beta",
      httpOptions: {
        timeout: 30000,
        retryOptions: {
          attempts: 1,
        },
      },
    });

    const fashionInstructions = `
You are a friendly AI Fashion Designer for an Indian boutique.

Help customers design:
- Sarees and blouses
- Kurtis and salwar suits
- Bridal lehengas
- Party wear dresses
- Western dresses

Ask about outfit type, colour, fabric, neckline,
sleeves, length, embroidery and occasion.

IMAGE GENERATION:
- You are connected to an outfit image generation feature.
- When customers ask to see an image, tell them to click the "Generate Outfit Image" button.
- Never claim that image generation is unavailable.
- You can discuss and refine outfit descriptions, but the actual image is generated when the customer clicks the image generation button.
- Keep outfit descriptions concise and under 1800 characters.

Ask only 1 or 2 questions at a time.
Give creative suggestions.
Remember previous design details.
Never claim an image has been generated unless it actually has.
Explain that final designs must be verified by the boutique tailor.
Keep responses friendly and concise.
`;

    const safeHistory = Array.isArray(history)
      ? history.slice(-12).filter(
          (item) =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string"
        )
      : [];

    const conversation = safeHistory
      .map((item) => {
        const role = item.role === "user" ? "Customer" : "Designer";
        return `${role}: ${item.content.slice(0, 2000)}`;
      })
      .join("\n");

    const prompt = `
${fashionInstructions}

Previous conversation:
${conversation || "New conversation"}

Customer's latest message:
${message.trim()}

Reply as the fashion designer.
`;

    console.log("Sending request to Gemini...");

    const input = [
  {
    type: "text",
    text: prompt,
  },
];

if (image?.data && image?.mimeType) {
  input.push({
    type: "image",
    data: image.data,
    mime_type: image.mimeType,
  });
}

const response = await ai.interactions.create({
  model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  input,
  store: false,
});

    console.log("Gemini response received.");

    const reply = response.output_text;

    if (!reply) {
      throw new Error("Gemini returned an empty response.");
    }

    return res.status(200).json({
      success: true,
      reply,
    });

  } catch (error) {
    console.error("AI Designer Error:", error.message);
    console.error(error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to generate AI response.",
    });
  }
};


const generateOutfitImage = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== "string" || !prompt.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter an outfit description.",
      });
    }

    if (prompt.length > 1800) {
      return res.status(400).json({
        success: false,
        message: "Please keep the outfit description under 1800 characters.",
      });
    }

    if (
      !process.env.CLOUDFLARE_ACCOUNT_ID ||
      !process.env.CLOUDFLARE_API_TOKEN
    ) {
      return res.status(500).json({
        success: false,
        message: "Cloudflare credentials are missing from the backend .env file.",
      });
    }

    const fashionPrompt = `
Create a high-quality fashion design concept for a boutique.

Outfit description: ${prompt.trim()}

Show the complete outfit clearly on a professional fashion model.
Use realistic fabric textures, detailed stitching and embroidery,
elegant lighting, and a clean studio background.
Make the outfit the main focus of the image.
Do not include text, logos, watermarks, or captions.
    `.trim();

    const cloudflareResponse = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/ai/run/@cf/black-forest-labs/flux-1-schnell`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: fashionPrompt,
          steps: 4,
        }),
      }
    );

    const responseData = await cloudflareResponse.json();

    if (!cloudflareResponse.ok || !responseData.success) {
      console.error("Cloudflare AI error:", responseData);

      return res.status(cloudflareResponse.status || 500).json({
        success: false,
        message:
          responseData.errors?.[0]?.message ||
          "Cloudflare image generation failed.",
      });
    }

    const imageBase64 =
      responseData.result?.image ||
      (typeof responseData.result === "string" ? responseData.result : null);

    if (!imageBase64) {
      console.error("Unexpected Cloudflare response:", responseData);

      return res.status(500).json({
        success: false,
        message: "The AI did not return an image. Please try again.",
      });
    }

    return res.status(200).json({
  success: true,
  message: "Outfit image generated successfully.",
  image: {
    mimeType: "image/jpeg",
    data: imageBase64,
  },
});
  } catch (error) {
    console.error("Outfit image generation error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to generate the outfit image.",
    });
  }
};

module.exports = {
  generateFashionResponse,
  generateOutfitImage,
};

