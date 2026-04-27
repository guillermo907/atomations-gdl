const SITE_CONFIG_BLOB_PATH = "data/site-config.json";

export function blobStorageEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

async function loadBlobSdk() {
  return import("@vercel/blob");
}

export async function putPublicBlob(pathname: string, body: Buffer | string, contentType: string) {
  const { put } = await loadBlobSdk();
  const result = await put(pathname, body, {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
    contentType,
  });

  return result.url;
}

export async function readSiteConfigBlob<T>() {
  const { head } = await loadBlobSdk();

  try {
    const metadata = await head(SITE_CONFIG_BLOB_PATH);
    const response = await fetch(metadata.url, { cache: "no-store" });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

export async function writeSiteConfigBlob<T>(value: T) {
  const payload = JSON.stringify(value, null, 2);
  await putPublicBlob(SITE_CONFIG_BLOB_PATH, payload, "application/json");
}
