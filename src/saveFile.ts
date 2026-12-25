import { File, Paths } from 'expo-file-system';
import { shareAsync } from 'expo-sharing';

import type { ExportFile } from '@/logic/export';

export async function saveFile({ name, type, bytes }: ExportFile) {
  const file = new File(Paths.cache, name);
  file.create({ overwrite: true });
  await file.write(bytes);
  await shareAsync(file.uri, { mimeType: type, dialogTitle: name });
}
