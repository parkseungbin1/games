// Shared Procedural 3D Dinosaur Character & Animation Engine (Three.js, Zero External Assets)
window.Dino3D = (() => {
  'use strict';

  function makeMat(hex, opts = {}) {
    const col = new THREE.Color(hex);
    if (opts.jelly) col.lerp(new THREE.Color(0xffe0f2), 0.32);
    return new THREE.MeshPhongMaterial({
      color: col,
      shininess: opts.jelly ? 110 : (opts.shininess ?? 38),
      specular: opts.jelly ? 0xffffff : 0x222222,
      flatShading: false
    });
  }

  function addEyes(parent, x, y, z, sep, jelly) {
    [-1, 1].forEach(side => {
      if (jelly) {
        // 젤리마을 WORLD.md 규칙: 큰 까만 눈 + 흰 하이라이트 2개 + 분홍 볼터치
        const eye = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshBasicMaterial({ color: 0x16152c }));
        eye.position.set(side * sep, y, z);
        const h1 = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        h1.position.set(side * (sep + 0.04), y + 0.055, z + 0.12);
        const h2 = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        h2.position.set(side * (sep - 0.02), y - 0.04, z + 0.13);
        const blush = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff8fab, transparent: true, opacity: 0.72 }));
        blush.scale.set(1.2, 0.55, 0.5);
        blush.position.set(side * (sep + 0.09), y - 0.16, z - 0.02);
        parent.add(eye, h1, h2, blush);
      } else {
        const w = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        w.position.set(side * sep, y, z);
        const p = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), new THREE.MeshBasicMaterial({ color: 0x111520 }));
        p.position.set(side * (sep + 0.03), y, z + 0.085);
        const hi = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }));
        hi.position.set(side * (sep + 0.05), y + 0.045, z + 0.14);
        parent.add(w, p, hi);
      }
    });
  }

  function addLeg(parent, mat, clawMat, x, y, z, h, r, isFront) {
    const piv = new THREE.Group();
    piv.position.set(x, y, z);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 0.85, h, 10), mat);
    thigh.position.y = -h * 0.45;
    const foot = new THREE.Mesh(new THREE.SphereGeometry(r * 1.05, 10, 8), mat);
    foot.scale.set(1.0, 0.55, 1.35);
    foot.position.set(0, -h * 0.9, r * 0.35);
    piv.add(thigh, foot);
    if (!isFront) {
      for (let c = -1; c <= 1; c++) {
        const cl = new THREE.Mesh(new THREE.ConeGeometry(r * 0.22, r * 0.65, 5), clawMat);
        cl.rotation.x = Math.PI / 2;
        cl.position.set(c * r * 0.45, -h * 0.92, r * 1.15);
        piv.add(cl);
      }
    }
    parent.add(piv);
    return piv;
  }

  function addTail(parent, mat, accentMat, y, z, segCount, baseR, hasSpikes) {
    const segs = [];
    let cur = parent;
    let curY = y, curZ = z;
    for (let i = 0; i < segCount; i++) {
      const piv = new THREE.Group();
      piv.position.set(0, curY, curZ);
      const r1 = baseR * (1 - i * 0.24);
      const r2 = baseR * (1 - (i + 1) * 0.28);
      const len = 0.62 - i * 0.06;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(Math.max(0.05, r2), Math.max(0.08, r1), len, 10), mat);
      m.rotation.x = -Math.PI / 2;
      m.position.z = -len * 0.5;
      piv.add(m);
      if (hasSpikes && i >= segCount - 2) {
        [-1, 1].forEach(side => {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 5), accentMat);
          sp.rotation.z = side * -1.0;
          sp.position.set(side * 0.16, 0.12, -len * 0.5);
          piv.add(sp);
        });
      }
      cur.add(piv);
      segs.push(piv);
      cur = piv;
      curY = 0;
      curZ = -len * 0.92;
    }
    return segs;
  }

  function create(opts = {}) {
    const species = opts.species || 'trex';
    const jelly = !!opts.jelly;
    const c1 = opts.color || '#52b788';
    const c2 = opts.belly || '#f5f0d8';
    const c3 = opts.accent || '#ffd166';

    const matMain = makeMat(c1, { jelly });
    const matBelly = makeMat(c2, { jelly });
    const matAccent = makeMat(c3, { jelly, shininess: 70 });
    const matIvory = makeMat('#fff8e6', { jelly: false, shininess: 60 });

    const root = new THREE.Group();
    const rig = new THREE.Group();
    root.add(rig);

    // 부드러운 바닥 그림자
    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(1.05, 18),
      new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    root.add(shadow);

    const anim = { species, rig, legs: [], arms: [], tail: [], jaw: null, neck: null, wings: [], baseY: 0 };

    if (species === 'trex' || species === 'raptor') {
      const sleek = species === 'raptor';
      // 둥근 몸통 & 배
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.72, 16, 14), matMain);
      torso.scale.set(sleek ? 0.82 : 0.98, sleek ? 0.85 : 1.05, sleek ? 1.45 : 1.32);
      torso.position.set(0, 1.15, 0);
      rig.add(torso);

      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.58, 14, 12), matBelly);
      belly.scale.set(0.84, 0.85, 1.15);
      belly.position.set(0, 0.95, 0.2);
      rig.add(belly);

      // 목 & 머리 그룹
      const headG = new THREE.Group();
      headG.position.set(0, sleek ? 1.72 : 1.92, sleek ? 0.88 : 0.72);
      rig.add(headG);
      anim.neck = headG;

      const cranium = new THREE.Mesh(new THREE.SphereGeometry(sleek ? 0.42 : 0.56, 14, 12), matMain);
      cranium.scale.set(0.95, 0.88, 1.12);
      headG.add(cranium);

      // 윗 주둥이
      const snout = new THREE.Mesh(new THREE.BoxGeometry(sleek ? 0.52 : 0.72, sleek ? 0.34 : 0.44, sleek ? 0.72 : 0.68), matMain);
      snout.position.set(0, 0.06, sleek ? 0.55 : 0.52);
      headG.add(snout);

      // 귀여운 콧구멍 2개
      [-0.14, 0.14].forEach(nx => {
        const nos = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), new THREE.MeshBasicMaterial({ color: 0x222222 }));
        nos.position.set(nx, 0.18, sleek ? 0.88 : 0.83);
        headG.add(nos);
      });

      // 움직이는 아래턱 + 하얀 이빨
      const jawPiv = new THREE.Group();
      jawPiv.position.set(0, -0.16, 0.12);
      const jaw = new THREE.Mesh(new THREE.BoxGeometry(sleek ? 0.46 : 0.64, 0.18, sleek ? 0.66 : 0.62), matBelly);
      jaw.position.set(0, -0.05, 0.36);
      jawPiv.add(jaw);
      for (let t = -1; t <= 1; t++) {
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 4), matIvory);
        tooth.position.set(t * 0.16, 0.08, 0.58);
        jawPiv.add(tooth);
      }
      headG.add(jawPiv);
      anim.jaw = jawPiv;

      // 랩터 깃털 볏 / 티라노 등돌기
      if (sleek) {
        for (let f = 0; f < 3; f++) {
          const fe = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.38, 5), matAccent);
          fe.rotation.x = -0.9;
          fe.position.set(0, 0.38 - f * 0.06, -0.25 - f * 0.12);
          headG.add(fe);
        }
      } else {
        for (let s = 0; s < 3; s++) {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.28, 5), matAccent);
          sp.position.set(0, 1.72 - s * 0.14, 0.05 - s * 0.38);
          rig.add(sp);
        }
      }

      addEyes(headG, 0, 0.18, sleek ? 0.34 : 0.38, sleek ? 0.34 : 0.44, jelly);

      // 작은 앞발 & 튼튼한 뒷다리
      anim.arms.push(addLeg(rig, matMain, matIvory, -0.5, 1.15, 0.62, 0.42, 0.11, true));
      anim.arms.push(addLeg(rig, matMain, matIvory, 0.5, 1.15, 0.62, 0.42, 0.11, true));
      anim.legs.push(addLeg(rig, matMain, matIvory, -0.46, 0.85, -0.05, 0.85, 0.22, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, 0.46, 0.85, -0.05, 0.85, 0.22, false));
      anim.tail = addTail(rig, matMain, matAccent, 1.05, -0.82, 3, 0.38, false);
    } else if (species === 'triceratops') {
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.78, 16, 14), matMain);
      torso.scale.set(1.05, 0.92, 1.38); torso.position.set(0, 1.05, 0); rig.add(torso);
      const belly = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), matBelly);
      belly.scale.set(0.92, 0.72, 1.18); belly.position.set(0, 0.78, 0.05); rig.add(belly);

      const headG = new THREE.Group(); headG.position.set(0, 1.32, 0.95); rig.add(headG); anim.neck = headG;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), matMain); head.scale.set(1.0, 0.9, 1.15); headG.add(head);
      // 부채꼴 프릴
      const frill = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.72, 0.14, 14), matMain);
      frill.rotation.x = Math.PI / 2 - 0.35; frill.position.set(0, 0.28, -0.18); headG.add(frill);
      for (let k = -3; k <= 3; k++) {
        const a = (k / 3.5) * 1.1;
        const bump = new THREE.Mesh(new THREE.SphereGeometry(0.1, 8, 8), matAccent);
        bump.position.set(Math.sin(a) * 0.78, 0.28 + Math.cos(a) * 0.68, -0.22); headG.add(bump);
      }
      // 세 뿔 (눈 위 2개 + 코 위 1개)
      [-0.28, 0.28].forEach(hx => {
        const h = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.78, 8), matIvory);
        h.rotation.x = 1.25; h.position.set(hx, 0.34, 0.48); headG.add(h);
      });
      const noseH = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 8), matIvory);
      noseH.rotation.x = 0.7; noseH.position.set(0, 0.15, 0.65); headG.add(noseH);

      addEyes(headG, 0, 0.12, 0.35, 0.42, jelly);
      anim.legs.push(addLeg(rig, matMain, matIvory, -0.52, 0.75, 0.55, 0.72, 0.2, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, 0.52, 0.75, 0.55, 0.72, 0.2, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, -0.52, 0.75, -0.55, 0.72, 0.2, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, 0.52, 0.75, -0.55, 0.72, 0.2, false));
      anim.tail = addTail(rig, matMain, matAccent, 0.95, -0.95, 3, 0.34, false);
    } else if (species === 'brachiosaurus') {
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.75, 16, 14), matMain);
      torso.scale.set(0.95, 1.0, 1.35); torso.position.set(0, 1.25, 0); rig.add(torso);
      const neckPiv = new THREE.Group(); neckPiv.position.set(0, 1.65, 0.65); rig.add(neckPiv); anim.neck = neckPiv;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 1.85, 12), matMain);
      neck.rotation.x = 0.28; neck.position.set(0, 0.85, 0.25); neckPiv.add(neck);
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 12), matMain);
      head.scale.set(0.95, 0.9, 1.25); head.position.set(0, 1.82, 0.58); neckPiv.add(head);
      const crest = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), matAccent);
      crest.position.set(0, 2.08, 0.56); neckPiv.add(crest);
      addEyes(neckPiv, 0, 1.88, 0.78, 0.28, jelly);

      anim.legs.push(addLeg(rig, matMain, matIvory, -0.46, 0.95, 0.52, 0.92, 0.19, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, 0.46, 0.95, 0.52, 0.92, 0.19, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, -0.46, 0.85, -0.52, 0.82, 0.19, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, 0.46, 0.85, -0.52, 0.82, 0.19, false));
      anim.tail = addTail(rig, matMain, matAccent, 1.1, -0.9, 3, 0.32, false);
    } else if (species === 'stegosaurus') {
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.76, 16, 14), matMain);
      torso.scale.set(0.95, 1.05, 1.42); torso.position.set(0, 1.05, 0); rig.add(torso);
      // 2열 다이아몬드 등골판
      for (let p = 0; p < 5; p++) {
        [-0.22, 0.22].forEach(px => {
          const pl = new THREE.Mesh(new THREE.OctahedronGeometry(0.24 + (p === 2 ? 0.1 : 0), 0), matAccent);
          pl.scale.set(0.32, 1.35, 0.9);
          pl.position.set(px, 1.72 - Math.abs(p - 2) * 0.14, 0.55 - p * 0.34);
          rig.add(pl);
        });
      }
      const headG = new THREE.Group(); headG.position.set(0, 1.05, 1.12); rig.add(headG); anim.neck = headG;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), matMain); head.scale.set(0.9, 0.85, 1.35); headG.add(head);
      addEyes(headG, 0, 0.08, 0.26, 0.26, jelly);
      anim.legs.push(addLeg(rig, matMain, matIvory, -0.48, 0.72, 0.52, 0.7, 0.19, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, 0.48, 0.72, 0.52, 0.7, 0.19, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, -0.48, 0.78, -0.52, 0.76, 0.21, false));
      anim.legs.push(addLeg(rig, matMain, matIvory, 0.48, 0.78, -0.52, 0.76, 0.21, false));
      anim.tail = addTail(rig, matMain, matIvory, 0.95, -0.95, 3, 0.32, true);
    } else {
      // pteranodon (익룡)
      anim.baseY = 1.4;
      const torso = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 12), matMain);
      torso.scale.set(0.85, 0.8, 1.35); torso.position.set(0, 1.5, 0); rig.add(torso);
      const headG = new THREE.Group(); headG.position.set(0, 1.78, 0.65); rig.add(headG); anim.neck = headG;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), matMain); headG.add(head);
      const beak = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.85, 6), matAccent);
      beak.rotation.x = Math.PI / 2; beak.position.set(0, -0.02, 0.55); headG.add(beak);
      const crest = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.75, 5), matMain);
      crest.rotation.x = -Math.PI / 2 - 0.25; crest.position.set(0, 0.16, -0.42); headG.add(crest);
      addEyes(headG, 0, 0.08, 0.18, 0.25, jelly);
      [-1, 1].forEach(side => {
        const wp = new THREE.Group(); wp.position.set(side * 0.32, 1.58, 0.05);
        const w = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.08, 0.85), matMain);
        w.position.set(side * 0.78, 0, -0.08);
        wp.add(w); rig.add(wp); anim.wings.push({ piv: wp, side });
      });
    }

    // 젤리마을 모드면 머리 위 작은 별 장식
    if (jelly && anim.neck) {
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), new THREE.MeshBasicMaterial({ color: 0xffe47a }));
      star.position.set(0, species === 'brachiosaurus' ? 2.4 : 0.72, 0.1);
      anim.neck.add(star);
    }

    root.traverse(obj => {
      if (obj.isMesh && obj !== shadow) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    root.userData.dinoAnim = anim;
    return root;
  }

  function animate(root, timeSec, st = {}) {
    const a = root && root.userData && root.userData.dinoAnim;
    if (!a) return;
    const moving = !!st.moving;
    const spd = st.dashing ? 16 : (moving ? 10 : 2.8);
    const amp = moving ? 0.65 : 0.06;

    // 다리 걷기 사이클
    a.legs.forEach((leg, i) => {
      const phase = (i % 2 === 0 ? 0 : Math.PI) + (i >= 2 ? Math.PI * 0.5 : 0);
      leg.rotation.x = Math.sin(timeSec * spd + phase) * amp;
    });
    a.arms.forEach((arm, i) => {
      arm.rotation.x = -0.35 + Math.sin(timeSec * spd + i * Math.PI) * (moving ? 0.3 : 0.08);
    });
    // 꼬리 다관절 웨이브
    a.tail.forEach((seg, i) => {
      seg.rotation.y = Math.sin(timeSec * (moving ? 9 : 4) - i * 0.75) * (0.24 + i * 0.08);
    });
    // 익룡 날갯짓
    a.wings.forEach(w => {
      w.piv.rotation.z = w.side * Math.sin(timeSec * (moving ? 11 : 6)) * 0.55;
    });
    // 턱 벌리기 (물기/돌진)
    if (a.jaw) {
      a.jaw.rotation.x = (st.biting || st.dashing) ? 0.48 : Math.max(0, Math.sin(timeSec * 3) * 0.08);
    }
    // 몸통 상하 바운스 & 살짝 좌우 뒤뚱거림
    a.rig.position.y = (moving ? Math.abs(Math.sin(timeSec * spd)) * 0.16 : Math.sin(timeSec * 2.5) * 0.04) + (a.species === 'pteranodon' ? Math.sin(timeSec * 5) * 0.22 : 0);
    a.rig.rotation.z = moving ? Math.sin(timeSec * spd) * 0.05 : 0;
  }

  return { create, animate };
})();
