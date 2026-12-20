import { checkWorkspace, withEvidenceFile } from './snapshot.js';

const pngEnd = Buffer.from('0000000049454e44ae426082', 'hex');
const jpegEnd = Buffer.from('ffd9', 'hex');

export async function readEvidenceFile(workspace, path) {
  return withEvidenceFile(workspace, path, async (handle, stat) => {
    if (!stat.size || stat.size > 4 * 1024 * 1024) {
      throw new Error('Evidence file must be nonempty and at most 4 MiB');
    }
    const bytes = Buffer.allocUnsafe(stat.size);
    let offset = 0;
    while (offset < bytes.length) {
      const { bytesRead } = await handle.read(bytes, offset, bytes.length - offset, offset);
      if (!bytesRead) throw new Error('Evidence file was truncated during reading');
      offset += bytesRead;
    }
    return bytes;
  });
}

export async function readRender(cwd, path, restrictedFolders) {
  const workspace = await checkWorkspace(cwd, restrictedFolders);
  const bytes = await readEvidenceFile(workspace, path);
  const image = new Bun.Image(bytes, { maxPixels: 4096 * 4096 });
  const { format } = await image.metadata();
  const end = format === 'png' ? pngEnd : format === 'jpeg' ? jpegEnd : null;
  if (!end || !bytes.subarray(-end.length).equals(end)) {
    throw new Error('Render must be a complete PNG or JPEG');
  }
  await image.resize(1, 1).png().bytes();
  return { type: 'image', mimeType: `image/${format}`, data: bytes.toString('base64') };
}
