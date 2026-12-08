import { useEffect, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { runtime } from '../../game/runtime'
import { onEarn, type EarnEvent } from '../../game/progression/earnings'
import type { WashSurface } from '../../game/washSurface'
import { CASH_FEEDBACK, cashScale, cashStyle } from './config'

/*
 * Gold glints that burst off a stain the moment it's cleared and paid. One
 * pooled THREE.Points (one draw call, only while sparkles are alive); spawn
 * positions are sampled from the patch's own texels, so they cover the
 * stain's real shape. State lives in flat typed arrays; the per-frame update
 * allocates nothing and is skipped entirely when idle.
 */

const MAX = 512
const GRAVITY = 1.6
const DRAG = 2.2

const tmp = new THREE.Vector3()
const normal = new THREE.Vector3()

const vertexShader = /* glsl */ `
  attribute float aAlpha;
  attribute float aSize;
  uniform float uScale;
  varying float vAlpha;
  void main() {
    vAlpha = aAlpha;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uScale / max(0.1, -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

// A four-point star glint with a soft core.
const fragmentShader = /* glsl */ `
  uniform vec3 uColor;
  varying float vAlpha;
  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    float core = exp(-r2 * 14.0);
    float rays = max(0.0, 1.0 - abs(p.x) * 7.0) * max(0.0, 1.0 - abs(p.y))
               + max(0.0, 1.0 - abs(p.y) * 7.0) * max(0.0, 1.0 - abs(p.x));
    float a = clamp(core * 1.3 + rays * 0.9, 0.0, 1.0) * vAlpha;
    if (a < 0.01) discard;
    vec3 col = mix(uColor, vec3(1.0), core * 0.7);
    gl_FragColor = vec4(col * a, a);
  }
