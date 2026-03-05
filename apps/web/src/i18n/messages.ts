import ru from "../messages/ru.json";
import en from "../messages/en.json";
import type { Locale } from "./locale";

const messages: Record<string, typeof ru> = { ru, en };

export function getMessages(locale: Locale) {
  return messages[locale] ?? messages.ru;
}
