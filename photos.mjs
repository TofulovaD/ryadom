export const photoLimits = { photoCount: 300, photoBytes: 120_000_000, photoItemBytes: 2_000_000 };
const prefix = 'data:image/jpeg;base64,';
const storeName = 'album';
let database;
let urls = new Map();

export function isJournalPhotoSource(source) {
  return typeof source === 'string' && source.length <= photoLimits.photoItemBytes
    && /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(source);
}

function open() {
  if (!database) {
    database = new Promise((resolve, reject) => {
      const request = indexedDB.open('ryadom-photo-journal', 1);
      request.onupgradeneeded = () => request.result.createObjectStore(storeName, { keyPath: 'id' });
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); database = null; };
        resolve(db);
      };
    }).catch((error) => { database = null; throw error; });
  }
  return database;
}

async function transaction(mode, run) {
  const db = await open();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, mode);
    let result;
    let failure;
    const execute = (work) => {
      try { result = work(); } catch (error) { failure = error; tx.abort(); }
    };
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(failure || tx.error || new Error('Photo transaction aborted'));
    execute(() => run(tx.objectStore(storeName), (request, callback) => {
      request.onsuccess = () => execute(() => callback(request.result));
    }));
  });
}

function portableSize({ blob }) {
  return prefix.length + Math.ceil(blob.size / 3) * 4;
}

function checkSize(rows) {
  const total = rows.reduce((sum, row) => sum + portableSize(row), 0);
  if (rows.length > photoLimits.photoCount || total > photoLimits.photoBytes
      || rows.some((row) => portableSize(row) > photoLimits.photoItemBytes)) {
    throw new DOMException('Photo album limit exceeded', 'AlbumLimit');
  }
}

function fromPortable({ id, date, caption, src }) {
  if (!isJournalPhotoSource(src)) throw new TypeError('Invalid JPEG photo');
  const bytes = Uint8Array.from(atob(src.slice(prefix.length)), (char) => char.charCodeAt(0));
  return { id, date, caption, blob: new Blob([bytes], { type: 'image/jpeg' }) };
}

function toPortable({ id, date, caption, blob }) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve({ id, date, caption, src: reader.result });
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function getRows() {
  return transaction('readonly', (store, onResult) => onResult(store.getAll(), (rows) => rows));
}

function displayRows(rows) {
  const next = new Map();
  const photos = rows.map(({ id, date, caption, blob }) => {
    const src = urls.get(id) || URL.createObjectURL(blob);
    next.set(id, src);
    return { id, date, caption, src, bytes: portableSize({ blob }) };
  });
  for (const [id, src] of urls) if (!next.has(id)) URL.revokeObjectURL(src);
  urls = next;
  return photos;
}

export async function readPhotoAlbum() {
  return displayRows(await getRows());
}

export async function migratePhotoAlbum(photos) {
  if (!photos.length) return;
  const legacyRows = photos.map(fromPortable);
  await transaction('readwrite', (store, onResult) => onResult(store.getAll(), (rows) => {
    const ids = new Set(rows.map(({ id }) => id));
    const newRows = legacyRows.filter(({ id }) => !ids.has(id));
    checkSize([...rows, ...newRows]);
    for (const row of newRows) store.add(row);
  }));
}

export async function exportPhotoAlbum() {
  const photos = [];
  for (const row of await getRows()) photos.push(await toPortable(row));
  return photos;
}

export async function replacePhotoAlbum(photos) {
  const rows = photos.map(fromPortable);
  checkSize(rows);
  await transaction('readwrite', (store) => {
    store.clear();
    for (const row of rows) store.add(row);
  });
  for (const src of urls.values()) URL.revokeObjectURL(src);
  urls.clear();
  return displayRows(rows);
}

export async function addPhoto(photo) {
  await transaction('readwrite', (store, onResult) => onResult(store.getAll(), (rows) => {
    checkSize([...rows, photo]);
    store.add(photo);
  }));
}

export function removePhoto(id) {
  return transaction('readwrite', (store) => { store.delete(id); });
}
