// Orbit pan, first-person walk, and stage cameras for reconstructed process scenes.
// Does not change scoring. Animations remain illustrative.

const EYE = 1.65;

function enhanceView(view, stages) {
  if (!view || view._processExplore) return view;
  view._processExplore = true;
  const controls = view.controls;
  if (view.camera) {
    view.camera.far = 420;
    view.camera.updateProjectionMatrix();
  }
  if (controls && controls.limits) {
    controls.limits.rMax = Math.max(controls.limits.rMax || 36, 92);
    controls.limits.rMin = Math.min(controls.limits.rMin || 4, 3.2);
    controls.limits.phiMin = 0.28;
    controls.limits.phiMax = 1.48;
  }

  const canvas = view.canvas;
  let panDrag = false;
  canvas.addEventListener('pointerdown', (e) => {
    panDrag = e.button === 2 || e.shiftKey;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!panDrag || !controls || !controls.enabled || view._walk) return;
    const dx = e.movementX || 0;
    const dy = e.movementY || 0;
    const t = controls.goalTarget || controls.target;
    if (!t) return;
    const theta = (controls.goal && controls.goal.theta) || 0;
    t.x -= Math.cos(theta) * dx * 0.03;
    t.z += Math.sin(theta) * dx * 0.03;
    t.y += dy * 0.02;
    if (controls.target && controls.goalTarget) controls.target.copy(controls.goalTarget);
  });
  canvas.addEventListener('pointerup', () => { panDrag = false; });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  view._walk = false;
  view._walkYaw = 0;
  view._walkPitch = 0;
  view._keys = {};
  const onKey = (e) => { view._keys[e.key.toLowerCase()] = e.type === 'keydown'; };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);

  const origUpdate = controls.update.bind(controls);
  controls.update = (dt) => {
    if (!view._walk) { origUpdate(dt); return; }
    const speed = (view._keys.shift ? 9 : 4.2) * dt;
    const yaw = view._walkYaw;
    if (view._keys.w || view._keys.arrowup) { view.camera.position.x -= Math.sin(yaw) * speed; view.camera.position.z -= Math.cos(yaw) * speed; }
    if (view._keys.s || view._keys.arrowdown) { view.camera.position.x += Math.sin(yaw) * speed; view.camera.position.z += Math.cos(yaw) * speed; }
    if (view._keys.a || view._keys.arrowleft) { view.camera.position.x -= Math.cos(yaw) * speed; view.camera.position.z += Math.sin(yaw) * speed; }
    if (view._keys.d || view._keys.arrowright) { view.camera.position.x += Math.cos(yaw) * speed; view.camera.position.z -= Math.sin(yaw) * speed; }
    view.camera.position.y = EYE;
    const look = view.camera.position.clone();
    look.x -= Math.sin(yaw) * Math.cos(view._walkPitch);
    look.z -= Math.cos(yaw) * Math.cos(view._walkPitch);
    look.y += Math.sin(view._walkPitch);
    view.camera.lookAt(look);
  };

  canvas.addEventListener('pointermove', (e) => {
    if (!view._walk || !e.buttons) return;
    view._walkYaw -= e.movementX * 0.005;
    view._walkPitch = Math.max(-0.8, Math.min(0.6, view._walkPitch - e.movementY * 0.004));
  });

  view.setWalk = (on) => {
    view._walk = !!on;
    if (on) {
      const t = (controls.target || controls.goalTarget);
      view.camera.position.set((t ? t.x : 0) + 2, EYE, (t ? t.z : 0) + 6);
      view._walkYaw = 0.2;
      view._walkPitch = 0;
    } else if (view.setPreset) {
      view.setPreset('inspection');
    }
  };

  view.goStage = (id, ms = 1400) => {
    view._walk = false;
    if (view.preset) return view.preset(id, ms);
    return Promise.resolve();
  };

  view.stageList = stages || [];
  return view;
}

function mountRail(host, view, stages, accent) {
  if (!host || host.querySelector('[data-process-rail]')) return;
  const rail = document.createElement('div');
  rail.setAttribute('data-process-rail', '');
  rail.style.cssText = 'position:absolute;left:12px;right:12px;bottom:12px;z-index:12;display:flex;flex-wrap:wrap;gap:8px;align-items:center;pointer-events:none;max-width:calc(100% - 24px)';
  const mk = (label, fn) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = `pointer-events:auto;flex:0 0 auto;height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(182,196,214,.28);background:rgba(17,28,46,.82);color:#F5F8FC;font:600 13px Manrope,system-ui,sans-serif;cursor:pointer;white-space:nowrap`;
    b.addEventListener('click', fn);
    return b;
  };
  rail.appendChild(mk('Overview', () => view.goStage('establishing', 1200)));
  rail.appendChild(mk('Walk', () => view.setWalk(!view._walk)));
  let i = 0;
  rail.appendChild(mk('Prev stage', () => { i = (i + stages.length - 1) % stages.length; view.goStage(stages[i].id); }));
  rail.appendChild(mk('Next stage', () => { i = (i + 1) % stages.length; view.goStage(stages[i].id); }));
  stages.forEach((s, idx) => {
    const b = mk(s.label, () => { i = idx; view.goStage(s.id); });
    b.style.borderColor = accent || 'rgba(66,221,197,.45)';
    rail.appendChild(b);
  });
  host.appendChild(rail);
}

export function attachProcessExplore({ heroView, simView, stages, accent, simHost }) {
  enhanceView(heroView, stages);
  enhanceView(simView, stages);
  if (window.XRProcessExplore && window.XRProcessExplore._bound) return;
  window.XRProcessExplore = {
    _bound: true,
    go(id) {
      if (simView) simView.goStage(id);
    },
    walk(on) { if (simView) simView.setWalk(on); },
    stages,
  };
  const tryMount = () => {
    const host = typeof simHost === 'function' ? simHost() : simHost;
    if (host && simView) mountRail(host, simView, stages, accent);
    else requestAnimationFrame(tryMount);
  };
  tryMount();
}

export function bindStageButtons(openSim) {
  document.querySelectorAll('[data-process-stage]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-process-stage');
      if (typeof openSim === 'function') openSim();
      const wait = () => {
        if (window.XRProcessExplore) window.XRProcessExplore.go(id);
        else requestAnimationFrame(wait);
      };
      setTimeout(wait, 400);
    });
  });
}
