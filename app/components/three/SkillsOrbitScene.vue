<script setup lang="ts">
import { onMounted, onUnmounted, shallowRef, watch } from 'vue';
import * as THREE from 'three';
import { useLoop, useTres } from '@tresjs/core';
import { SKILLS_DATA, type SkillItem } from '~/data/skills';
import { distributeOnSphere } from '~/utils/horizon-math';

const props = defineProps<{
  activeDomain: string;
  reducedMotion?: boolean;
  isPaused?: boolean;
  isVisible: boolean;
}>();

const emit = defineEmits<{
  hoverSkill: [skill: SkillItem | null];
}>();

const { camera, invalidate, renderer } = useTres();
const { onBeforeRender, start, stop } = useLoop();

const sphereGroupRef = shallowRef<THREE.Group | null>(null);
const cameraRef = shallowRef<THREE.PerspectiveCamera | null>(null);

const SPHERE_RADIUS = 158;
const NODE_SIZE = 38;

const nodes: THREE.Sprite[] = [];
const orbitRings: THREE.Mesh[] = [];
let constellationLines: THREE.LineSegments | null = null;
const rootGroup = new THREE.Group();

// Drag & momentum state
let isDragging = false;
let isHoveringNode = false;
let lastX = 0;
let lastY = 0;
let momX = 0;
let momY = 0;
let lastInteraction = 0;
let pointerActive = false;
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2(-99, -99);
let currentHovered: THREE.Sprite | null = null;

// Build nodes on mount using Three TextureLoader
const positions = distributeOnSphere(SKILLS_DATA.length, SPHERE_RADIUS);
const textures: THREE.Texture[] = [];
const spriteMats: THREE.SpriteMaterial[] = [];
let isUnmounted = false;

function buildSceneObjects() {
  SKILLS_DATA.forEach((skill, i) => {
    const mat = new THREE.SpriteMaterial({
      map: null,
      color: 0xffffff,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
    });
    spriteMats.push(mat);

    const sprite = new THREE.Sprite(mat);
    const pt = positions[i];
    if (pt) sprite.position.set(pt.x, pt.y, pt.z);
    sprite.scale.set(NODE_SIZE, NODE_SIZE, 1);
    sprite.userData = { skill, baseScale: NODE_SIZE };
    rootGroup.add(sprite);
    nodes.push(sprite);

    if (typeof window !== 'undefined') {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (isUnmounted) return;
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const nw = img.naturalWidth || size;
        const nh = img.naturalHeight || size;
        const scale = Math.min((size - 16) / nw, (size - 16) / nh);
        const dw = nw * scale;
        const dh = nh * scale;
        ctx.drawImage(img, (size - dw) / 2, (size - dh) / 2, dw, dh);

        const tex = new THREE.CanvasTexture(canvas);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.generateMipmaps = false;
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        textures.push(tex);

        const match = props.activeDomain === 'all' || skill.category === props.activeDomain;
        mat.map = tex;
        mat.opacity = match ? 0.96 : 0.18;
        mat.needsUpdate = true;
        invalidate();
      };
      img.src = skill.icon;
    }
  });

  // Orbital gyroscopic rings
  const ringConfigs = [
    { rx: Math.PI / 2, ry: 0, r: SPHERE_RADIUS * 1.12, color: 0x5ce1ff, op: 0.22 },
    { rx: Math.PI * 0.28, ry: Math.PI * 0.24, r: SPHERE_RADIUS * 1.19, color: 0xf2c98a, op: 0.18 },
    { rx: -Math.PI * 0.34, ry: -Math.PI * 0.16, r: SPHERE_RADIUS * 1.05, color: 0x8ba4ff, op: 0.16 },
  ];

  ringConfigs.forEach((cfg) => {
    const geo = new THREE.RingGeometry(cfg.r - 1.1, cfg.r, 96);
    const mat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.op,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.rotation.set(cfg.rx, cfg.ry, 0);
    rootGroup.add(mesh);
    orbitRings.push(mesh);
  });

  // Same-category constellation connections
  const segPts: THREE.Vector3[] = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (nodes[i].userData.skill.category !== nodes[j].userData.skill.category) continue;
      if (nodes[i].position.distanceTo(nodes[j].position) < SPHERE_RADIUS * 1.24) {
        segPts.push(nodes[i].position.clone(), nodes[j].position.clone());
      }
    }
  }
  if (segPts.length) {
    const lineGeo = new THREE.BufferGeometry().setFromPoints(segPts);
    const lineMat = new THREE.LineBasicMaterial({
      color: 0x5ce1ff,
      transparent: true,
      opacity: 0.16,
    });
    constellationLines = new THREE.LineSegments(lineGeo, lineMat);
    rootGroup.add(constellationLines);
  }
}

buildSceneObjects();
sphereGroupRef.value = rootGroup;

watch(
  () => props.activeDomain,
  (domain) => {
    nodes.forEach((node) => {
      const cat = node.userData.skill.category;
      const match = domain === 'all' || cat === domain;
      node.material.opacity = node.material.map ? (match ? 1 : 0.18) : 0;
      const targetScale = match ? (domain === 'all' ? NODE_SIZE : NODE_SIZE * 1.18) : NODE_SIZE * 0.8;
      node.scale.set(targetScale, targetScale, 1);
    });
    invalidate();
  }
);

