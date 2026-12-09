// The vault key and decrypted object URLs live only in this reader instance.
const vault = new URL("../data/thicker-papers/sealed/", import.meta.url);
const encoder = new TextEncoder();
async function payload(name) {
  const response = await fetch(new URL(name + ".enc", vault));
  if (!response.ok) throw new Error("The protected edition could not be loaded.");
  return new Uint8Array(await response.arrayBuffer());
}
function openPayload(key, name, bytes) {
  return crypto.subtle.decrypt({
    name: "AES-GCM", iv: bytes.subarray(16, 28), additionalData: encoder.encode(name)
  }, key, bytes.subarray(28));
}
export async function unlockEdition(password) {
  const text = await payload("text");
  const material = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveKey"]);
  const key = await crypto.subtle.deriveKey({name:"PBKDF2", hash:"SHA-256", salt:text.subarray(0,16), iterations:600000},
    material, {name:"AES-GCM", length:256}, false, ["decrypt"]);
  const clear = await openPayload(key, "text", text);
  const edition = JSON.parse(new TextDecoder().decode(clear));
  const blobs = await Promise.all(edition.plates.map(async (_, i) => {
    const name = "plate-" + i;
    return new Blob([await openPayload(key, name, await payload(name))], {type:"image/webp"});
  }));
  edition.plates.forEach((plate,i) => { plate.src = URL.createObjectURL(blobs[i]); });
  return edition;
}
export function releaseEdition(edition) {
  for (const plate of edition.plates) URL.revokeObjectURL(plate.src);
}
