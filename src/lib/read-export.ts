import { toast } from 'sonner';
import type { LinkedInExport } from './linkedin-export';

export type Parse = (buffer: ArrayBuffer) => LinkedInExport;

export function checkXlsx(file: File) {
  if (!file.name.toLowerCase().endsWith('.xlsx')) {
    throw new Error('Envie um arquivo .xlsx exportado do LinkedIn.');
  }
}

export async function readExport(file: File, parse: Parse) {
  checkXlsx(file);
  return parse(await file.arrayBuffer());
}

export function toastReadError(err: unknown) {
  toast.error(err instanceof Error ? err.message : 'Não foi possível ler esse arquivo.');
}
