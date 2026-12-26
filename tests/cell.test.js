import test from "node:test";
import assert from "node:assert/strict";
import { Box3, Vector3, Raycaster } from "three";
import { cellGeometry } from "../src/cell-geometry.js";
import {
  parts,
  routeSteps,
  platePins,
  cargoPin,
} from "../src/cell-syllabus.js";
import { findLesson } from "../src/study.js";
import { searchCourse } from "../src/search.js";

test("Illustrated tour pairs all six structures with distinct reachable spots at 320 pixels", () => {
  assert.deepEqual(Object.keys(platePins).sort(), Object.keys(parts).sort());
  const points = Object.values(platePins);
  for (const [i, [x, y]] of points.entries()) {
    for (const [a, b] of points.slice(i + 1))
      assert.ok(Math.hypot(2.86 * (x - a), (2.86 * (y - b)) / 1.5) >= 26);
  }
  const pins = routeSteps.map((_, i) => cargoPin(i));
  assert.notDeepEqual(pins[1], pins[3]);
  for (const [x, y] of [...points, ...pins])
    assert.ok(x > 5 && x < 95 && y > 7 && y < 93);
  assert.ok(searchCourse("illustration").some((r) => r.url === "cell?view=2d"));
});
test("Cell cutaway contains finite, selectable surfaces for every named structure", () => {
  const cell = cellGeometry();
  try {
    cell.root.updateMatrixWorld();
    const keys = Object.keys(parts);
    assert.deepEqual(new Set(cell.parts.keys()), new Set(keys));
    for (const mesh of cell.targets) {
      for (const a of Object.values(mesh.geometry.attributes))
        assert.ok(a.array.every(Number.isFinite), mesh.userData.part);
      const bounds = new Box3().setFromObject(mesh, true);
      assert.ok(!bounds.isEmpty());
      assert.ok(bounds.min.length() < 5 && bounds.max.length() < 5);
    }
    const routes = new Set(searchCourse("").map((e) => e.url));
    for (const id of keys) {
      const p = parts[id];
      assert.ok(findLesson(p.lesson));
      assert.ok(routes.has("cell/" + id));
      const picked = cell.targets.filter((mesh) => mesh.userData.part === id);
      assert.ok(picked.length > 0);
      const parent = cell.parts.get(id)[0];
      const bounds = new Box3().setFromObject(parent, true);
      assert.ok(bounds.distanceToPoint(new Vector3(...p.pin)) < 0.1, id);
      cell.highlight(id);
      assert.ok(picked.every((m) => m.material.emissive.getHex() > 0));
    }
    // Pins must land on a visible example of the intended part in the open view.
    for (const [id, , , point] of [...keys.map((k) => [k]), ...routeSteps]) {
      const [x, y] = point || parts[id].pin;
      const ray = new Raycaster(new Vector3(x, y, 12), new Vector3(0, 0, -1));
      const hit = ray.intersectObjects(cell.targets, false)[0];
      assert.equal(hit?.object.userData.part, id, id + " pin");
    }
    cell.highlight();
    assert.ok(cell.targets.every((m) => m.material.emissive.getHex() === 0));
    assert.deepEqual(
      routeSteps.map((s) => s[0]),
      ["er", "vesicle", "golgi", "vesicle", "membrane"],
    );
  } finally {
    cell.dispose();
  }
});