function attachCanvasEvents() {
  const dom = (renderer as THREE.WebGLRenderer | undefined)?.domElement;
  if (!dom) return () => {};

  const onDown = (e: PointerEvent) => {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    momX = 0;
    momY = 0;
    lastInteraction = Date.now();
    dom.setPointerCapture?.(e.pointerId);
  };

  const onMove = (e: PointerEvent) => {
    const rect = dom.getBoundingClientRect();
    ndc.x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
    ndc.y = -((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 + 1;
    pointerActive = ndc.x >= -1 && ndc.x <= 1 && ndc.y >= -1 && ndc.y <= 1;

    if (isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      rootGroup.rotation.y += dx * 0.0055;
      rootGroup.rotation.x += dy * 0.0055;
      momX = dy * 0.0055;
      momY = dx * 0.0055;
      lastX = e.clientX;
      lastY = e.clientY;
      lastInteraction = Date.now();
      invalidate();
    }
  };

  const onUp = (e: PointerEvent) => {
    isDragging = false;
    lastInteraction = Date.now();
    try {
      dom.releasePointerCapture?.(e.pointerId);
    } catch {}
  };

  const onLeave = () => {
    pointerActive = false;
    ndc.set(-99, -99);
    isHoveringNode = false;
    currentHovered = null;
    emit('hoverSkill', null);
  };

  dom.addEventListener('pointerdown', onDown);
  dom.addEventListener('pointermove', onMove, { passive: true });
  dom.addEventListener('pointerup', onUp);
  dom.addEventListener('pointerleave', onLeave);

  return () => {
    dom.removeEventListener('pointerdown', onDown);
    dom.removeEventListener('pointermove', onMove);
    dom.removeEventListener('pointerup', onUp);
    dom.removeEventListener('pointerleave', onLeave);
  };
}

let simTime = 0;

watch(
  () => props.isVisible && !props.isPaused,
  (active) => {
    if (active) start();
    else stop();
  }
);

let detachEvents: (() => void) | null = null;
onMounted(() => {
  detachEvents = attachCanvasEvents();
  if (!(props.isVisible && !props.isPaused)) {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (!(props.isVisible && !props.isPaused)) stop();
      });
    });
  }
});

onBeforeRender(({ delta }) => {
  if (!props.isVisible || props.isPaused) return;
  const dt = Math.min(delta, 0.05) * (props.reducedMotion ? 0.72 : 1);
  simTime += dt;

  if (!isDragging) {
    if (Math.abs(momX) > 0.0001 || Math.abs(momY) > 0.0001) {
      rootGroup.rotation.x += momX;
      rootGroup.rotation.y += momY;
      momX *= 0.94;
      momY *= 0.94;
    } else if (!isHoveringNode && Date.now() - lastInteraction > 900) {
      rootGroup.rotation.y += dt * 0.42;
      rootGroup.rotation.x += Math.sin(simTime * 0.55) * 0.002;
    }
  }

  rootGroup.position.y = Math.sin(simTime * 1.1) * 7;

  if (orbitRings[0] && orbitRings[1] && orbitRings[2]) {
    orbitRings[0].rotation.z += dt * 0.45;
    orbitRings[1].rotation.x -= dt * 0.55;
    orbitRings[2].rotation.y += dt * 0.38;
  }

  const cam = camera.value || cameraRef.value;
  if (pointerActive && !isDragging && cam && nodes.length) {
    raycaster.setFromCamera(ndc, cam);
    const hits = raycaster.intersectObjects(nodes);
    const hit = hits.length > 0 ? (hits[0].object as THREE.Sprite) : null;
    if (hit !== currentHovered) {
      if (currentHovered) {
        const s = currentHovered.userData.skill as SkillItem;
        const match = props.activeDomain === 'all' || s.category === props.activeDomain;
        const rest = NODE_SIZE * (match ? (props.activeDomain === 'all' ? 1 : 1.18) : 0.8);
        currentHovered.scale.set(rest, rest, 1);
      }
      currentHovered = hit;
      if (hit) {
        isHoveringNode = true;
        const hs = NODE_SIZE * 1.28;
        hit.scale.set(hs, hs, 1);
        emit('hoverSkill', hit.userData.skill as SkillItem);
      } else {
        isHoveringNode = false;
        emit('hoverSkill', null);
      }
    }
  }
});

onUnmounted(() => {
  isUnmounted = true;
  detachEvents?.();
  textures.forEach((t) => t.dispose());
  spriteMats.forEach((m) => m.dispose());
  orbitRings.forEach((r) => {
    r.geometry.dispose();
    if (Array.isArray(r.material)) r.material.forEach((m) => m.dispose());
    else r.material.dispose();
  });
  if (constellationLines) {
    constellationLines.geometry.dispose();
    if (Array.isArray(constellationLines.material)) constellationLines.material.forEach((m) => m.dispose());
    else constellationLines.material.dispose();
  }
});
</script>

<template>
  <TresPerspectiveCamera ref="cameraRef" :fov="62" :near="1" :far="1400" :position="[0, 0, 465]" />
  <primitive :object="rootGroup" />
</template>
