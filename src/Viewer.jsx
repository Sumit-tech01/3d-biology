import { clipping } from './studio/scene';
import { software } from './software';
import React, { useRef, useEffect, useState } from 'react';
import * as T from 'three';
import { assemble, surface, dataFor } from './models';
import { landmarks } from './labels';
import { LoaderCircle } from 'lucide-react';

function engine(el, props) {
  const canvas = el.querySelector('canvas');
  const attributes = {
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  };
  const context = canvas.getContext('webgl2', attributes);
  const renderer = context
    ? new T.WebGLRenderer({ canvas, context, ...attributes })
    : software(canvas);
  let resolution = 0;
  const middle = new T.Vector3(),
    extent = new T.Vector3(),
    section = new T.Vector4(0, 0, 0, -1);
  function resize() {
    const mode = props.current.display.quality;
    const ratio =
      mode === 'High'
        ? 2
        : mode === 'Economy'
          ? 1
          : Math.min(
              2,
              Math.max(1.5, devicePixelRatio),
              Math.sqrt(3200000 / (w * h)),
            );
    if (ratio !== resolution) renderer.setPixelRatio((resolution = ratio));
    renderer.setSize(w, h, false);
  }
  const world = new T.Scene(),
    model = new T.Group(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 12);
  const perspective = new T.PerspectiveCamera(35, 1, 0.01, 12);
  let camera = ortho;
  camera.position.z = 4;
  world.add(model);
  const picker = new T.Raycaster();
  let w,
    h,
    scale = 1,
    zoom = 1,
    x = 0,
    y = 0,
    frame,
    disposed = false;
  const center = new T.Vector3(),
    size = new T.Vector3();
  const tags = el.querySelector('.annotations'),
    shade = el.querySelector('.shade');
  let anchors = [];
  function project(v) {
    const ndc = v.clone().applyMatrix4(model.matrixWorld).project(camera);
    return [((ndc.x + 1) * w) / 2, ((1 - ndc.y) * h) / 2];
  }
  // Update the draw range and triangle picker from the same visibility mask.
  function filterMesh(mesh, hidden) {
    const info = mesh.userData;
    if (info.hidden === hidden) return;
    info.hidden = hidden;
    if (!hidden.length && !info.original) return;
    const removed = new Set(hidden),
      stream = mesh.geometry.index;
    const src = (info.original ??= stream.array.slice());
    let start = 0,
      length = 0;
    info.ranges = [];
    for (const range of info.all) {
      if (!removed.has(range.item.key)) {
        stream.array.set(src.subarray(start, range.end), length);
        length += range.end - start;
        info.ranges.push({ ...range, end: length });
      }
      start = range.end;
    }
    mesh.geometry.setDrawRange(0, length);
    stream.needsUpdate = true;
  }
  function ignoreRay() {}
  let quality;
  function draw() {
    frame = null;
    if (!w || !h || disposed) return;
    const { current: p } = props;
    scale =
      Math.min((h * 0.965) / size.y, (w * (w < 530 ? 0.76 : 0.58)) / size.x) ||
      1;
    if (!Number.isFinite(scale)) return;
    const span = scale * zoom;
    camera = context && p.display.perspective ? perspective : ortho;
    if (camera === perspective) {
      perspective.aspect = w / h;
      perspective.fov = (2 * Math.atan(h / 8 / span) * 180) / Math.PI;
    }
    camera.left = -w / 2 / span;
    camera.right = -camera.left;
    camera.top = h / 2 / span;
    camera.bottom = -camera.top;
    camera.position.set(-x / span, y / span, 4);
    camera.updateProjectionMatrix();
    model.position.copy(center).negate().applyQuaternion(model.quaternion);
    const { display } = p;
    if (quality !== display.quality) {
      quality = display.quality;
      resize();
    }
    section.set(...clipping(display, middle, extent));
    for (const mesh of model.children) {
      const { material } = mesh,
        u = material.uniforms;
      if (!u) {
        mesh.visible = display.plane === 'Off' && display.opacity === 100;
        continue;
      }
      filterMesh(mesh, display.hidden);
      const info = mesh.userData;
      if (info.marks !== display.marks) {
        info.marks = display.marks;
        const ids = new Set(
          info.all
            .filter((r) => display.marks?.includes(r.item.key))
            .map((r) => r.item.s * 1000 + r.item.i + 1),
        );
        const { part, marked } = mesh.geometry.attributes;
        if (ids.size) {
          for (let i = 0; i < part.count; i++)
            marked.array[i] = +ids.has(part.array[i]);
        } else marked.array.fill(0);
        marked.needsUpdate = true;
      }
      u.selected.value =
        p.part && !p.only ? p.part.s * 1000 + p.part.i + 1 : -1;
      u.section.value.copy(section);
      u.strength.value = display.brightness / 100;
      const opacity = display.alphas?.[info.system];
      u.context.value = info.guide || (info.auto && opacity === undefined);
      u.fade.value =
        !!display.ghost && !p.only && (!!p.part || display.marks.length > 0);
      u.alpha.value = ((opacity ?? 100) * display.opacity) / 10000;
      material.transparent =
        u.context.value || u.fade.value || u.alpha.value < 1;
      material.depthWrite = !material.transparent;
      mesh.raycast = u.context.value ? ignoreRay : T.Mesh.prototype.raycast;
      mesh.renderOrder =
        info.system === 13
          ? 4
          : info.system === 0
            ? 3
            : info.system === 1
              ? 2
              : 0;
      material.forceSinglePass = true;
    }
    renderer.render(world, camera);
    if (p.onCamera && ready && !silent) p.onCamera(snapshot());
    silent = false;
    const front =
      Math.cos(model.rotation.y) > 0.52 && Math.abs(model.rotation.x) < 0.64;
    shade.style.opacity =
      front &&
      [0, 1, 2, 3, 10, 13].includes(p.system) &&
      size.y > 1.5 &&
      zoom <= 1.03 &&
      !p.only
        ? 1
        : 0;
    shade.style.top = (h + size.y * span) / 2 + y + 'px';
    shade.style.left = w / 2 + x + 'px';
    tags.replaceChildren();
    if (
      !front ||
      !p.labels ||
      p.only ||
      p.layers.length ||
      display.plane !== 'Off'
    )
      return;
    const used = [];
    for (let [item, name, side, offset, point] of anchors) {
      if (display.hidden.includes(item.key)) continue;
      const [ax, ay] = project(point);
      if (ax < 3 || ax > w - 3 || ay < 4 || ay > h - 6) continue;
      const label = document.createElement('button');
      label.className = 'tag' + (p.part?.key === item.key ? ' chosen' : '');
      label.textContent = name;
      label.onclick = () => props.current.choose(item);
      tags.append(label);
      const width = label.offsetWidth,
        small = w < 560;
      const inset = small ? 4 : 14;
      let bx =
        w / 2 +
        side *
          Math.max(
            p.portrait ? w * 0.29 : Math.min(w * 0.251, h * 0.32),
            Math.abs(ax - w / 2) + 25,
          );
      bx =
        side < 0
          ? Math.max(width + inset, bx)
          : Math.min(w - width - inset, bx);
      let by = Math.max(
        19,
        Math.min(h - 19, ay + offset * Math.min(1, h / 640)),
      );
      if (
        (bx - ax) * side < 12 ||
        used.some(
          ([s, u]) => s === side && Math.abs(u - by) < (small ? 32 : 42),
        )
      ) {
        label.remove();
        continue;
      }
      used.push([side, by]);
      label.style.left = bx - (side < 0 ? width : 0) + 'px';
      label.style.top = by + 'px';
      const elbow =
        ax + side * Math.min(Math.abs(by - ay), Math.abs(bx - ax) * 0.56);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', w);
      svg.setAttribute('height', h);
      svg.innerHTML =
        '<path d="M' +
        ax +
        ' ' +
        ay +
        ' L' +
        elbow +
        ' ' +
        by +
        ' H' +
        bx +
        '" stroke="#7996b7" fill="none"/><circle cx="' +
        ax +
        '" cy="' +
        ay +
        '" r="4.5" fill="#2669fa" stroke="white" stroke-width="1.8"/>';
      tags.prepend(svg);
    }
  }
  function invalidate() {
    if (!frame && !disposed) frame = requestAnimationFrame(draw);
  }
  function clear() {
    for (const m of model.children) {
      m.geometry.dispose();
      m.material.dispose();
    }
    model.clear();
  }
  function reset() {
    zoom = 1;
    x = y = 0;
    model.rotation.set(0, 0, 0);
    invalidate();
  }
  function preset(view) {
    reset();
    const half = Math.PI / 2;
    const [rx, ry] = {
      Front: [0, 0],
      Back: [0, Math.PI],
      Left: [0, -half],
      Right: [0, half],
      Top: [half, 0],
      Bottom: [-half, 0],
    }[view];
    model.rotation.set(rx, ry, 0);
    if (Math.abs(rx) > 1)
      zoom = Math.min(
        35,
        Math.max(0.45, (Math.min(w / extent.x, h / extent.z) * 0.85) / scale),
      );
  }
  let request = 0,
    appliedCamera,
    ready = false;
  function snapshot() {
    if (!ready || !w || !h) return null;
    return [zoom, x / w, y / h, model.rotation.x, model.rotation.y];
  }
  let silent = false;
  function sync(v) {
    if (!ready || !v) return;
    zoom = v[0];
    x = w * v[1];
    y = h * v[2];
    model.rotation.set(v[3], v[4], 0);
    silent = true;
    invalidate();
  }
  function focus(item) {
    if (!ready || !item) return;
    const box = new T.Box3(),
      point = new T.Vector3();
    for (const mesh of model.children) {
      if (mesh.userData.system !== item.s) continue;
      let start = 0;
      for (const { end, item: r } of mesh.userData.ranges) {
        if (r.key === item.key || item.members?.includes(r.i)) {
          for (let i = start; i < end; i++)
            box.expandByPoint(
              point.fromBufferAttribute(
                mesh.geometry.attributes.position,
                mesh.geometry.index.array[i],
              ),
            );
        }
        start = end;
      }
    }
    if (box.isEmpty()) return;
    const delta = box
      .getCenter(point)
      .sub(center)
      .applyQuaternion(model.quaternion);
    zoom = Math.max(
      0.45,
      Math.min(
        35,
        (Math.min(w, h) * 0.7) /
          (scale * box.getSize(new T.Vector3()).length()),
      ),
    );
    x = -delta.x * scale * zoom;
    y = delta.y * scale * zoom;
    invalidate();
  }
  async function update() {
    const token = ++request;
    const { current: p } = props;
    const s = p.system;
    const layers = p.only ? [s] : [...new Set([s, ...p.layers])];
    if (
      !p.only &&
      (layers.includes(0) || layers.includes(10)) &&
      !layers.includes(1)
    )
      layers.push(1);
    ready = false;
    p.status('Loading 3D model');
    el.dataset.renderer = context ? 'webgl' : 'software';
    const guideBones = !p.only && layers.length === 1 && [7, 8].includes(s);
    if (guideBones) layers.push(1);
    const anchorMap = landmarks[s] ?? [];
    const low = !p.only;
    try {
      const data = await Promise.all(
        layers.map((i) => dataFor(i, low && i <= 3)),
      );
      if (token !== request || disposed) return;
      clear();
      anchors = [];
      const box = new T.Box3();
      data.forEach((parts, idx) => {
        const { geo, ranges } = assemble(parts, p.sex === 'Female', p.only);
        const context = layers[idx];
        const ghost =
          (guideBones && idx === 1) ||
          (p.layers.length > 0 &&
            ((context === 13 && layers.length > 1) ||
              (context === 0 && layers.some((v) => v !== 0 && v !== 13)) ||
              (context === 1 &&
                layers.some((v) => ![0, 1, 10, 13].includes(v)))));
        const mesh = new T.Mesh(geo, surface(p.only, ghost));
        if (ghost) mesh.raycast = () => {};
        mesh.userData = {
          ranges,
          all: ranges,
          system: context,
          auto: ghost,
          guide: guideBones && idx === 1,
        };
        model.add(mesh);
        if (!(guideBones && idx === 1)) box.union(geo.boundingBox);
        if (!idx && !p.only) {
          for (const [id, label, side, dy] of anchorMap) {
            const range = ranges.find((a) => a.item.id === id);
            if (!range) continue;
            const begin = ranges[ranges.indexOf(range) - 1]?.end || 0;
            const bounds = new T.Box3(),
              v = new T.Vector3(),
              anchor = new T.Vector3();
            for (let j = begin; j < range.end; j++)
              bounds.expandByPoint(
                v.fromBufferAttribute(
                  geo.attributes.position,
                  geo.index.array[j],
                ),
              );
            bounds.getCenter(anchor);
            if (s === 0) {
              const a = {
                Deltoid: [-0.184, 1.353],
                'Pectoralis major': [0.084, 1.303],
                'Biceps brachii': [0.209, 1.195],
                'Rectus abdominis': [-0.04, 1.072],
                'Rectus femoris': [0.101, 0.671],
                'Tibialis anterior': [-0.099, 0.292],
              }[label];
              if (a) {
                anchor.x = a[0];
                anchor.y = a[1];
              }
            }
            if (s !== 0) {
              let nearest = Infinity;
              const target = anchor.clone();
              for (let j = begin; j < range.end; j++) {
                v.fromBufferAttribute(
                  geo.attributes.position,
                  geo.index.array[j],
                );
                const distance = v.distanceToSquared(target);
                if (distance < nearest) {
                  nearest = distance;
                  anchor.copy(v);
                }
              }
            }
            anchors.push([range.item, label, side, dy, anchor]);
          }
        }
      });
      box.getCenter(middle);
      box.getSize(extent);
      box.getCenter(center);
      box.getSize(size);
      if (layers.includes(0) && !p.only && !layers.includes(3)) {
        for (const side of [-1, 1]) {
          for (const [radius, color, z] of [
            [0.0124, 0xf0e4de, 0.063],
            [0.0057, 0x526780, 0.071],
            [0.0035, 0x152036, 0.074],
          ]) {
            const eye = new T.Mesh(
              new T.SphereGeometry(radius, 24, 16),
              new T.MeshBasicMaterial({ color }),
            );
            eye.position.set(side * 0.0305, 1.591, z);
            eye.raycast = () => {};
            model.add(eye);
          }
        }
      }
      if (!p.only && size.y > 1.45) center.x = 0;
      if (p.only || size.y < 1.32) {
        const diameter = Math.max(...size.toArray());
        size.x = Math.max(size.x, size.z, diameter * 0.52) * 1.14;
        size.y = diameter * 1.14;
      }
      reset();
      if (p.portrait) {
        center.y = 1.315;
        size.y = 0.79;
        size.x = 0.42;
        model.rotation.y = -0.25;
      }
      if (p.restoreCamera && p.restoreCamera !== appliedCamera) {
        appliedCamera = p.restoreCamera;
        const [mag, dx, dy, rx, ry] = appliedCamera;
        zoom = mag;
        x = dx * (w || el.clientWidth);
        y = dy * (h || el.clientHeight);
        model.rotation.set(rx, ry, 0);
      }
      ready = true;
      p.status('');
      p.onReady?.();
    } catch (e) {
      console.error(e);
      if (token === request && !disposed) p.status('Unable to load model');
    }
  }
  function magnify(factor, px = 0, py = 0) {
    const next = Math.min(35, Math.max(0.45, zoom * factor));
    x = px + ((x - px) * next) / zoom;
    y = py + ((y - py) * next) / zoom;
    zoom = next;
    invalidate();
  }
  function rotate(dx, dy) {
    model.rotation.y += dx;
    model.rotation.x = Math.max(
      -Math.PI / 2,
      Math.min(Math.PI / 2, model.rotation.x + dy),
    );
    invalidate();
  }
  const bounds = new ResizeObserver(() => {
    w = el.clientWidth;
    h = el.clientHeight;
    if (w && h) resize();
    invalidate();
  });
  bounds.observe(el);
  const touches = new Map();
  let moved = false,
    start,
    dist;
  function gap() {
    const [a, b] = Array.from(touches.values());
    return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
  }
  canvas.onpointerdown = (e) => {
    touches.set(e.pointerId, e);
    canvas.setPointerCapture(e.pointerId);
    start = e;
    moved = touches.size > 1;
    if (moved) dist = gap();
  };
  canvas.onpointermove = (e) => {
    const prev = touches.get(e.pointerId);
    if (!prev) return;
    if (
      !moved &&
      Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 4
    )
      return;
    moved = true;
    touches.set(e.pointerId, e);
    if (touches.size > 1) {
      magnify(gap() / Math.max(1, dist));
      dist = gap();
      return;
    }
    const dx = e.clientX - prev.clientX,
      dy = e.clientY - prev.clientY;
    if (props.current.mode === 'pan' || e.shiftKey || e.buttons === 2) {
      x += dx;
      y += dy;
      invalidate();
    } else rotate(dx * 0.009, dy * 0.009);
  };
  canvas.onpointerup = (e) => {
    touches.delete(e.pointerId);
    if (
      !ready ||
      moved ||
      e.button !== 0 ||
      (props.current.only && !props.current.only.members)
    )
      return;
    const rect = canvas.getBoundingClientRect();
    picker.setFromCamera(
      {
        x: ((e.clientX - rect.left) / w) * 2 - 1,
        y: 1 - ((e.clientY - rect.top) / h) * 2,
      },
      camera,
    );
    const first = picker.intersectObjects(model.children).find((hit) => {
      const pos = model.worldToLocal(hit.point.clone());
      if (
        section.x * pos.x + section.y * pos.y + section.z * pos.z + section.w >
        0
      )
        return false;
      const range = hit.object.userData.ranges.find(
        (range) => hit.faceIndex * 3 < range.end,
      );
      if (
        !props.current.only &&
        range.item.s === 0 &&
        /abdominal oblique/.test(range.item.id)
      ) {
        const v = model.worldToLocal(hit.point.clone());
        if (
          Math.abs(v.x) < 0.064 + Math.min(0, v.y - 1.07) * 0.15 &&
          v.z > 0.032
        )
          return false;
      }
      return true;
    });
    if (!first) {
      if (!props.current.only) props.current.choose(null);
      return;
    }
    let item = first.object.userData.ranges.find(
      (range) => first.faceIndex * 3 < range.end,
    ).item;
    if (
      item.s === 1 &&
      !props.current.layers.includes(1) &&
      [0, 10].includes(props.current.system)
    )
      return;
    props.current.choose(item, !!props.current.only);
  };
  canvas.onpointercancel = (e) => touches.delete(e.pointerId);
  canvas.oncontextmenu = (e) => e.preventDefault();
  canvas.onwheel = (e) => {
    e.preventDefault();
    magnify(
      Math.exp(-Math.sign(e.deltaY) * 0.12),
      e.offsetX - w / 2,
      e.offsetY - h / 2,
    );
  };
  canvas.onkeydown = (e) => {
    const action = {
      ArrowRight: [0.2, 0],
      ArrowLeft: [-0.2, 0],
      ArrowUp: [0, -0.2],
      ArrowDown: [0, 0.2],
    }[e.key];
    if (action) {
      e.preventDefault();
      rotate(...action);
    }
    if (e.key === '+') magnify(1.25);
    if (e.key === '-') magnify(0.8);
    if (e.key === 'Home') {
      e.preventDefault();
      reset();
    }
  };
  return {
    update,
    invalidate,
    reset,
    magnify,
    preset,
    snapshot,
    focus,
    sync,
    dispose() {
      disposed = true;
      bounds.disconnect();
      cancelAnimationFrame(frame);
      clear();
      renderer.dispose();
    },
  };
}
export default function Viewer({ controls, ...props }) {
  const ref = useRef(),
    state = useRef(),
    [message, status] = useState('Loading 3D model');
  state.current = { ...props, status };
  useEffect(() => {
    try {
      controls.current = engine(ref.current, state);
    } catch (e) {
      console.error(e);
      status('3D needs WebGL 2. Enable graphics acceleration to explore.');
    }
    return () => controls.current?.dispose();
  }, []);
  useEffect(() => {
    controls.current?.update();
  }, [
    props.system,
    props.sex,
    props.only,
    props.layers,
    props.restoreCamera,
    props.portrait,
  ]);
  useEffect(
    () => controls.current?.invalidate(),
    [props.part, props.labels, props.display],
  );
  return (
    <div className="viewer" ref={ref}>
      {props.display.perspective &&
        ref.current?.dataset.renderer === 'software' && (
          <small role="status">Software view · Orthographic</small>
        )}
      <div className="shade" />
      <canvas
        aria-label="3D anatomy. Drag or use arrow keys to rotate. Use plus and minus to zoom."
        tabIndex="0"
        className={props.mode}
      />
      <div className="annotations" />
      {message && (
        <div role="status" className="loading">
          {message.startsWith('Loading') ? (
            <LoaderCircle className="spin" />
          ) : (
            message
          )}
          {message.startsWith('Unable') && (
            <button onClick={() => controls.current.update()}>Retry</button>
          )}
        </div>
      )}
    </div>
  );
}
