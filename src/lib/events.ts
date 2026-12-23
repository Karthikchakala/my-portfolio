export const ASSISTANT_OPEN = "assistant:open";

/** Lets any button open the assistant without shared state. */
export const openAssistant = () => window.dispatchEvent(new Event(ASSISTANT_OPEN));
