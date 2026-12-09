/** Browsers cannot fire a daily reminder while the page is closed. */
export const remindersSupported = false;
export async function askForReminders(): Promise<boolean> { return false; }
export async function syncReminders(_enabled: boolean): Promise<void> {}
