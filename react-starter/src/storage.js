// Tasks are kept in the browser (localStorage). Replace this module with calls to your API
// (a Galon Function) when the data must be shared between devices.
const KEY = "galon-react-starter.tasks";

export function loadTasks(store = globalThis.localStorage) {
  try {
    const raw = store?.getItem(KEY);
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? list.filter((t) => t && typeof t.title === "string") : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks, store = globalThis.localStorage) {
  try {
    store?.setItem(KEY, JSON.stringify(tasks));
  } catch {
    // storage full or blocked: the app keeps working in memory
  }
}
