import {
  WebGLRenderer,
  Scene,
  Group,
  Vector2,
  Vector3,
  OrthographicCamera,
  HemisphereLight,
  DirectionalLight,
  Box3,
  Raycaster,
} from "three";
import { cellGeometry } from "./cell-geometry.js";

// Camera faces the open side. A static scene only redraws on interaction.
export function createScene(canvas, context, mark, choose, report) {
  const renderer = new WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  const scene = new Scene(),
    pivot = new Group(),
    model = cellGeometry();
  pivot.add(model.root);
  scene.add(pivot);
  const camera = new OrthographicCamera(-3.5, 3.5, 2.7, -2.7, 0.1, 50);
  camera.position.z = 12;
  const hemi = new HemisphereLight(0xfffaeb, 0xb6d5df, 1.77);
  const light = (c, n, x, y, z) => {
    const lamp = new DirectionalLight(c, n);
    lamp.position.set(x, y, z);
    scene.add(lamp);
  };
  scene.add(hemi);
  light(0xfff3df, 2.2, -4, 6, 6);
  light(0xb0d9ff, 0.66, 3, -3, 5);
  light(0xaadfe3, 1.64, 2, 2, -3);
  const ray = new Raycaster(),
    pointer = new Vector2();
  const boxes = new Map(
    [...model.parts].map(([id, list]) => [
      id,
      new Box3().setFromObject(list[0]),
    ]),
  );
  let yaw = -0.09,
    pitch = -0.245,
    zoom = 1,
    spin = false,
    pending = 0,
    fence = null,
    last = 0,
    disposed = false;
  let focus = null,
    point = null,
    drag,
    isolation = false,
    scale = 1;
  const limit = (x, l, h) => Math.max(l, Math.min(h, x));
  function render(now = 0) {
    pending = 0;
    if (disposed || canvas.hidden) return;
    // Let a slow GPU finish before submitting another frame. Poll with a
    // zero timeout so keyboard and pointer events keep being processed.
    if (fence) {
      if (context.clientWaitSync(fence, 0, 0) === context.TIMEOUT_EXPIRED) {
        requestDraw();
        return;
      }
      context.deleteSync(fence);
      fence = null;
    }
    if (spin) {
      if (last && now - last < 1000 / 32) {
        requestDraw();
        return;
      }
      if (last) yaw += Math.min(65, now - last) * 0.00045;
      last = now;
    }
    pivot.rotation.set(pitch, yaw, 0, "YXZ");
    camera.zoom = zoom * scale;
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
    fence = context.fenceSync(context.SYNC_GPU_COMMANDS_COMPLETE, 0);
    if (point) {
      const p = point
        .clone()
        .applyMatrix4(model.root.matrixWorld)
        .project(camera);
      mark.style.left = (50 + p.x * 50).toFixed(2) + "%";
      mark.style.top = (50 - p.y * 50).toFixed(2) + "%";
      mark.hidden =
        Math.abs(p.x) > 0.96 ||
        Math.abs(p.y) > 0.96 ||
        isolation ||
        Math.cos(yaw) * Math.cos(pitch) < 0;
    } else mark.hidden = true;
    report({ zoom, spin, yaw, pitch });
    if (spin) requestDraw();
  }
  function requestDraw() {
    if (!pending && !disposed) pending = requestAnimationFrame(render);
  }
  function resize() {
    if (disposed) return;
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    // Keep the fragment workload bounded on high-density touchscreens.
    renderer.setPixelRatio(
      Math.min(2, Math.sqrt(960000 / (w * h)), window.devicePixelRatio || 1),
    );
    renderer.setSize(w, h, false);
    const aspect = w / h,
      width = Math.max(6.8, 5.18 * aspect);
    camera.left = -width / 2;
    camera.right = width / 2;
    camera.bottom = -width / (2 * aspect);
    camera.top = -camera.bottom;
    requestDraw();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  const listeners = new AbortController();
  function listen(target, name, fn) {
    target.addEventListener(name, fn, { signal: listeners.signal });
  }
  function stop() {
    spin = false;
    last = 0;
  }
  function turn(x, y) {
    stop();
    yaw += x;
    pitch = limit(pitch + y, -1.52, 1.52);
    requestDraw();
  }
  function changeZoom(step) {
    zoom = limit(Math.round((zoom + step) * 100) / 100, 0.75, 2.25);
    requestDraw();
  }
  function home() {
    stop();
    yaw = -0.09;
    pitch = -0.245;
    zoom = 1;
    requestDraw();
  }
  function focusOn(id, where, alone = false) {
    focus = boxes.get(id);
    isolation = !!(alone && focus);
    point = where ? new Vector3(...where) : null;
    for (const [part, groups] of model.parts)
      groups.forEach(
        (g, i) => (g.visible = !isolation || (part === id && i === 0)),
      );
    model.root.position.set(0, 0, 0);
    scale = 1;
    if (isolation) {
      model.root.position.copy(focus.getCenter(new Vector3())).negate();
      const size = focus.getSize(new Vector3());
      scale = 4.38 / Math.max(size.x, size.y * 1.2, size.z);
    }
    model.highlight(id);
    home();
  }
  function clickPart(x, y) {
    const rect = canvas.getBoundingClientRect();
    pointer.set(
      (2 * (x - rect.left)) / rect.width - 1,
      1 - (2 * (y - rect.top)) / rect.height,
    );
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(
      model.targets.filter((t) => t.parent.visible),
      false,
    )[0];
    if (hit && !isolation)
      choose(
        hit.object.userData.part,
        hit.point
          .clone()
          .applyMatrix4(model.root.matrixWorld.clone().invert())
          .toArray(),
      );
  }
  listen(canvas, "pointerdown", (e) => {
    if (e.button !== 0 || drag) return;
    stop();
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, distance: 0 };
    canvas.setPointerCapture(e.pointerId);
  });
  listen(canvas, "pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    drag.distance += Math.abs(dx) + Math.abs(dy);
    drag.x = e.clientX;
    drag.y = e.clientY;
    turn(dx * 0.009, dy * 0.009);
  });
  listen(canvas, "pointerup", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const tapped = drag.distance < 5;
    drag = null;
    if (tapped) clickPart(e.clientX, e.clientY);
  });
  for (const evt of ["pointercancel", "lostpointercapture"])
    listen(canvas, evt, () => {
      drag = null;
    });
  const keys = {
    ArrowLeft: [-0.22, 0],
    ArrowRight: [0.22, 0],
    ArrowUp: [0, -0.19],
    ArrowDown: [0, 0.19],
  };
  listen(canvas, "keydown", (e) => {
    if (e.altKey || e.metaKey || e.ctrlKey) return;
    if (Object.hasOwn(keys, e.key)) turn(...keys[e.key]);
    else if (e.key === "+" || e.key === "=") changeZoom(0.25);
    else if (e.key === "-") changeZoom(-0.25);
    else if (e.key === "Home") home();
    else return;
    e.preventDefault();
  });
  listen(document, "visibilitychange", () => {
    if (document.hidden) {
      stop();
      requestDraw();
    }
  });
  resize();
  return {
    focusOn,
    action(id) {
      if (id === "reset") home();
      if (id === "spin") {
        spin = !spin;
        last = 0;
        requestDraw();
      }
      if (id === "left" || id === "right")
        turn(id === "left" ? -0.32 : 0.32, 0);
      if (id === "in" || id === "out") changeZoom(id === "in" ? 0.25 : -0.25);
    },
    dispose() {
      disposed = true;
      listeners.abort();
      observer.disconnect();
      cancelAnimationFrame(pending);
      if (fence) context.deleteSync(fence);
      model.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
