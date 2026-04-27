import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function extractScriptFromUrl(url: string, modelId: string = "gemini-3.1-pro-preview"): Promise<string> {
  try {
    // Phase 1: Fetch content using our dedicated backend extractor
    const res = await fetch("/api/extract-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
    
    if (!res.ok) {
        const errText = await res.text();
        throw new Error("Failed to extract URL content: " + errText);
    }
    
    const extractionResult = await res.json();
    const { title, content, platform } = extractionResult;
    
    if (!content || content.length < 5) {
      if (title && title !== '未知网页') {
        console.warn(`未获取到有效的文本内容 (平台: ${platform})。将仅使用标题进行生成。`);
        // We will proceed with just the title
      } else {
        throw new Error(`未获取到有效的文本内容 (平台: ${platform})。请检查链接是否需要登录。`);
      }
    }

    // Process the pure content instead of raw HTML
    const sanitizedText = content ? content.substring(0, 5000) : "无直接可解析文本，请利用标题发挥。"; // Send max ~5000 chars

    // Phase 2: Use Gemini to clean and structure the script from the extracted data
    const prompt = `你是一个智能内容解析助手。我已经从短视频网页中提取出了视频的标题和可能的描述文字（平台：${platform}）。你现在的任务是从这些提取出的原文中，提取或还原出该视频的最核心的“文案”、“描述”或“口播脚本”。

网页网址：${url}
提取标题：${title || '未知'}
提取内容摘要：
"""
${sanitizedText}
"""

规则：
1. 忽略所有系统提示、UI文字等噪音内容。
2. 尽量提取最完整、最长的连贯剧情或观点文字，作为口播文案。
3. 如果内容摘要中只是一些零散的标签和毫无逻辑的一句描述，请基于这些提取出的线索，直接生成一段大约100-200字，与该主题高度相关的非常具有网感的口播短视频正文脚本。
4. 你的回答**只能包含提取或生成出的口播脚本正文**，不要有任何其他分析或是诸如“我找到的文案是”之类的前缀词。`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        temperature: 0.3,
      },
    });

    return (response.text || "").trim();
  } catch (error) {
    console.error("Error extracting script from URL:", error);
    throw error;
  }
}

export interface VideoScene {
  text: string;
  imagePrompt: string;
}

export async function generateVideoScenes(script: string, modelId: string = "gemini-3.1-pro-preview"): Promise<VideoScene[]> {
  const prompt = `你是一个专业的短视频编导。请将下面这段口播文案拆分成多个连续的场景（Scene），为每一个场景生成对应的英文画面提示词（Image Prompt）。请保持每1到2句话作为一个场景。

要求：
1. 画面提示词必须是纯英文，适合作为AI绘画大模型的输入，描述具体的画面主体、环境、光线、风格等。推荐包含 "cinematic lighting", "highly detailed", "8k" 等质量词。
2. 必须以 JSON 数组的形式返回，不要任何 Markdown 标记，也不要有任何其他文本！
格式如下：
[
  { "text": "这是第一句解说词", "imagePrompt": "A young professional working on a laptop in a cozy cafe, cinematic lighting, 4k" }
]

文案：
"""
${script}
"""`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        temperature: 0.2,
      },
    });

    let text = response.text || "[]";
    text = text.replace(/```json/gi, "").replace(/```/g, "").trim();
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating video scenes:", error);
    throw error;
  }
}

export async function generateVideoTitle(script: string, modelId: string = "gemini-3.1-pro-preview"): Promise<string> {
  const prompt = `根据下面的爆款短视频口播脚本，生成一个极具吸引力、适合在抖音、视频号、快手等短视频平台发布的短视频标题，并且包含适当的Emoji和标签。
注意：只返回标题文本，不要包含引号、序号或其他说明。长度控制在25个字以内。

脚本：
"""
${script}
"""`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        temperature: 0.8,
      },
    });

    return (response.text || "").trim().replace(/^"|"$/g, '');
  } catch (error) {
    console.error("Error generating title:", error);
    return "生成标题失败，请重试";
  }
}

