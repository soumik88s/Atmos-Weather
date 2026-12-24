/**
 * Native Windows Tauri 2 desktop integration bridge.
 * Safely detects Tauri runtime and exposes window control actions with
 * graceful web-mode fallbacks so the UI remains interactive in both desktop & browser.
 */

export function isTauriRuntime() {
  return typeof window !== 'undefined' && Boolean(window.__TAURI_INTERNALS__ || window.__TAURI__);
}

async function getCurrentTauriWindow() {
  if (!isTauriRuntime()) return null;
  try {
    const spec = '@tauri-apps/api/window';
    const winApi = await import(/* @vite-ignore */ spec);
    return winApi.getCurrentWindow();
  } catch {
    return null;
  }
}

export async function minimizeDesktopWindow() {
  const win = await getCurrentTauriWindow();
  if (win) {
    await win.minimize();
    return true;
  }
  return false;
}

export async function closeDesktopWindow() {
  const win = await getCurrentTauriWindow();
  if (win) {
    await win.close();
    return true;
  }
  return false;
}

export async function setDesktopAlwaysOnTop(enabled) {
  const win = await getCurrentTauriWindow();
  if (win) {
    await win.setAlwaysOnTop(Boolean(enabled));
    return true;
  }
  return false;
}

export async function setDesktopCompactSize(compact, rememberedSize = null) {
  const win = await getCurrentTauriWindow();
  if (!win) return false;
  try {
    const spec = '@tauri-apps/api/window';
    const { LogicalSize } = await import(/* @vite-ignore */ spec);
    if (compact) {
      await win.setSize(new LogicalSize(360, 260));
    } else {
      const w = rememberedSize?.width || 430;
      const h = rememberedSize?.height || 650;
      await win.setSize(new LogicalSize(w, h));
    }
    return true;
  } catch {
    return false;
  }
}

export async function startWindowDragging() {
  const win = await getCurrentTauriWindow();
  if (win) {
    try {
      await win.startDragging();
    } catch {
      // Ignore if pointer drag canceled
    }
  }
}
