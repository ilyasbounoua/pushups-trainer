import type { ExportFile } from '@/logic/export';

export async function saveFile({ name, type, bytes }: ExportFile) {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
