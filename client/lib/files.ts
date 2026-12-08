import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';

/** Expo's fetch does not accept React Native's { uri } form parts, so hand it a real file. */
export async function toPart(uri: string): Promise<Blob> { return new File(uri); }

export async function openLink(getUrl: () => Promise<string>) { await WebBrowser.openBrowserAsync(await getUrl()); }

export async function saveText(name: string, text: string) {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  file.write(text);
  try { await Sharing.shareAsync(file.uri, { mimeType: 'application/json' }); } finally { file.delete(); }
}
