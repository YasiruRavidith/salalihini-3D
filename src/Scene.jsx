import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { BUILDINGS, UNLOCK_AT } from './data'
import { T, shadowTex } from './textures'

const R = 9
const ring = BUILDINGS.length - 1
// Seven halls in a horseshoe facing the courtyard; the Secret Chamber stands on a terrace behind them.
export const layout = BUILDINGS.map((b, i) => {
  if (b.id === 'secret') return { ...b, p: [0, 0.6, -18], rot: 0, s: 1.6 }
  const th = THREE.MathUtils.degToRad(-120 + i * (240 / (ring - 1)))
  return { ...b, p: [Math.sin(th) * R, 0, -Math.cos(th) * R], rot: -th, s: 1 }
})

const lerp = THREE.MathUtils.lerp
const tmpPos = new THREE.Vector3()
const tmpLook = new THREE.Vector3()

function camFor(b, far) {
  if (far) return { pos: [0, 22, 40], look: [0, 0, -6] }
  if (!b) return { pos: [0, 11, 20], look: [0, 1.5, -8] }
  if (b.id === 'secret') return { pos: [0, 8.5, -4], look: [0, 3, -18] }
  const [x, , z] = b.p
  const d = new THREE.Vector3(-x, 0, -z).normalize()
  const sh = window.innerWidth > 700 ? 2.4 : 0 // shift so the building sits left of the text panel
  return { pos: [x + d.x * 8.5 + d.z * sh, 4.4, z + d.z * 8.5 - d.x * sh], look: [x + d.z * sh, 3, z - d.x * sh] }
}

function Rig({ active, far }) {
  const look = useRef(new THREE.Vector3(0, 0, -6))
  useFrame((s, dt) => {
    const c = camFor(active, far)
    const k = 1 - Math.exp(-dt * 2)
    tmpPos.set(c.pos[0] + s.pointer.x * 0.6, c.pos[1] + s.pointer.y * 0.3, c.pos[2])
    s.camera.position.lerp(tmpPos, k)
    look.current.lerp(tmpLook.set(...c.look), k)
    s.camera.lookAt(look.current)
  })
  return null
}

function Sky() {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(120, 24, 16)
    const pos = g.attributes.position, col = []
    const top = new THREE.Color('#0c0818'), mid = new THREE.Color('#3b2147'), hor = new THREE.Color('#a4543a')
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, pos.getY(i) / 120)
      const c = hor.clone().lerp(mid, Math.min(1, t * 3)).lerp(top, Math.max(0, Math.min(1, (t - 0.2) / 0.6)))
      col.push(c.r, c.g, c.b)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return g
  }, [])
  return (
    <>
      <mesh geometry={geo}><meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} /></mesh>
      <mesh position={[-35, 45, -75]}><sphereGeometry args={[4, 24, 16]} /><meshBasicMaterial color="#f3ecd0" fog={false} /></mesh>
    </>
  )
}

