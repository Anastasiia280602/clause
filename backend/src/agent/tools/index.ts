import type { ChatCompletionTool } from "openai/resources/chat/completions";

export const TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "check_requisites",
      description:
        "Проверить реквизиты (ИНН, ОГРН, КПП, БИК, расчётный счёт и др.) всех сторон в документе. Валидирует контрольные суммы и проверяет данные по ЕГРЮЛ через DaData.",
      parameters: {
        type: "object",
        properties: {
          document_text: {
            type: "string",
            description: "Текст документа для проверки реквизитов",
          },
        },
        required: ["document_text"],
      },
    },
  },
];
