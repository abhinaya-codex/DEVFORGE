/* DevForge — storage.js
   Thin wrapper around localStorage. Everything DevForge remembers
   lives under keys prefixed "devforge:" so EXPORT/IMPORT can grab it all. */

const DFStorage = (() => {
  const PREFIX = "devforge:";

  function get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function set(key, value) {
    try {
      localStorage.setItem(PREFIX + key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.warn("DevForge storage full or unavailable", e);
      return false;
    }
  }

  function remove(key) {
    localStorage.removeItem(PREFIX + key);
  }

  function allKeys() {
    return Object.keys(localStorage).filter(k => k.startsWith(PREFIX));
  }

  function exportAll() {
    const out = {};
    allKeys().forEach(k => { out[k.slice(PREFIX.length)] = get(k.slice(PREFIX.length)); });
    return JSON.stringify({ devforge_export: true, exportedAt: new Date().toISOString(), data: out }, null, 2);
  }

  function importAll(jsonString) {
    const parsed = JSON.parse(jsonString);
    const data = parsed.data || parsed; // tolerate raw dumps
    Object.keys(data).forEach(k => set(k, data[k]));
    return Object.keys(data).length;
  }

  function pushRecent(tool) {
    const recents = get("recent_tools", []);
    const filtered = recents.filter(r => r.id !== tool.id);
    filtered.unshift({ ...tool, at: Date.now() });
    set("recent_tools", filtered.slice(0, 8));
  }

  function bumpToolCount() {
    const n = get("tool_run_count", 0) + 1;
    set("tool_run_count", n);
    return n;
  }

  return { get, set, remove, allKeys, exportAll, importAll, pushRecent, bumpToolCount };
})();