function Building({ b, lit, unlocked, onPick }) {
  const lamp = useRef(), door = useRef(), glow = useRef(), flame = useRef(), win = useRef()
  const [hover, setHover] = useState(false)
  const secret = b.id === 'secret'
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const on = lit || (secret && unlocked)
    lamp.current.intensity = lerp(lamp.current.intensity, on ? 0.8 + Math.sin(t * 9 + b.p[0]) * 0.12 : 0, dt * 4)
    flame.current.emissiveIntensity = lerp(flame.current.emissiveIntensity, on ? 2 : 0, dt * 4)
    glow.current.emissiveIntensity = lerp(glow.current.emissiveIntensity, lit ? 0.45 : 0, dt * 4)
    win.current.emissiveIntensity = lerp(win.current.emissiveIntensity, on ? 0.6 : 0, dt * 4)
    door.current.rotation.y = lerp(door.current.rotation.y, lit ? -1.3 : 0, dt * 3)
  })
  const roofColor = secret ? '#ffd98a' : '#ffffff'
  const wallColor = hover ? '#ffe2b0' : '#ffffff'
  const pillars = [-1.5, -0.5, 0.5, 1.5]
  return (
    <group
      position={b.p} rotation={[0, b.rot, 0]} scale={b.s}
      onClick={(e) => { e.stopPropagation(); onPick(b.id) }}
      onPointerOver={(e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHover(false); document.body.style.cursor = 'auto' }}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0.2]}>
        <planeGeometry args={[7, 6]} /><meshBasicMaterial map={shadowTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <mesh position={[0, 0.175, 0]}><boxGeometry args={[4.4, 0.35, 3.6]} /><meshStandardMaterial map={T.plinth} roughness={1} /></mesh>
      <mesh position={[0, 0.09, 2.05]}><boxGeometry args={[1.8, 0.18, 0.5]} /><meshStandardMaterial map={T.plinth} roughness={1} /></mesh>
      <mesh position={[0, 1.2, 0]}><boxGeometry args={[3.2, 1.7, 2.4]} /><meshStandardMaterial map={T.plaster} color={wallColor} roughness={0.95} /></mesh>
      <mesh position={[0, 0.45, 0]}><boxGeometry args={[3.26, 0.2, 2.46]} /><meshStandardMaterial map={T.wood} /></mesh>
      <mesh position={[0, 2.05, 0]}><boxGeometry args={[3.3, 0.14, 2.5]} /><meshStandardMaterial map={T.wood} /></mesh>
      {pillars.map((x) => (
        <group key={x} position={[x, 0, 1.7]}>
          <mesh position={[0, 1.2, 0]}><cylinderGeometry args={[0.09, 0.11, 1.7, 10]} /><meshStandardMaterial map={T.wood} /></mesh>
          <mesh position={[0, 0.42, 0]}><boxGeometry args={[0.26, 0.12, 0.26]} /><meshStandardMaterial map={T.wood} /></mesh>
          <mesh position={[0, 2.0, 0]}><boxGeometry args={[0.28, 0.12, 0.28]} /><meshStandardMaterial map={T.wood} /></mesh>
        </group>
      ))}
      <mesh position={[0, 2.16, 0]}><boxGeometry args={[4.6, 0.12, 3.9]} /><meshStandardMaterial map={T.wood} /></mesh>
      <mesh position={[0, 2.69, 0]} scale={[1, 1, 0.86]}><cylinderGeometry args={[1.3, 3.25, 0.95, 4, 1, false, Math.PI / 4]} /><meshStandardMaterial map={T.roof} color={roofColor} roughness={0.8} /></mesh>
      <mesh position={[0, 3.46, 0]}><boxGeometry args={[1.7, 0.6, 1.4]} /><meshStandardMaterial map={T.plaster} /></mesh>
      <mesh position={[0, 3.8, 0]}><boxGeometry args={[3.0, 0.1, 2.5]} /><meshStandardMaterial map={T.wood} /></mesh>
      <mesh position={[0, 4.3, 0]} scale={[1, 1, 0.83]}><cylinderGeometry args={[0.2, 2.1, 0.9, 4, 1, false, Math.PI / 4]} /><meshStandardMaterial map={T.roofUp} color={roofColor} roughness={0.8} emissive={secret && unlocked ? '#c9972b' : '#000000'} emissiveIntensity={0.35} /></mesh>
      <mesh position={[0, 4.95, 0]}><coneGeometry args={[0.1, 0.4, 8]} /><meshStandardMaterial color="#d9a93a" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 5.2, 0]}><sphereGeometry args={[0.09, 12, 12]} /><meshStandardMaterial color="#e8c36a" metalness={0.7} roughness={0.3} /></mesh>
      <mesh position={[0, 1.04, 1.2]}><boxGeometry args={[1.18, 1.38, 0.06]} /><meshStandardMaterial map={T.wood} /></mesh>
      <mesh position={[0, 1.0, 1.236]}><planeGeometry args={[0.96, 1.3]} /><meshStandardMaterial ref={glow} color="#2a1a0e" emissive="#ffa63a" emissiveIntensity={0} /></mesh>
      <group ref={door} position={[-0.48, 1.0, 1.26]}>
        <mesh position={[0.48, 0, 0]}><boxGeometry args={[0.96, 1.3, 0.06]} /><meshStandardMaterial map={T.wood} color="#c9a37a" /></mesh>
      </group>
      {[-1.1, 1.1].map((x) => (
        <mesh key={x} position={[x, 1.45, 1.205]}><boxGeometry args={[0.5, 0.6, 0.05]} /><meshStandardMaterial ref={x < 0 ? win : undefined} color="#2a1a10" emissive="#ffa63a" emissiveIntensity={0} /></mesh>
      ))}
      <group position={[1.15, 0.35, 2.1]}>
        <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.05, 0.09, 0.6, 8]} /><meshStandardMaterial map={T.wood} /></mesh>
        <mesh position={[0, 0.65, 0]}><sphereGeometry args={[0.12, 12, 12]} /><meshStandardMaterial ref={flame} color="#4a3320" emissive="#ffb347" emissiveIntensity={0} /></mesh>
        <pointLight ref={lamp} position={[0, 0.9, 0.3]} color="#ffb860" intensity={0} distance={7} decay={2} />
      </group>
      {hover && (
        <Html position={[0, 6.2, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="label">{b.si}<small>{b.en}</small></div>
        </Html>
      )}
    </group>
  )
}