export async function checkForbiddenWords(script: string, modelId: string = "gemini-3.1-pro-preview"): Promise<string> {
  const prompt = `你是一个专业的短视频平台审核专家。请检查以下视频文案是否包含抖音、快手、小红书等主流平台的违禁词（例如：极限词"最"、"第一"，虚假夸大宣传，低俗色情，或者明显的导流词汇"加微"等）。
如果包含，请列出违禁词并明确指出它们在原文中的位置，同时给出修改建议。
如果没有任何明显违禁词，请严格回复：“未检测到明显违禁词，文案安全，可以放心发布。”

文案：
"""
${script}
"""`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        temperature: 0.1,
      },
    });

    return response.text || "检测过程中出现异常，请重试。";
  } catch (error) {
    console.error("Error checking forbidden words:", error);
    return "检测失败，请重试。";
  }
}

export async function extractScriptFromImage(file: File, modelId: string = "gemini-3.1-pro-preview"): Promise<string> {
  try {
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const b64 = result.split(",")[1];
        resolve(b64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const prompt = `你是一个智能OCR和内容解析助手。图片中包含一段短视频文案或笔记内容。请你完整地提取出图片中的主要文案正文，忽略不相关的UI元素时间日期等。你的回答只能包含提取的文案原文。`;
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: file.type,
          }
        },
        prompt
      ]
    });

    return response.text || "未能从截图中提取出有效文案。";
  } catch (error) {
    console.error("Error extracting from image:", error);
    throw error;
  }
}

export async function extractScriptFromAudio(file: File, modelId: string = "gemini-3.1-pro-preview"): Promise<string> {
  try {
    const base64Data = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        const b64 = result.split(",")[1];
        resolve(b64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    // Note: Gemini supports audio directly
    const prompt = `你是一个专业的语音转写助手。请听这段音频，并将其中的话语完整地转换为文本，作为短视频文案返回，标点符号要根据语气恰当使用。除了提取出的文案外，不要输出任何其他内容。`;
    
    const response = await ai.models.generateContent({
      model: modelId,
      contents: [
        {
          inlineData: {
            data: base64Data,
            mimeType: file.type,
          }
        },
        prompt
      ]
    });

    return (response.text || "").trim() || "未能识别出有效的语音内容。";
  } catch (error) {
    console.error("Error extracting from audio:", error);
    throw error;
  }
}

export async function optimizeScript(
  originalScript: string,
  tone: string,
  length: string,
  modelId: string = "gemini-3.1-pro-preview"
): Promise<string> {
  const prompt = `你是一个专业的爆款短视频文案操盘手和编导。用户将提供一段热门短视频的原始文案。
你的任务是根据用户的要求，对这段文案进行深度洗稿、重写和优化，生成一段适合个人面对镜头口播的全新脚本。

要求如下：
- **核心保留**：保留原位文案的核心价值和主要观点，但必须是全新的表述，避免查重。
- **目标语气 (Tone)**：${tone}
- **目标篇幅 (Length)**：${length}
- **口语化**：句子要短，多用大白话，适合讲话时换气，绝对不要像在背书。
- **结构化**： 
  1. 黄金三秒 Hook：开篇必须有强吸引力，抛出痛点或悬念。
  2. 内容主体：逻辑清晰，层层递进，情绪饱满。
  3. 行动呼唤 CTA：自然引导点赞、收藏、评论或关注。

原始文案：
"""
${originalScript}
"""

请直接输出优化后的文案核心正文，不需要输出额外的分析、markdown 代码块或多余的解释。`;

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        temperature: 0.7,
      },
    });

    return response.text || "生成内容为空，请重试。";
  } catch (error) {
    console.error("Error generating script:", error);
    throw error;
  }
}
