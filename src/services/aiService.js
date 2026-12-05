const { GoogleGenAI } = require('@google/genai');
const {
  AI_CONFIG,
  buildSystemInstruction,
  toolDeclarations,
} = require('../constants/aiConstants');
const aiRepository = require('../repositories/AiRepository');
const CostumError = require('../utils/CostumError');

const aiOptions = { apiKey: process.env.GEMINI_API_KEY };
if (process.env.NODE_ENV === 'test') {
  aiOptions.httpOptions = { fetch: globalThis.fetch };
}

const ai = new GoogleGenAI(aiOptions);

const toolHandlers = {
  getFleetCars: aiRepository.getFleetCars,
  getCarMaintenances: aiRepository.getCarMaintenances,
  getMaintenanceCostSummary: aiRepository.getMaintenanceCostSummary,
  getOverdueCars: aiRepository.getOverdueCars,
};

function applySlidingWindow(history, maxMessages) {
  if (!Array.isArray(history) || history.length === 0) return [];

  const sliced = history.slice(-maxMessages).map((item) => ({
    role: item.role,
    parts: [{ text: item.text }],
  }));

  while (sliced.length > 0 && sliced[0].role !== 'user') {
    sliced.shift();
  }

  return sliced;
}

async function chatWithAssistant({ userID, message, history = [] }) {
  if (!userID) {
    throw new CostumError('Yetkisiz işlem: userID gerekli.', 401);
  }

  if (!process.env.GEMINI_API_KEY) {
    throw new CostumError('Yapay zeka servisi yapılandırılmamış.', 500);
  }

  const contents = [
    ...applySlidingWindow(history, AI_CONFIG.maxHistoryMessages),
    { role: 'user', parts: [{ text: message }] },
  ];

  const config = {
    systemInstruction: buildSystemInstruction(),
    temperature: AI_CONFIG.temperature,
    tools: [{ functionDeclarations: toolDeclarations }],
  };

  let iterations = 0;
  let totalTokens = 0;
  const toolsUsed = [];

  while (iterations < AI_CONFIG.maxToolIterations) {
    iterations++;

    const response = await ai.models.generateContent({
      model: AI_CONFIG.model,
      contents,
      config,
    });

    totalTokens += response.usageMetadata?.totalTokenCount || 0;

    const functionCalls = response.functionCalls;

    if (!functionCalls || functionCalls.length === 0) {
      return {
        reply: response.text || 'Şu an yanıt üretilemedi.',
        toolsUsed,
        totalTokens,
      };
    }

    const modelContent = response.candidates?.[0]?.content;
    if (modelContent) {
      contents.push(modelContent);
    }

    const functionResponseParts = [];

    for (const call of functionCalls) {
      toolsUsed.push(call.name);
      let result;

      if (Object.hasOwn(toolHandlers, call.name)) {
        result = await toolHandlers[call.name](userID, call.args);
      } else {
        result = { error: `Tanımsız araç: ${call.name}` };
      }

      functionResponseParts.push({
        functionResponse: {
          name: call.name,
          response: { result },
        },
      });
    }

    contents.push({
      role: 'user',
      parts: functionResponseParts,
    });
  }

  return {
    reply: 'İsteğinizi işlerken maksimum sorgu adımına ulaşıldı. Sorunuzu biraz daha daraltıp tekrar deneyin.',
    toolsUsed,
    totalTokens,
  };
}

module.exports = { chatWithAssistant };   