function Mynah({ target }) {
  const g = useRef(), wl = useRef(), wr = useRef(), legs = useRef(), tail = useRef(), yaw = useRef(0)
  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const tx = target ? target.p[0] : Math.sin(t * 0.5) * 5
    const tz = target ? target.p[2] : -3 + Math.cos(t * 0.5) * 3
    const ty = target ? target.p[1] + 6.3 * target.s : 7 + Math.sin(t * 2) * 0.25
    const p = g.current.position
    const dx = tx - p.x, dz = tz - p.z
    const dist = Math.hypot(dx, dz)
    const k = 1 - Math.exp(-dt * 2)
    p.x += dx * k; p.z += dz * k
    p.y = lerp(p.y, ty + Math.min(dist, 6) * 0.3, k)
    if (dist > 0.4) yaw.current = lerp(yaw.current, Math.atan2(dx, dz), 1 - Math.exp(-dt * 6))
    g.current.rotation.y = yaw.current
    const fly = dist > 0.5 || !target
    const flap = Math.sin(t * (fly ? 20 : 3))
    const wa = fly ? 0.15 + flap * 0.85 : -1.15 + flap * 0.03
    wl.current.rotation.z = lerp(wl.current.rotation.z, wa, 0.4)
    wr.current.rotation.z = lerp(wr.current.rotation.z, -wa, 0.4)
    legs.current.visible = !fly
    tail.current.rotation.x = fly ? 0.15 + flap * 0.1 : -0.2
    g.current.rotation.x = fly ? 0.12 : 0
  })
  const feather = '#5a3a1f', dark = '#17110d', yellow = '#f0b400'
  const Wing = ({ side }) => (
    <group position={[0.2 * side, 0.08, 0.05]} ref={side > 0 ? wl : wr}>
      <mesh position={[0.45 * side, 0, 0]} scale={[0.55, 0.035, 0.24]}><sphereGeometry args={[1, 14, 8]} /><meshStandardMaterial color={feather} roughness={0.9} side={THREE.DoubleSide} /></mesh>
      <mesh position={[0.78 * side, 0.01, -0.03]} scale={[0.3, 0.03, 0.16]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#2a1a0e" roughness={0.9} /></mesh>
      <mesh position={[0.5 * side, 0.032, 0.02]} scale={[0.14, 0.012, 0.1]}><sphereGeometry args={[1, 10, 8]} /><meshStandardMaterial color="#f4efe3" /></mesh>
    </group>
  )
  return (
    <group ref={g} position={[2, 6, 2]} scale={1.2}>
      <pointLight color="#ffd9a8" intensity={1.2} distance={5} />
      <mesh scale={[0.3, 0.27, 0.5]}><sphereGeometry args={[1, 18, 14]} /><meshStandardMaterial color={feather} roughness={0.85} /></mesh>
      <mesh position={[0, -0.08, 0.08]} scale={[0.25, 0.2, 0.38]}><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color="#8a6240" roughness={0.9} /></mesh>
      <mesh position={[0, 0.16, 0.42]}><sphereGeometry args={[0.17, 16, 14]} /><meshStandardMaterial color={dark} roughness={0.5} /></mesh>
      {[-1, 1].map((x) => (
        <group key={x}>
          <mesh position={[0.11 * x, 0.19, 0.5]} scale={[0.04, 0.06, 0.03]}><sphereGeometry args={[1, 8, 8]} /><meshStandardMaterial color={yellow} /></mesh>
          <mesh position={[0.125 * x, 0.2, 0.53]}><sphereGeometry args={[0.025, 8, 8]} /><meshStandardMaterial color="#000" /></mesh>
        </group>
      ))}
      <mesh position={[0, 0.13, 0.64]} rotation={[Math.PI / 2, 0, 0]}><coneGeometry args={[0.05, 0.26, 10]} /><meshStandardMaterial color={yellow} /></mesh>
      <group ref={tail} position={[0, 0.02, -0.5]}>
        <mesh position={[0, 0, -0.22]} scale={[0.18, 0.025, 0.28]}><sphereGeometry args={[1, 12, 8]} /><meshStandardMaterial color="#2a1a10" /></mesh>
        <mesh position={[0, 0, -0.45]} scale={[0.16, 0.02, 0.05]}><sphereGeometry args={[1, 10, 6]} /><meshStandardMaterial color="#f4efe3" /></mesh>
      </group>
      <Wing side={1} /><Wing side={-1} />
      <group ref={legs}>
        {[-1, 1].map((x) => <mesh key={x} position={[0.08 * x, -0.3, 0.05]}><cylinderGeometry args={[0.012, 0.012, 0.22, 6]} /><meshStandardMaterial color={yellow} /></mesh>)}
      </group>
    </group>
  )
}

