import { useCallback, useEffect, useState } from "react";

function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return hash.toString(36);
}

const HASH_PREFIX_LENGTH = 500;
const PLACEHOLDER_TEXT = "Тестовый документ. Откройте документ в Word для полноценной работы.";
const PLACEHOLDER_TITLE = "Тестовый документ";
const PLACEHOLDER_HASH = simpleHash(PLACEHOLDER_TEXT.slice(0, HASH_PREFIX_LENGTH));

export interface DocumentState {
  documentHash: string;
  documentTitle: string;
  documentText: string;
  isOfficeReady: boolean;
}

async function readDocument(): Promise<{ text: string; title: string } | null> {
  if (typeof Office === "undefined" || !Office.context?.document) {
    return null;
  }

  return new Promise<{ text: string; title: string }>((resolve, reject) => {
    Word.run(async (context) => {
      const body = context.document.body;
      body.load("text");
      const props = context.document.properties;
      props.load("title");
      await context.sync();
      resolve({ text: body.text, title: props.title || "Документ" });
    }).catch(reject);
  });
}

export function useDocumentHash() {
  const [state, setState] = useState<DocumentState>({
    documentHash: PLACEHOLDER_HASH,
    documentTitle: PLACEHOLDER_TITLE,
    documentText: PLACEHOLDER_TEXT,
    isOfficeReady: false,
  });

  // Read document once on mount
  useEffect(() => {
    readDocument().then((result) => {
      if (!result) return;
      const hash = simpleHash(result.text.slice(0, HASH_PREFIX_LENGTH));
      setState({
        documentHash: hash,
        documentTitle: result.title,
        documentText: result.text,
        isOfficeReady: true,
      });
    }).catch(() => {});
  }, []);

  // Refresh document — call before sending messages
  const refreshDocument = useCallback(async () => {
    try {
      const result = await readDocument();
      if (!result) return state;

      const hash = simpleHash(result.text.slice(0, HASH_PREFIX_LENGTH));
      const newState: DocumentState = {
        documentHash: hash,
        documentTitle: result.title,
        documentText: result.text,
        isOfficeReady: true,
      };
      setState(newState);
      return newState;
    } catch {
      return state;
    }
  }, [state]);

  return { ...state, refreshDocument };
}
