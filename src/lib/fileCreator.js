/**
 * Parse LLM output into an array of { name, content } file objects.
 * Expects code blocks where the first line is a comment containing the filename:
 *   ```python
 *   # main.py
 *   ...code...
 *   ```
 */
export function parseFileBlocks(output) {
  const files = [];
  const regex = /```(\w*)\n([\s\S]*?)```/g;
  let match;

  while ((match = regex.exec(output)) !== null) {
    const lines = match[2].split('\n');
    const firstLine = lines[0].trim();

    // Match comment styles: # file  // file  -- file  <!-- file -->
    const fileMatch = firstLine.match(
      /^(?:\/\/|#|--|<!--)\s*([\w.\-/]+\.\w+)/
    );
    if (!fileMatch) continue;

    const name = fileMatch[1].replace(/^\//, ''); // strip leading slash
    const content = lines.slice(1).join('\n').trimEnd() + '\n';
    files.push({ name, content });
  }

  return files;
}

/**
 * Write parsed files into a user-selected directory.
 * Handles nested paths (e.g. src/components/Foo.jsx).
 * Returns the number of files written.
 */
export async function writeFilesToDisk(files) {
  const root = await window.showDirectoryPicker({ mode: 'readwrite' });

  for (const file of files) {
    const parts = file.name.split('/');
    let dir = root;

    // Create intermediate directories
    for (const segment of parts.slice(0, -1)) {
      dir = await dir.getDirectoryHandle(segment, { create: true });
    }

    const filename = parts[parts.length - 1];
    const fileHandle = await dir.getFileHandle(filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(file.content);
    await writable.close();
  }

  return files.length;
}