function Palm({ p, h, seed }) {
  const g = useRef()
  useFrame((s) => { g.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.8 + seed) * 0.03 })
  return (
    <group position={p} rotation={[0, seed, 0]}>
      <group ref={g}>
        <mesh position={[0, h / 2, 0]}><cylinderGeometry args={[0.13, 0.22, h, 8]} /><meshStandardMaterial map={T.wood} color="#c9a37a" /></mesh>
        <group position={[0, h, 0]}>
          {Array.from({ length: 8 }, (_, i) => (
            <group key={i} rotation={[0, (i * Math.PI) / 4, 0]}>
              <mesh position={[0.9, -0.15, 0]} rotation={[0, 0, -0.45]}><boxGeometry args={[1.9, 0.03, 0.4]} /><meshStandardMaterial color="#2f5a2a" side={THREE.DoubleSide} /></mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}
const PALMS = [[-14, 0, -6, 7], [14, 0, -7, 8], [-17, 0, 3, 7.5], [17, 0, 2, 6.5], [-12, 0, 13, 7], [13, 0, 14, 8], [-22, 0, -14, 8], [22, 0, -13, 7], [-11, 0, -27, 8], [12, 0, -27, 7], [-26, 0, -2, 7.5], [26, 0, -3, 8]]

function Flag() {
  const cloth = useRef()
  useFrame((s) => { cloth.current.rotation.y = Math.sin(s.clock.elapsedTime * 2) * 0.25 })
  return (
    <group position={[4.5, 0, 6]}>
      <mesh position={[0, 2.6, 0]}><cylinderGeometry args={[0.05, 0.07, 5.2, 8]} /><meshStandardMaterial map={T.wood} /></mesh>
      <group ref={cloth} position={[0, 4.6, 0]}><mesh position={[0.6, 0, 0]}><boxGeometry args={[1.2, 0.8, 0.02]} /><meshStandardMaterial color="#a02a22" side={THREE.DoubleSide} /></mesh></group>
    </group>
  )
}

export default function Scene({ far, active, lit, onPick }) {
  const unlocked = lit.length >= UNLOCK_AT
  const ab = layout.find((b) => b.id === active)
  return (
    <Canvas camera={{ position: [0, 22, 40], fov: 50 }} dpr={[1, 2]}>
      <fog attach="fog" args={['#40243f', 40, 110]} />
      <Sky />
      <ambientLight intensity={0.6 + 0.04 * lit.length} color="#ffe0b8" />
      <hemisphereLight args={['#9aa0e0', '#4a3020', 0.7]} />
      <directionalLight position={[-12, 18, 10]} intensity={1.1} color="#d6ddff" />
      <directionalLight position={[10, 12, 18]} intensity={0.7} color="#ffcf9a" />
      <Stars radius={90} depth={20} count={1200} factor={3} fade />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}><circleGeometry args={[100, 48]} /><meshStandardMaterial map={T.grass} roughness={1} /></mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[13.5, 64]} /><meshStandardMaterial map={T.court} roughness={1} /></mesh>
      <mesh position={[0, 0.3, -18]}><boxGeometry args={[17, 0.6, 10]} /><meshStandardMaterial map={T.terrace} roughness={1} /></mesh>
      <mesh position={[0, 0.15, -12.4]}><boxGeometry args={[5, 0.3, 1.2]} /><meshStandardMaterial map={T.terrace} roughness={1} /></mesh>
      {layout.map((b) => <Building key={b.id} b={b} lit={lit.includes(b.id)} unlocked={unlocked} onPick={onPick} />)}
      {PALMS.map(([x, y, z, h], i) => <Palm key={i} p={[x, y, z]} h={h} seed={i * 1.7} />)}
      <Flag />
      <Mynah target={ab} />
      <Rig active={ab} far={far} />
    </Canvas>
  )
}
