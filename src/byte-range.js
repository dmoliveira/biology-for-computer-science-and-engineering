// A cached MP4/MP3 is a complete representation. Browsers may request just
// the first two bytes to probe it, an open-ended range, or the final trailer.
// Ignore multipart or unknown units and return the full representation.
export async function byteRange(response, header) {
  const found = /^bytes=(\d*)-(\d*)$/i.exec(header?.trim());
  if (!found || (!found[1] && !found[2])) return response;
  const bytes = await response.arrayBuffer(),
    size = bytes.byteLength;
  const start = found[1]
    ? Number(found[1])
    : Math.max(0, size - Number(found[2]));
  const end =
    !found[1] || !found[2] ? size - 1 : Math.min(size - 1, Number(found[2]));
  const headers = new Headers();
  headers.set("Accept-Ranges", "bytes");
  if (start >= size || start > end) {
    headers.set("Content-Range", "bytes */" + size);
    return new Response(null, { status: 416, headers });
  }
  const type = response.headers.get("Content-Type");
  if (type) headers.set("Content-Type", type);
  headers.set("Content-Range", "bytes " + start + "-" + end + "/" + size);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(bytes.slice(start, end + 1), { status: 206, headers });
}
