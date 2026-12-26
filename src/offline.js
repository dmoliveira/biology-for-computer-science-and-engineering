import { icon } from "./ui.js";
const root = new URL("./", location.href).href;
const workerURL = new URL("offline-worker.js", root).href;
const prefix = "lifestack:" + root + ":";
const supported =
  import.meta.env.PROD &&
  isSecureContext &&
  "serviceWorker" in navigator &&
  "caches" in window;
async function lookup() {
  const reg = await navigator.serviceWorker.getRegistration(root);
  // GitHub Pages can share an origin with unrelated projects. Only touch this scope.
  if (!reg || reg.scope !== root) return;
  if (
    [reg.installing, reg.waiting, reg.active].some(
      (w) => w && w.scriptURL !== workerURL,
    )
  )
    throw Error("Another app is using this location.");
  return reg;
}
function contact(worker, operation) {
  return new Promise((resolve, reject) => {
    const pair = new MessageChannel();
    const finish = () => {
      clearTimeout(timer);
      pair.port1.close();
    };
    const timer = setTimeout(
      () => {
        finish();
        reject(Error("Request timed out"));
      },
      operation === "repair" ? 120000 : 10000,
    );
    pair.port1.onmessage = (e) => {
      finish();
      resolve(e.data);
    };
    worker.postMessage(operation, [pair.port2]);
  });
}
function installed(worker, hasPrior) {
  return new Promise((resolve, reject) => {
    function changed() {
      if (
        worker.state === "activated" ||
        (hasPrior && worker.state === "installed")
      )
        finish();
      if (worker.state === "redundant")
        finish(Error("The download did not finish."));
    }
    function finish(error) {
      clearTimeout(timer);
      worker.removeEventListener("statechange", changed);
      if (error) reject(error);
      else resolve();
    }
    const timer = setTimeout(
      () => finish(Error("The download took too long.")),
      150000,
    );
    worker.addEventListener("statechange", changed);
    changed();
  });
}
export async function offlinePanel(host) {
  const intro = `<div class="panel"><div class="eyebrow">${icon("CloudDownload", 16)} Offline study</div><h2>Take the course offline</h2>`;
  const button = (id, text, primary = false) =>
    `<button data-offline="${id}" class="btn ${primary ? "primary" : "secondary"}">${text}</button>`;
  const draw = (text, actions = "") => {
    if (host.isConnected)
      host.innerHTML = intro + `<p role="status">${text}</p>${actions}</div>`;
  };
  if (!supported) {
    draw(
      "Use a secure browser with service workers on the published site to download the course.",
    );
    return;
  }
  let pending = false;
  async function refresh(note = "") {
    const reg = await lookup();
    if (reg?.installing) {
      draw(
        "Saving the course. Leave this tab open until the download finishes.",
      );
      await installed(reg.installing, !!reg.active);
    }
    if (reg?.waiting && reg.active) {
      draw(
        "An updated edition is ready. Reload to use it in this tab.",
        button("activate", "Update and reload", true) +
          button("remove", "Remove offline copy"),
      );
      return;
    }
    if (reg?.active) {
      if (reg.active.state === "activating") await installed(reg.active, false);
      const info = await contact(reg.active, "status");
      if (info.ready)
        draw(
          note +
            "Ready offline. Lessons, visuals, labs, coding exercises and films are on this device. External readings, community posts and some speech voices still need a connection.",
          button("check", "Check for updates") +
            button("remove", "Remove offline copy"),
        );
      else
        draw(
          "Some course files are missing. Reconnect to download them again.",
          button("repair", "Repair offline copy", true) +
            button("remove", "Remove offline copy"),
        );
      return;
    }
    draw(
      note +
        "Save all lessons, data, labs, code exercises and films on this device. About 14 MB. Your study backup is separate.",
      button("install", "Download course", true),
    );
  }
  const fail = () =>
    draw(
      "Could not verify the download. Check your connection, available storage and browser settings. Your study records are unchanged.",
      button("retry", "Check again"),
    );
  host.onclick = async (event) => {
    const action = event.target.closest("[data-offline]")?.dataset.offline;
    if (!action || pending) return;
    pending = true;
    try {
      const reg = await lookup();
      let note = "";
      if (action === "install" && !reg) {
        draw(
          "Saving the course. Leave this tab open until the download finishes.",
        );
        const download = await navigator.serviceWorker.register(workerURL, {
          scope: root,
          updateViaCache: "none",
        });
        const w = download.installing || download.waiting || download.active;
        if (!w) throw Error("Unable to start.");
        await installed(w, false);
      } else if (action === "remove" && reg) {
        draw("Removing the offline edition…");
        if (!(await reg.unregister()))
          throw Error("Unable to remove the offline copy.");
        await Promise.all(
          (await caches.keys())
            .filter((name) => name.startsWith(prefix))
            .map((name) => caches.delete(name)),
        );
        note = "Offline copy removed. Your work is unchanged. ";
      } else if (action === "check" && reg) {
        draw("Checking for changes…");
        try {
          await reg.update();
          note = "Checked for updates. ";
        } catch {
          note = "Could not reach the server. ";
        }
      } else if (action === "repair" && reg?.active) {
        draw("Downloading missing files…");
        await contact(reg.active, "repair");
      } else if (action === "activate" && reg?.waiting) {
        const w = reg.waiting;
        draw("Updating the offline course…");
        w.postMessage("activate");
        await installed(w, false);
        location.reload();
        return;
      }
      await refresh(note);
      host.querySelector("button")?.focus({ preventScroll: true });
    } catch {
      fail();
    } finally {
      pending = false;
    }
  };
  draw("Checking this device…");
  try {
    await refresh();
  } catch {
    fail();
  }
}
