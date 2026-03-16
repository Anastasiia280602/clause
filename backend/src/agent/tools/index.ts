import type { ChatCompletionTool } from "openai/resources/chat/completions";

export const TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "check_requisites",
      description:
        "Validate contract party details: checksums for INN, OGRN, bank accounts, and verify against EGRUL via DaData. Call when user asks to check requisites, verify a contract, or when you see party details in the document. Extract all available fields from the document text and pass them.",
      parameters: {
        type: "object",
        properties: {
          parties: {
            type: "array",
            description: "Стороны договора с их реквизитами",
            items: {
              type: "object",
              properties: {
                name: { type: "string", description: "Название стороны (например: ООО «Ромашка»)" },
                inn: { type: "string", description: "ИНН (10 или 12 цифр)" },
                ogrn: { type: "string", description: "ОГРН (13 цифр) или ОГРНИП (15 цифр)" },
                kpp: { type: "string", description: "КПП (9 цифр)" },
                bik: { type: "string", description: "БИК банка (9 цифр)" },
                account: { type: "string", description: "Расчётный счёт (20 цифр)" },
                corr_account: { type: "string", description: "Корреспондентский счёт (20 цифр)" },
                address: { type: "string", description: "Юридический адрес" },
                director: { type: "string", description: "ФИО руководителя / подписанта" },
              },
              required: ["name"],
            },
          },
        },
        required: ["parties"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "suggest_next_questions",
      description:
        "Always call after every response. Suggest 2-3 specific follow-up questions in Russian relevant to the conversation. Never write these questions in the response text.",
      parameters: {
        type: "object",
        properties: {
          questions: {
            type: "array",
            items: { type: "string" },
            description: "2-3 short follow-up questions in Russian",
          },
        },
        required: ["questions"],
      },
    },
  },
];
