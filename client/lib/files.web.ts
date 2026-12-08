export async function toPart(uri: string): Promise<Blob> { return (await fetch(uri)).blob(); }

/** Opens the tab before asking for the link: browsers block one opened later as a pop-up. */
export async function openLink(getUrl: () => Promise<string>) {
  const tab = window.open('', '_blank');
  try {
    const url = await getUrl();
    if (tab) { tab.opener = null; tab.location.href = url; } else window.location.href = url;
  } catch (error) { tab?.close(); throw error; }
}

export async function saveText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
