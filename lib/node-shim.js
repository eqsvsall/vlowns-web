// Menjalankan mesin download Mori di Node (server). Mori ditulis untuk WebView, jadi
// window / localStorage / document disediakan di sini sekadar cukup supaya modulnya bisa jalan.
const mem = new Map();
if (typeof globalThis.window === 'undefined') globalThis.window = globalThis;
if (typeof globalThis.localStorage === 'undefined') {
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => void mem.set(k, String(v)),
    removeItem: (k) => void mem.delete(k),
    clear: () => mem.clear(),
  };
}
if (typeof globalThis.document === 'undefined') {
  globalThis.document = { addEventListener() {}, removeEventListener() {}, getElementById: () => null, querySelector: () => null, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, setAttribute() {}, appendChild() {} }), body: { appendChild() {} } };
}
if (typeof globalThis.addEventListener === 'undefined') globalThis.addEventListener = () => {};
