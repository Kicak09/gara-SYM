/** Strona w claude.ai działa w zamkniętej ramce: pobieranie idzie przez jej własną funkcję, a udostępnianie jest zablokowane. */
interface Downloads { save(file: { filename: string; data: Blob | string }): Promise<unknown> }
const host = () => (window as { claude?: { use?: (name: string) => Promise<unknown> } }).claude;
export const hosted = () => typeof host()?.use === 'function';

/** Zapisuje plik u użytkownika. Rzuca błąd, gdy się nie udało albo użytkownik odmówił. */
export async function saveFile(filename: string, data: Blob): Promise<void> {
  if (hosted()) {
    const d = (await host()!.use!('downloads')) as Downloads | null;
    if (!d) throw new Error('downloads');
    await d.save({ filename, data });
    return;
  }
  const url = URL.createObjectURL(data), a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
