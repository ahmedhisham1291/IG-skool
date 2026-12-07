// Sends a file from the browser straight to its signed upload link in Storage, so the file
// does not pass through the panel's server. The link holds a one-time token for one path; it is
// not a session (docs/adr/0017). The file is checked again on the server by add_file.

export async function uploadToSignedUrl(
  uploadUrl: string,
  file: File,
  contentType: string,
): Promise<boolean> {
  try {
    const response = await fetch(uploadUrl, {
      method: 'PUT',
      body: file,
      headers: {
        'content-type': contentType,
        'x-upsert': 'false',
        'cache-control': 'max-age=3600',
      },
      credentials: 'omit',
    });
    return response.ok;
  } catch {
    return false;
  }
}
