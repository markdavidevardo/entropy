export async function downloadBlob(fileName: string, blob: Blob) {
  const save = window.electronAPI?.saveFile;
  if (save) {
    await save(fileName, await blob.arrayBuffer());
    return;
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const fileSafe = (name: string, fallback: string) => name.trim().replace(/[^a-zA-Z0-9_-]+/g, '_').replace(/^_+|_+$/g, '') || fallback;