`

function meshOf(s: WashSurface): THREE.Object3D | null {
  const t = runtime.raycastTargets
  for (let i = 0; i < t.length; i++) if (t[i].userData.surface === s) return t[i]
  return null
}

export function CashSparkles() {
  const cfg = CASH_FEEDBACK.sparkle

  const st = useMemo(() => {
    const geometry = new THREE.BufferGeometry()
    const pos = new Float32Array(MAX * 3)
    const alpha = new Float32Array(MAX)
    const size = new Float32Array(MAX)
    geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage))
    geometry.setAttribute('aAlpha', new THREE.BufferAttribute(alpha, 1).setUsage(THREE.DynamicDrawUsage))
    geometry.setAttribute('aSize', new THREE.BufferAttribute(size, 1).setUsage(THREE.DynamicDrawUsage))
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { uScale: { value: 400 }, uColor: { value: new THREE.Color(cfg.color) } },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    const points = new THREE.Points(geometry, material)
    points.frustumCulled = false
    points.renderOrder = 12
    points.visible = false
    return {
      points,
      pos,
      alpha,
      size,
      vel: new Float32Array(MAX * 3),
      life: new Float32Array(MAX), // 1 -> 0
      rate: new Float32Array(MAX), // life lost per second
      seed: new Float32Array(MAX),
      base: new Float32Array(MAX), // full size
      next: 0,
      alive: 0,
      time: 0,
    }
  }, [cfg.color])

  useEffect(() => () => {
    st.points.geometry.dispose()
    ;(st.points.material as THREE.Material).dispose()
  }, [st])

  useEffect(
    () =>
      onEarn((e: EarnEvent) => {
        if (!cashStyle(e.reason).sparkle || !e.surface || !e.patch) return
        const s = e.surface
        const mesh = meshOf(s)
        if (!mesh) return
        mesh.updateWorldMatrix(true, false)
        const m = mesh.matrixWorld
        normal.set(0, 0, 1).transformDirection(m)

        const o = e.patch * 4
        const x0 = s.patchBox[o]
        const y0 = s.patchBox[o + 1]
        const bw = s.patchBox[o + 2] - x0 + 1
        const bh = s.patchBox[o + 3] - y0 + 1
        if (bw <= 0 || bh <= 0) return
        const { width, height } = s.def
        // Patch area in m², from its bounding box (texels are square).
        const area = ((bw * bh) / (s.w * s.h)) * width * height
        const n = Math.round(Math.min(cfg.max, Math.max(cfg.min, area * cfg.perSquareMeter)) * cashScale(e.amount))

        for (let k = 0; k < n; k++) {
          // Pick a texel of this patch (rejection sampling; the box center if unlucky).
          let tx = x0 + bw / 2
          let ty = y0 + bh / 2
          for (let tries = 0; tries < 8; tries++) {
            const x = x0 + Math.floor(Math.random() * bw)
            const y = y0 + Math.floor(Math.random() * bh)
            if (s.patch[y * s.w + x] === e.patch) {
              tx = x + Math.random()
              ty = y + Math.random()
              break
            }
          }
          tmp.set((tx / s.w - 0.5) * width, (ty / s.h - 0.5) * height, 0.03).applyMatrix4(m)

          const i = st.next
          st.next = (st.next + 1) % MAX
          if (st.life[i] <= 0) st.alive++
          st.pos[i * 3] = tmp.x
          st.pos[i * 3 + 1] = tmp.y
          st.pos[i * 3 + 2] = tmp.z
          const out = 0.4 + Math.random() * 1.1
          st.vel[i * 3] = normal.x * out + (Math.random() - 0.5) * 0.9
          st.vel[i * 3 + 1] = normal.y * out + 0.6 + Math.random() * 1.1
          st.vel[i * 3 + 2] = normal.z * out + (Math.random() - 0.5) * 0.9
          st.life[i] = 1
          st.rate[i] = 1 / (cfg.life * (0.7 + Math.random() * 0.6))
          st.seed[i] = Math.random() * 100
          st.base[i] = cfg.size * (0.6 + Math.random() * 0.8)
        }
        st.points.visible = true
      }),
    [st, cfg],
  )

  useFrame((state, delta) => {
    if (st.alive === 0) return
    const dt = Math.min(delta, 0.05)
    st.time += dt
    ;(st.points.material as THREE.ShaderMaterial).uniforms.uScale.value =
      (state.size.height * state.viewport.dpr) / (2 * Math.tan(((state.camera as THREE.PerspectiveCamera).fov * Math.PI) / 360))
    const drag = Math.exp(-DRAG * dt)
    const { pos, vel, life, rate, alpha, size, seed, base } = st
    let alive = 0
    for (let i = 0; i < MAX; i++) {
      if (life[i] <= 0) continue
      life[i] -= rate[i] * dt
      if (life[i] <= 0) {
        life[i] = 0
        alpha[i] = 0
        size[i] = 0
        continue
      }
      alive++
      const j = i * 3
      vel[j] *= drag
      vel[j + 1] = vel[j + 1] * drag - GRAVITY * dt
      vel[j + 2] *= drag
      pos[j] += vel[j] * dt
      pos[j + 1] += vel[j + 1] * dt
      pos[j + 2] += vel[j + 2] * dt
      const l = life[i]
      // Pop in fast, twinkle, shrink out.
      const twinkle = 0.65 + 0.35 * Math.sin(st.time * 28 + seed[i])
      alpha[i] = Math.min(1, (1 - l) * 12) * Math.min(1, l * 2.5) * twinkle
      size[i] = base[i] * (0.5 + 0.5 * Math.min(1, l * 1.6)) * (0.8 + 0.4 * twinkle)
    }
    st.alive = alive
    const g = st.points.geometry
    g.attributes.position.needsUpdate = true
    g.attributes.aAlpha.needsUpdate = true
    g.attributes.aSize.needsUpdate = true
    if (alive === 0) st.points.visible = false
  })

  return <primitive object={st.points} />
}
