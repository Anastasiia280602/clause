import type { ChatCompletionTool } from "openai/resources/chat/completions";

export const TOOLS: ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "check_requisites",
      description:
        "Валидировать реквизиты сторон договора: проверить контрольные суммы (ИНН, ОГРН, р/с, к/с) и сверить данные с ЕГРЮЛ через DaData. Ты сам извлекаешь реквизиты из документа и передаёшь их сюда.",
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
        "После каждого ответа вызови эту функцию чтобы предложить пользователю 2-3 вопроса которые он мог бы задать дальше. Вызывай ВСЕГДА после ответа.",
      parameters: {
        type: "object",
        properties: {
          suggestions: {
            type: "array",
            items: { type: "string" },
            description: "2-3 коротких вопроса-подсказки",
          },
        },
        required: ["suggestions"],
      },
    },
  },
];
