import type { Messages } from "@/i18n";
import { getMessages, Language } from "@/i18n";

let messages = getMessages(Language.EN);

export function getMonacoMessages(): Messages {
  return messages;
}

export function applyMonacoMessages(next: Messages): void {
  messages = next;
}
