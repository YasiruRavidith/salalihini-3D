import { useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, RoundedBox, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { BUILDINGS, UNLOCK_AT } from './data'
import { T, shadowTex } from './textures'
import { SiText } from './tharu'

const R = 9.5
const ring = BUILDINGS.length - 1

export const layout = BUILDINGS.map((b, i) => {
  if (b.id === 'secret') return { ...b, p: [0, 0.78, -18.5], rot: 0, s: 1.55 }
  const th = THREE.MathUtils.degToRad(-118 + i * (236 / (ring - 1)))
  return { ...b, p: [Math.sin(th) * R, 0, -Math.cos(th) * R], rot: -th, s: 1 }
})

const FEATHERS = [
  { id: 'f1', p: [-5.8, 0.75, 10.6], rot: 0.4 },
  { id: 'f2', p: [4.2, 0.7, -3.2], rot: -0.7 },
  { id: 'f3', p: [-6.4, 1.35, -14.2], rot: 0.9 },
]

const lerp = THREE.MathUtils.lerp
const tmpPos = new THREE.Vector3()
const tmpLook = new THREE.Vector3()

// Shared smooth Kandyan geometries
function makeKandyanRoofGeo(topR, botR, height, sag = 0.24, flare = 0.16) {
  const radSegs = 24
  const g = new THREE.CylinderGeometry(topR, botR, height, radSegs, 10, false, Math.PI / 4)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i)
    const vy = pos.getY(i)
    const vz = pos.getZ(i)
    const r = Math.hypot(vx, vz)
    if (r > 0.0001) {
      const ang = Math.atan2(vz, vx) - Math.PI / 4
      // Squircle cross-section gives rounded-corner Kandyan hipped roof instead of razor-sharp triangles
      const ca = Math.cos(ang)
      const sa = Math.sin(ang)
      const sq = 1 / Math.pow(Math.pow(Math.abs(ca), 3.4) + Math.pow(Math.abs(sa), 3.4), 1 / 3.4)
      const u = (height * 0.5 - vy) / height
      const radialScale = (1 + Math.pow(u, 1.8) * flare - Math.sin(u * Math.PI) * 0.14) * (0.86 * sq)
      const yLift = u > 0.72 ? Math.pow((u - 0.72) / 0.28, 2) * sag : -Math.sin(u * Math.PI) * sag * 0.35
      pos.setXYZ(i, vx * radialScale, vy + yLift, vz * radialScale)
    }
  }
  g.computeVertexNormals()
  return g
}

function makeTurnedPillarGeo() {
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.15, 0.0),
    new THREE.Vector2(0.15, 0.1),
    new THREE.Vector2(0.11, 0.18),
    new THREE.Vector2(0.115, 0.35),
    new THREE.Vector2(0.095, 0.9),
    new THREE.Vector2(0.085, 1.38),
    new THREE.Vector2(0.11, 1.44),
    new THREE.Vector2(0.085, 1.5),
    new THREE.Vector2(0.14, 1.62),
    new THREE.Vector2(0.15, 1.68),
    new THREE.Vector2(0.01, 1.68),
  ]
  return new THREE.LatheGeometry(pts, 16)
}

function makeBalustradeGeo() {
  const s = new THREE.Shape()
  s.moveTo(0, 0)
  s.lineTo(0.72, 0)
  s.quadraticCurveTo(0.68, 0.18, 0.45, 0.22)
  s.quadraticCurveTo(0.22, 0.26, 0.18, 0.44)
  s.quadraticCurveTo(0.08, 0.52, 0, 0.44)
  s.closePath()
  return new THREE.ExtrudeGeometry(s, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 14,
  })
}

function makeLampStandGeo() {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.19, 0),
    new THREE.Vector2(0.16, 0.06),
    new THREE.Vector2(0.06, 0.12),
    new THREE.Vector2(0.045, 0.38),
    new THREE.Vector2(0.07, 0.44),
    new THREE.Vector2(0.04, 0.5),
    new THREE.Vector2(0.035, 0.64),
    new THREE.Vector2(0.18, 0.7),
    new THREE.Vector2(0.19, 0.74),
    new THREE.Vector2(0.08, 0.73),
    new THREE.Vector2(0.01, 0.72),
  ]
  return new THREE.LatheGeometry(pts, 18)
}

function makeFlameGeo() {
  const pts = [
    new THREE.Vector2(0.001, 0),
    new THREE.Vector2(0.065, 0.04),
    new THREE.Vector2(0.055, 0.11),
    new THREE.Vector2(0.02, 0.19),
    new THREE.Vector2(0.001, 0.24),
  ]
  return new THREE.LatheGeometry(pts, 14)
}

function makeBellGeo() {
  const pts = [
    new THREE.Vector2(0.01, 0.18),
    new THREE.Vector2(0.045, 0.16),
    new THREE.Vector2(0.065, 0.08),
    new THREE.Vector2(0.11, 0.01),
    new THREE.Vector2(0.125, 0),
    new THREE.Vector2(0.105, 0),
    new THREE.Vector2(0.055, 0.08),
    new THREE.Vector2(0.01, 0.15),
  ]
  return new THREE.LatheGeometry(pts, 16)
}

function camFor(b, far, ending) {
  if (ending) return { pos: [0, 7.6, -9.2], look: [0, 5.2, -18.5] }
  if (far) return { pos: [0, 19, 36], look: [0, 1.8, -5] }
  if (!b) return { pos: [0, 10.8, 21.5], look: [0, 1.6, -6.5] }
  if (b.id === 'secret') return { pos: [0, 8.2, -4.8], look: [0, 3.4, -18.5] }
  const [x, , z] = b.p
  const d = new THREE.Vector3(-x, 0, -z).normalize()
  const sh = typeof window !== 'undefined' && window.innerWidth > 700 ? 2.4 : 0
  return {
    pos: [x + d.x * 8.6 + d.z * sh, 4.3, z + d.z * 8.6 - d.x * sh],
    look: [x + d.z * sh, 2.8, z - d.x * sh],
  }
}

function Rig({ active, far, ending }) {
  const look = useRef(new THREE.Vector3(0, 1.5, -5))
  useFrame((s, dt) => {
    const c = camFor(active, far, ending)
    const k = 1 - Math.exp(-dt * 2.2)
    const t = s.clock.elapsedTime
    const driftX = far ? Math.sin(t * 0.16) * 4.5 : s.pointer.x * 0.65
    const driftY = far ? Math.cos(t * 0.2) * 0.8 : s.pointer.y * 0.35
    tmpPos.set(c.pos[0] + driftX, c.pos[1] + driftY, c.pos[2])
    s.camera.position.lerp(tmpPos, k)
    look.current.lerp(tmpLook.set(...c.look), k)
    s.camera.lookAt(look.current)
  })
  return null
}

function Sky() {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(125, 32, 20)
    const pos = g.attributes.position
    const col = []
    const top = new THREE.Color('#0a0616')
    const mid = new THREE.Color('#391d44')
    const hor = new THREE.Color('#ba5b38')
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, pos.getY(i) / 125)
      const c = hor
        .clone()
        .lerp(mid, Math.min(1, t * 3.1))
        .lerp(top, Math.max(0, Math.min(1, (t - 0.18) / 0.58)))
      col.push(c.r, c.g, c.b)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    return g
  }, [])

  return (
    <>
      <mesh geometry={geo}>
        <meshBasicMaterial vertexColors side={THREE.BackSide} fog={false} depthWrite={false} />
      </mesh>
      <group position={[-34, 42, -78]}>
        <mesh>
          <sphereGeometry args={[3.6, 28, 20]} />
          <meshBasicMaterial color="#f6ecc9" fog={false} />
        </mesh>
        <mesh scale={1.6}>
          <sphereGeometry args={[3.6, 24, 16]} />
          <meshBasicMaterial color="#f0cf7b" transparent opacity={0.14} fog={false} depthWrite={false} />
        </mesh>
      </group>
    </>
  )
}

// Smooth undulating Kandyan mountain ridge horizon (replaces blocky cone pyramids)
function Hills() {
  const geo = useMemo(() => {
    const radSegs = 128
    const heightSegs = 8
    const g = new THREE.CylinderGeometry(66, 74, 18, radSegs, heightSegs, true)
    const pos = g.attributes.position
    const col = []
    const lowCol = new THREE.Color('#1c1522')
    const peakCol = new THREE.Color('#362135')

    for (let i = 0; i < pos.count; i++) {
      const vx = pos.getX(i)
      const vy = pos.getY(i)
      const vz = pos.getZ(i)
      const a = Math.atan2(vz, vx)
      const u = (vy + 9) / 18 // 0 at base, 1 at crest
      const ridge =
        (Math.sin(a * 4 + 0.5) * 0.5 + 0.5) * 6.5 +
        (Math.sin(a * 9 - 1.2) * 0.5 + 0.5) * 3.2 +
        (Math.cos(a * 15 + 2.1) * 0.5 + 0.5) * 1.4
      const newY = u * (4 + ridge) - 1.5
      const rScale = 1 + (1 - u) * 0.14
      pos.setXYZ(i, vx * rScale, newY, vz * rScale)
      const c = lowCol.clone().lerp(peakCol, Math.pow(u, 1.3))
      col.push(c.r, c.g, c.b)
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3))
    g.computeVertexNormals()
    return g
  }, [])

  return (
    <mesh geometry={geo} position={[0, 0, -6]}>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={1} metalness={0} />
    </mesh>
  )
}

function Building({ b, lit, unlocked, active, onPick, onBell, shared }) {
  const lamp = useRef()
  const doorL = useRef()
  const doorR = useRef()
  const glow = useRef()
  const flame = useRef()
  const flameGroup = useRef()
  const winL = useRef()
  const winR = useRef()
  const bellRef = useRef()
  const bellSwing = useRef(0)
  const embers = useRef()
  const [hover, setHover] = useState(false)
  const secret = b.id === 'secret'

  const emberBase = useMemo(() => {
    const arr = new Float32Array(12 * 3)
    for (let i = 0; i < 12; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 0.25
      arr[i * 3 + 1] = Math.random() * 1.4
      arr[i * 3 + 2] = (Math.random() - 0.5) * 0.25
    }
    return arr
  }, [])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const on = lit || (secret && unlocked)
    const flicker = Math.sin(t * 10 + b.p[0]) * 0.1 + Math.sin(t * 17 + b.p[2]) * 0.06
    lamp.current.intensity = lerp(lamp.current.intensity, on ? 1.55 + flicker : active ? 0.6 : 0, dt * 4)
    flame.current.emissiveIntensity = lerp(flame.current.emissiveIntensity, on ? 2.2 + flicker * 1.4 : 0, dt * 4)
    if (flameGroup.current) {
      const sc = on ? 1 + flicker * 0.28 : 0.35
      flameGroup.current.scale.set(sc, on ? 1.15 + flicker * 0.35 : 0.3, sc)
      flameGroup.current.rotation.z = Math.sin(t * 8 + b.p[0]) * 0.08
    }
    glow.current.emissiveIntensity = lerp(glow.current.emissiveIntensity, lit ? 0.68 : active ? 0.32 : 0, dt * 4)
    const winTarget = on ? 0.78 + flicker * 0.14 : hover ? 0.26 : 0
    if (winL.current) winL.current.emissiveIntensity = lerp(winL.current.emissiveIntensity, winTarget, dt * 4)
    if (winR.current) winR.current.emissiveIntensity = lerp(winR.current.emissiveIntensity, winTarget, dt * 4)

    const doorAngle = lit || active ? 1.25 : 0
    doorL.current.rotation.y = lerp(doorL.current.rotation.y, -doorAngle, dt * 3.5)
    doorR.current.rotation.y = lerp(doorR.current.rotation.y, doorAngle, dt * 3.5)

    if (bellRef.current) {
      if (hover) bellSwing.current = Math.sin(t * 9) * 0.24
      else bellSwing.current = lerp(bellSwing.current, Math.sin(t * 1.5 + b.p[0]) * 0.035, dt * 3)
      bellRef.current.rotation.z = bellSwing.current
    }

    if (embers.current) {
      embers.current.visible = on
      if (on) {
        const arr = embers.current.geometry.attributes.position.array
        for (let i = 0; i < 12; i++) {
          const phase = (t * 0.55 + i * 0.23) % 1.4
          arr[i * 3 + 1] = phase
          arr[i * 3] = Math.sin(t * 2 + i) * 0.1
        }
        embers.current.geometry.attributes.position.needsUpdate = true
      }
    }
  })

  const wallTint = hover ? '#fff1d4' : active ? '#fff4dc' : '#f7ebd2'
  const pillars = [-1.52, -0.52, 0.52, 1.52]

  return (
    <group
      position={b.p}
      rotation={[0, b.rot, 0]}
      scale={b.s}
      onClick={(e) => {
        e.stopPropagation()
        onPick(b.id)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHover(true)
        document.body.style.cursor = 'pointer'
        onBell?.()
      }}
      onPointerOut={() => {
        setHover(false)
        document.body.style.cursor = 'auto'
      }}
    >
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0.2]}>
        <planeGeometry args={[7.8, 6.8]} />
        <meshBasicMaterial map={shadowTex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
      </mesh>

      {/* Smooth beveled stone plinth & curved steps */}
      <RoundedBox args={[4.65, 0.38, 3.85]} radius={0.1} smoothness={4} position={[0, 0.19, 0]} receiveShadow castShadow>
        <meshStandardMaterial map={T.plinth} roughness={0.94} />
      </RoundedBox>
      <RoundedBox args={[1.95, 0.22, 0.62]} radius={0.06} smoothness={3} position={[0, 0.11, 2.18]} receiveShadow castShadow>
        <meshStandardMaterial map={T.plinth} roughness={0.94} />
      </RoundedBox>
      <RoundedBox args={[2.16, 0.12, 0.36]} radius={0.04} smoothness={3} position={[0, 0.06, 2.58]} receiveShadow>
        <meshStandardMaterial map={T.plinth} roughness={0.94} />
      </RoundedBox>

      {/* Curved Korawak Gala stone step balustrades */}
      {[-0.98, 0.98].map((kx) => (
        <mesh key={kx} geometry={shared.balustrade} position={[kx - 0.06, 0.08, 2.66]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <meshStandardMaterial map={T.plinth} roughness={0.9} />
        </mesh>
      ))}

      {/* Smooth beveled main chamber walls + mural friezes */}
      <RoundedBox args={[3.28, 1.72, 2.48]} radius={0.09} smoothness={4} position={[0, 1.24, 0]} castShadow receiveShadow>
        <meshStandardMaterial map={T.plaster} color={wallTint} roughness={0.92} />
      </RoundedBox>
      {[-1.65, 1.65].map((sx, idx) => (
        <mesh key={sx} position={[sx, 1.24, 0]} rotation={[0, idx === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <planeGeometry args={[2.1, 1.32]} />
          <meshStandardMaterial map={T.muralPlaster} color={wallTint} roughness={0.9} />
        </mesh>
      ))}

      {/* Rounded carved timber base & lintel beams */}
      <RoundedBox args={[3.38, 0.2, 2.58]} radius={0.05} smoothness={3} position={[0, 0.48, 0]}>
        <meshStandardMaterial map={T.woodCarved} roughness={0.78} />
      </RoundedBox>
      <RoundedBox args={[3.46, 0.16, 2.66]} radius={0.05} smoothness={3} position={[0, 2.08, 0]}>
        <meshStandardMaterial map={T.woodCarved} roughness={0.78} />
      </RoundedBox>

      {/* Turned Kandyan lathe wooden pillars + Pekada brackets */}
      {pillars.map((x) => (
        <group key={x} position={[x, 0.38, 1.74]}>
          <mesh geometry={shared.pillar} castShadow>
            <meshStandardMaterial map={T.wood} roughness={0.76} />
          </mesh>
          <RoundedBox args={[0.42, 0.1, 0.22]} radius={0.03} smoothness={3} position={[0, 1.68, 0]}>
            <meshStandardMaterial map={T.woodCarved} roughness={0.75} />
          </RoundedBox>
          <RoundedBox args={[0.24, 0.1, 0.42]} radius={0.03} smoothness={3} position={[0, 1.73, 0]}>
            <meshStandardMaterial map={T.woodCarved} roughness={0.75} />
          </RoundedBox>
        </group>
      ))}

      {/* Smooth beveled roof fascia & curved Kandyan lower roof */}
      <RoundedBox args={[4.7, 0.13, 4.0]} radius={0.05} smoothness={3} position={[0, 2.18, 0]}>
        <meshStandardMaterial map={T.woodCarved} roughness={0.78} />
      </RoundedBox>
      <mesh position={[0, 2.74, 0]} scale={[1, 1, 0.86]} geometry={shared.lowerRoof} castShadow receiveShadow>
        <meshStandardMaterial
          map={secret ? T.secretRoof : T.roof}
          bumpMap={T.roofBump}
          bumpScale={0.038}
          roughness={secret ? 0.52 : 0.8}
          metalness={secret ? 0.25 : 0.04}
        />
      </mesh>

      {/* Smooth upper clerestory & curved upper roof */}
      <RoundedBox args={[1.76, 0.62, 1.46]} radius={0.08} smoothness={3} position={[0, 3.52, 0]} castShadow>
        <meshStandardMaterial map={T.muralPlaster} color={wallTint} roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[3.1, 0.11, 2.6]} radius={0.04} smoothness={3} position={[0, 3.86, 0]}>
        <meshStandardMaterial map={T.woodCarved} roughness={0.78} />
      </RoundedBox>
      <mesh position={[0, 4.38, 0]} scale={[1, 1, 0.84]} geometry={shared.upperRoof} castShadow>
        <meshStandardMaterial
          map={secret ? T.secretRoofUp : T.roofUp}
          bumpMap={T.roofBumpUp}
          bumpScale={0.032}
          roughness={secret ? 0.48 : 0.78}
          metalness={secret ? 0.3 : 0.05}
          emissive={secret && unlocked ? '#c78a22' : '#000000'}
          emissiveIntensity={secret && unlocked ? 0.36 : 0}
        />
      </mesh>

      {/* Brass Kotha finial */}
      <group position={[0, 4.92, 0]}>
        <mesh position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.16, 0.2, 0.1, 16]} />
          <meshStandardMaterial color="#d9a638" metalness={0.72} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <coneGeometry args={[0.11, 0.42, 16]} />
          <meshStandardMaterial color="#e5bd5a" metalness={0.76} roughness={0.25} />
        </mesh>
        <mesh position={[0, 0.52, 0]}>
          <sphereGeometry args={[0.09, 16, 16]} />
          <meshStandardMaterial color="#f0d178" metalness={0.8} roughness={0.22} />
        </mesh>
      </group>

      {/* Smooth hanging brass temple bell */}
      <group ref={bellRef} position={[-1.08, 2.08, 1.88]}>
        <mesh position={[0, -0.05, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.1, 8]} />
          <meshStandardMaterial color="#a67c2e" metalness={0.7} roughness={0.3} />
        </mesh>
        <mesh geometry={shared.bell} position={[0, -0.24, 0]}>
          <meshStandardMaterial color="#dfb046" metalness={0.75} roughness={0.26} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0, -0.25, 0]}>
          <sphereGeometry args={[0.028, 10, 10]} />
          <meshStandardMaterial color="#b38328" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* Carved doorway + smooth double-leaf doors */}
      <RoundedBox args={[1.26, 1.46, 0.1]} radius={0.03} smoothness={3} position={[0, 1.08, 1.24]}>
        <meshStandardMaterial map={T.woodCarved} roughness={0.75} />
      </RoundedBox>
      <mesh position={[0, 1.04, 1.28]}>
        <planeGeometry args={[0.98, 1.32]} />
        <meshStandardMaterial ref={glow} color="#26150a" emissive="#ffa842" emissiveIntensity={0} />
      </mesh>
      <group ref={doorL} position={[-0.49, 1.04, 1.3]}>
        <RoundedBox args={[0.48, 1.3, 0.06]} radius={0.02} smoothness={2} position={[0.245, 0, 0]}>
          <meshStandardMaterial map={T.woodCarved} color="#b88958" roughness={0.72} />
        </RoundedBox>
      </group>
      <group ref={doorR} position={[0.49, 1.04, 1.3]}>
        <RoundedBox args={[0.48, 1.3, 0.06]} radius={0.02} smoothness={2} position={[-0.245, 0, 0]}>
          <meshStandardMaterial map={T.woodCarved} color="#b88958" roughness={0.72} />
        </RoundedBox>
      </group>

      {/* Beveled lattice windows */}
      {[-1.12, 1.12].map((x, idx) => (
        <group key={x} position={[x, 1.46, 1.25]}>
          <RoundedBox args={[0.56, 0.66, 0.06]} radius={0.02} smoothness={2}>
            <meshStandardMaterial map={T.woodCarved} roughness={0.75} />
          </RoundedBox>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[0.42, 0.52]} />
            <meshStandardMaterial ref={idx === 0 ? winL : winR} color="#28180e" emissive="#ffb04a" emissiveIntensity={0} />
          </mesh>
        </group>
      ))}

      {/* Sculpted brass Pahana lamp stand + teardrop flame + rising golden embers */}
      <group position={[1.28, 0.38, 2.08]}>
        <mesh geometry={shared.lampStand} castShadow>
          <meshStandardMaterial color="#ca9734" metalness={0.74} roughness={0.28} />
        </mesh>
        <group ref={flameGroup} position={[0, 0.72, 0]}>
          <mesh geometry={shared.flame}>
            <meshStandardMaterial ref={flame} color="#54381e" emissive="#ffb449" emissiveIntensity={0} />
          </mesh>
        </group>
        <points ref={embers} position={[0, 0.85, 0]} visible={false}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={12} array={emberBase.slice()} itemSize={3} />
          </bufferGeometry>
          <pointsMaterial size={0.09} color="#ffd584" transparent opacity={0.75} depthWrite={false} />
        </points>
        <pointLight ref={lamp} position={[0, 1.05, 0.25]} color="#ffb860" intensity={0} distance={8.5} decay={2} />
      </group>

      {hover && (
        <Html position={[0, 6.25, 0]} center style={{ pointerEvents: 'none' }}>
          <div className="label">
            <SiText text={b.si} />
            <small>{b.en}</small>
          </div>
        </Html>
      )}
    </group>
  )
}

// Graceful sculpted 2-segment winged Salalihini Mynah
function Mynah({ target }) {
  const g = useRef()
  const body = useRef()
  const head = useRef()
  const lowerBeak = useRef()
  const tail = useRef()
  const wlIn = useRef()
  const wlOut = useRef()
  const wrIn = useRef()
  const wrOut = useRef()
  const legs = useRef()
  const yaw = useRef(0)

  const geos = useMemo(() => {
    // Sleek teardrop songbird torso via LatheGeometry
    const bPts = [
      new THREE.Vector2(0.001, -0.58),
      new THREE.Vector2(0.09, -0.44),
      new THREE.Vector2(0.19, -0.2),
      new THREE.Vector2(0.24, 0.04),
      new THREE.Vector2(0.21, 0.24),
      new THREE.Vector2(0.14, 0.38),
      new THREE.Vector2(0.09, 0.47),
      new THREE.Vector2(0.001, 0.5),
    ]
    const bodyGeo = new THREE.LatheGeometry(bPts, 20)
    bodyGeo.rotateX(Math.PI / 2)

    // Smooth airfoil inner wing (right side, +X; mirror for -X)
    const iw = new THREE.Shape()
    iw.moveTo(0, 0.14)
    iw.quadraticCurveTo(0.24, 0.18, 0.44, 0.12)
    iw.lineTo(0.42, -0.15)
    iw.quadraticCurveTo(0.2, -0.2, 0, -0.1)
    iw.closePath()
    const innerWing = new THREE.ExtrudeGeometry(iw, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3 })
    innerWing.rotateX(Math.PI / 2)

    // Swept outer primary wingtip with scalloped primary feather contour
    const ow = new THREE.Shape()
    ow.moveTo(0, 0.12)
    ow.quadraticCurveTo(0.28, 0.11, 0.52, -0.02)
    ow.quadraticCurveTo(0.46, -0.12, 0.35, -0.15)
    ow.quadraticCurveTo(0.18, -0.18, 0, -0.14)
    ow.closePath()
    const outerWing = new THREE.ExtrudeGeometry(ow, { depth: 0.018, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 3 })
    outerWing.rotateX(Math.PI / 2)

    // White wing-bar speculum patch
    const wb = new THREE.Shape()
    wb.ellipse(0.08, -0.01, 0.13, 0.055, -0.15, 0, Math.PI * 2)
    const wingBar = new THREE.ExtrudeGeometry(wb, { depth: 0.01, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 })
    wingBar.rotateX(Math.PI / 2)

    // Tapered tail feather
    const tf = new THREE.Shape()
    tf.moveTo(-0.04, 0)
    tf.lineTo(0.04, 0)
    tf.lineTo(0.055, -0.44)
    tf.quadraticCurveTo(0, -0.5, -0.055, -0.44)
    tf.closePath()
    const tailFeather = new THREE.ExtrudeGeometry(tf, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2 })
    tailFeather.rotateX(Math.PI / 2)

    return { bodyGeo, innerWing, outerWing, wingBar, tailFeather }
  }, [])

  useFrame((s, dt) => {
    const t = s.clock.elapsedTime
    const tx = target ? target.p[0] : Math.sin(t * 0.42) * 6.5
    const tz = target ? target.p[2] + (target.id === 'secret' ? 0.5 : 0) : -3 + Math.cos(t * 0.42) * 4.5
    const ty = target ? target.p[1] + 5.65 * target.s : 7.4 + Math.sin(t * 1.8) * 0.4

    const p = g.current.position
    const dx = tx - p.x
    const dz = tz - p.z
    const dist = Math.hypot(dx, dz)
    const k = 1 - Math.exp(-dt * 2.1)
    p.x += dx * k
    p.z += dz * k

    const arcLift = Math.sin(Math.min(1, dist / 14) * Math.PI) * 3.4
    p.y = lerp(p.y, ty + arcLift, k)

    if (dist > 0.35) {
      const targetYaw = Math.atan2(dx, dz)
      let diff = targetYaw - yaw.current
      while (diff > Math.PI) diff -= Math.PI * 2
      while (diff < -Math.PI) diff += Math.PI * 2
      yaw.current += diff * (1 - Math.exp(-dt * 5.8))
      g.current.rotation.z = lerp(g.current.rotation.z, THREE.MathUtils.clamp(-diff * 0.6, -0.5, 0.5), dt * 5)
    } else {
      g.current.rotation.z = lerp(g.current.rotation.z, 0, dt * 5)
    }
    g.current.rotation.y = yaw.current

    const fly = dist > 0.45 || !target
    // Alternate smooth flapping bursts & graceful gliding intervals while soaring
    const glideFactor = fly ? (Math.sin(t * 1.1) > 0.65 ? 0.15 : 1) : 0
    const phase = t * 14.5
    const flapIn = Math.sin(phase) * 0.72 * glideFactor
    const flapOut = Math.sin(phase - 0.85) * 0.65 * glideFactor

    if (fly) {
      // Spread wings smoothly in flight
      wlIn.current.rotation.set(0.05, -0.08, 0.1 + flapIn)
      wrIn.current.rotation.set(0.05, 0.08, -(0.1 + flapIn))
      wlOut.current.rotation.set(0, -0.1, flapOut)
      wrOut.current.rotation.set(0, 0.1, -flapOut)
      body.current.position.y = -Math.sin(phase) * 0.045 * glideFactor
      g.current.rotation.x = lerp(g.current.rotation.x, 0.16, dt * 5)
      tail.current.rotation.x = lerp(tail.current.rotation.x, 0.12 + Math.sin(phase) * 0.08, dt * 6)
      tail.current.scale.x = lerp(tail.current.scale.x, 1.25, dt * 5)
      legs.current.rotation.x = lerp(legs.current.rotation.x, -1.1, dt * 6)
      head.current.rotation.y = lerp(head.current.rotation.y, 0, dt * 5)
      lowerBeak.current.rotation.x = lerp(lowerBeak.current.rotation.x, 0, dt * 8)
    } else {
      // Sleek folded wings & curious perched look-around
      wlIn.current.rotation.set(0.28, -1.25, -0.95)
      wrIn.current.rotation.set(0.28, 1.25, 0.95)
      wlOut.current.rotation.set(0, 0.4, -0.2)
      wrOut.current.rotation.set(0, -0.4, 0.2)
      body.current.position.y = Math.sin(t * 2.5) * 0.015
      g.current.rotation.x = lerp(g.current.rotation.x, -0.22, dt * 5)
      tail.current.rotation.x = lerp(tail.current.rotation.x, -0.22 + Math.sin(t * 3.4) * 0.08, dt * 5)
      tail.current.scale.x = lerp(tail.current.scale.x, 0.85, dt * 5)
      legs.current.rotation.x = lerp(legs.current.rotation.x, 0.18, dt * 6)
      head.current.rotation.y = Math.sin(t * 1.7) * 0.34
      head.current.rotation.z = Math.sin(t * 2.1) * 0.1
      // Subtle happy chirp motion
      lowerBeak.current.rotation.x = Math.max(0, Math.sin(t * 6.5) - 0.72) * 0.6
    }
  })

  const Wing = ({ side, inRef, outRef }) => (
    <group position={[0.16 * side, 0.1, 0.06]} ref={inRef} scale={[side, 1, 1]}>
      <mesh geometry={geos.innerWing} castShadow>
        <meshStandardMaterial color="#613c1f" roughness={0.82} />
      </mesh>
      <group position={[0.4, 0, 0]} ref={outRef}>
        <mesh geometry={geos.outerWing} castShadow>
          <meshStandardMaterial color="#1f140d" roughness={0.85} />
        </mesh>
        <mesh geometry={geos.wingBar} position={[0.02, 0.016, 0]}>
          <meshStandardMaterial color="#f6efe0" roughness={0.65} />
        </mesh>
      </group>
    </group>
  )

  return (
    <group ref={g} position={[2, 6.8, 2]} scale={1.15}>
      <pointLight color="#ffdca8" intensity={1.25} distance={6} />
      <group ref={body}>
        {/* Sleek sculpted plumage body */}
        <mesh geometry={geos.bodyGeo} scale={[0.92, 0.88, 1.05]} castShadow>
          <meshStandardMaterial color="#684122" roughness={0.8} />
        </mesh>
        {/* Warm buff chest contour */}
        <mesh position={[0, -0.08, 0.14]} scale={[0.18, 0.16, 0.28]}>
          <sphereGeometry args={[1, 14, 12]} />
          <meshStandardMaterial color="#916842" roughness={0.85} />
        </mesh>
        {/* Tapered neck transition */}
        <mesh position={[0, 0.12, 0.42]} rotation={[0.65, 0, 0]}>
          <cylinderGeometry args={[0.115, 0.155, 0.24, 14]} />
          <meshStandardMaterial color="#211612" roughness={0.65} />
        </mesh>

        {/* Sleek head + golden eye wattles + two-part beak */}
        <group ref={head} position={[0, 0.24, 0.52]}>
          <mesh scale={[0.88, 0.9, 1.08]} castShadow>
            <sphereGeometry args={[0.155, 18, 16]} />
            <meshStandardMaterial color="#191210" roughness={0.5} />
          </mesh>
          {[-1, 1].map((x) => (
            <group key={x}>
              {/* Classic Sri Lankan Mynah golden eye patch */}
              <mesh position={[0.105 * x, 0.018, 0.035]} scale={[0.045, 0.055, 0.09]}>
                <sphereGeometry args={[1, 12, 10]} />
                <meshStandardMaterial color="#f2b807" roughness={0.55} />
              </mesh>
              <mesh position={[0.118 * x, 0.024, 0.068]}>
                <sphereGeometry args={[0.024, 10, 10]} />
                <meshStandardMaterial color="#090707" roughness={0.18} />
              </mesh>
            </group>
          ))}
          {/* Curved upper beak */}
          <mesh position={[0, -0.01, 0.21]} rotation={[Math.PI / 2 + 0.08, 0, 0]} scale={[0.85, 1, 0.72]}>
            <coneGeometry args={[0.044, 0.24, 12]} />
            <meshStandardMaterial color="#f5b80a" roughness={0.42} />
          </mesh>
          {/* Animated lower mandible */}
          <group ref={lowerBeak} position={[0, -0.025, 0.12]}>
            <mesh position={[0, -0.005, 0.08]} rotation={[Math.PI / 2 - 0.05, 0, 0]} scale={[0.72, 1, 0.5]}>
              <coneGeometry args={[0.036, 0.18, 10]} />
              <meshStandardMaterial color="#e0a408" roughness={0.45} />
            </mesh>
          </group>
        </group>

        {/* Multi-feather fanned tail */}
        <group ref={tail} position={[0, 0.02, -0.46]}>
          {[-0.3, -0.15, 0, 0.15, 0.3].map((ang, idx) => (
            <group key={idx} rotation={[0, ang, 0]}>
              <mesh geometry={geos.tailFeather}>
                <meshStandardMaterial color="#1f140d" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.008, -0.42]} scale={[0.045, 0.012, 0.055]}>
                <sphereGeometry args={[1, 8, 6]} />
                <meshStandardMaterial color="#f6efe0" />
              </mesh>
            </group>
          ))}
        </group>

        <Wing side={1} inRef={wlIn} outRef={wlOut} />
        <Wing side={-1} inRef={wrIn} outRef={wrOut} />

        {/* Sleek articulated legs */}
        <group ref={legs} position={[0, -0.18, 0.02]}>
          {[-1, 1].map((x) => (
            <group key={x} position={[0.075 * x, 0, 0]}>
              <mesh position={[0, -0.1, 0]}>
                <cylinderGeometry args={[0.013, 0.01, 0.22, 8]} />
                <meshStandardMaterial color="#eba90c" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.21, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.08, 6]} />
                <meshStandardMaterial color="#eba90c" roughness={0.5} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

// Smooth organic curved coconut palm with curved TubeGeometry trunk and tapered fronds
function Palm({ p, h, seed }) {
  const g = useRef()
  const frondsRef = useRef([])
  const { trunkGeo, frondGeo, topPos } = useMemo(() => {
    const dir = seed % 2 === 0 ? 1 : -1
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(dir * 0.28, h * 0.35, 0.12),
      new THREE.Vector3(dir * 0.65, h * 0.72, -0.05),
      new THREE.Vector3(dir * 0.85, h, 0),
    ])
    const tg = new THREE.TubeGeometry(c, 16, 0.17, 10, false)
    // Taper trunk smoothly toward top
    const tp = tg.attributes.position
    for (let i = 0; i < tp.count; i++) {
      const yFrac = THREE.MathUtils.clamp(tp.getY(i) / h, 0, 1)
      const pt = c.getPoint(yFrac)
      const scale = 1 - yFrac * 0.42
      tp.setXYZ(
        i,
        pt.x + (tp.getX(i) - pt.x) * scale,
        pt.y + (tp.getY(i) - pt.y) * scale,
        pt.z + (tp.getZ(i) - pt.z) * scale
      )
    }
    tg.computeVertexNormals()

    // Smooth curved tapered leaf blade
    const fShape = new THREE.Shape()
    fShape.moveTo(0, 0)
    fShape.quadraticCurveTo(0.8, 0.22, 1.9, 0.06)
    fShape.quadraticCurveTo(2.45, -0.02, 2.75, -0.08)
    fShape.quadraticCurveTo(1.9, -0.18, 0.8, -0.18)
    fShape.closePath()
    const fg = new THREE.ExtrudeGeometry(fShape, { depth: 0.015, bevelEnabled: false, curveSegments: 12 })
    fg.rotateX(Math.PI / 2)
    const fp = fg.attributes.position
    for (let i = 0; i < fp.count; i++) {
      const fx = fp.getX(i)
      const arch = Math.sin((fx / 2.75) * Math.PI * 0.65) * 0.34 - Math.pow(fx / 2.75, 2.1) * 0.82
      fp.setY(i, fp.getY(i) + arch)
    }
    fg.computeVertexNormals()

    return { trunkGeo: tg, frondGeo: fg, topPos: [dir * 0.85, h, 0] }
  }, [h, seed])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    g.current.rotation.z = Math.sin(t * 0.72 + seed) * 0.032
    g.current.rotation.x = Math.cos(t * 0.55 + seed) * 0.02
    frondsRef.current.forEach((f, idx) => {
      if (f) f.rotation.z = Math.sin(t * 1.4 + seed + idx * 0.6) * 0.045
    })
  })

  return (
    <group position={p} rotation={[0, seed, 0]}>
      <group ref={g}>
        <mesh geometry={trunkGeo} castShadow>
          <meshStandardMaterial map={T.wood} color="#a9825a" roughness={0.94} />
        </mesh>
        <group position={topPos}>
          {Array.from({ length: 11 }, (_, i) => (
            <group
              key={i}
              ref={(el) => {
                frondsRef.current[i] = el
              }}
              rotation={[0, (i * Math.PI * 2) / 11, (i % 2 === 0 ? 0.14 : -0.06)]}
            >
              <mesh geometry={frondGeo} castShadow>
                <meshStandardMaterial color={i % 2 === 0 ? '#315e2a' : '#284d22'} roughness={0.86} side={THREE.DoubleSide} />
              </mesh>
            </group>
          ))}
        </group>
      </group>
    </group>
  )
}

const PALMS = [
  [-15, 0, -6, 7.2],
  [15, 0, -7, 8.2],
  [-18, 0, 4, 7.6],
  [18, 0, 3, 6.8],
  [-13, 0, 14, 7.1],
  [14, 0, 14.5, 8.1],
  [-23, 0, -14, 8.4],
  [23, 0, -13, 7.2],
  [-12, 0, -28, 8.3],
  [12, 0, -28, 7.4],
  [-26, 0, -2, 7.8],
  [26, 0, -3, 8.0],
]

// Soft organic foliage shrubs around the diorama perimeter
function Shrubs() {
  const spots = [
    [-12.5, -13], [12.5, -13], [-15.5, -18], [15.5, -18],
    [-14.5, 6], [14.5, 6], [-9.5, 13.5], [9.5, 13.5],
  ]
  return (
    <group>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.45, 0]} scale={[1.2, 0.8, 1.1]} castShadow receiveShadow>
            <sphereGeometry args={[0.75, 14, 12]} />
            <meshStandardMaterial color="#2c4b23" roughness={0.95} />
          </mesh>
          <mesh position={[0.55, 0.32, 0.3]} scale={[1, 0.7, 1]} castShadow>
            <sphereGeometry args={[0.52, 12, 10]} />
            <meshStandardMaterial color="#365a2b" roughness={0.95} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function Flag() {
  const mesh = useRef()
  const geo = useMemo(() => new THREE.PlaneGeometry(1.65, 1.05, 16, 8), [])
  const basePos = useMemo(() => geo.attributes.position.array.slice(), [geo])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    const pos = mesh.current.geometry.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const bx = basePos[i * 3]
      const by = basePos[i * 3 + 1]
      const u = (bx + 0.825) / 1.65
      const wave = Math.sin(u * 5.2 - t * 4.2) * 0.15 * u + Math.cos(by * 3 - t * 2.5) * 0.03 * u
      pos.setZ(i, wave)
      pos.setY(i, by - u * u * 0.06)
    }
    pos.needsUpdate = true
  })

  return (
    <group position={[4.8, 0, 6.4]}>
      <mesh position={[0, 2.75, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.075, 5.5, 12]} />
        <meshStandardMaterial map={T.wood} />
      </mesh>
      <mesh position={[0, 5.56, 0]}>
        <sphereGeometry args={[0.09, 12, 12]} />
        <meshStandardMaterial color="#e5bd5a" metalness={0.75} roughness={0.25} />
      </mesh>
      <mesh ref={mesh} geometry={geo} position={[0.84, 4.78, 0]} castShadow>
        <meshStandardMaterial map={T.flag} roughness={0.72} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

// Smooth continuous Walakulu Bamma (cloud-wall) & entrance Torana with breathing searcher
function CourtyardEnclosure() {
  const searcher = useRef()
  const { cloudWallGeo, cloudCrests } = useMemo(() => {
    // Smooth rounded cloud crest shape
    const s = new THREE.Shape()
    s.moveTo(-0.42, 0)
    s.lineTo(0.42, 0)
    s.quadraticCurveTo(0.42, 0.22, 0.22, 0.24)
    s.quadraticCurveTo(0, 0.44, -0.22, 0.24)
    s.quadraticCurveTo(-0.42, 0.22, -0.42, 0)
    const cg = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.03, bevelSegments: 3 })

    const arr = []
    const count = 24
    for (let i = 0; i <= count; i++) {
      const a = THREE.MathUtils.degToRad(-140 + (i / count) * 280)
      if (Math.abs(a) < 0.24) continue
      arr.push({ x: Math.sin(a) * 13.5, z: Math.cos(a) * 13.5, rot: a })
    }
    return { cloudWallGeo: cg, cloudCrests: arr }
  }, [])

  useFrame((s) => {
    if (searcher.current) {
      searcher.current.rotation.z = Math.sin(s.clock.elapsedTime * 1.4) * 0.03
      searcher.current.position.y = Math.sin(s.clock.elapsedTime * 2.2) * 0.015
    }
  })

  return (
    <group>
      {/* Central Sandakada Pahana / Lotus Stone Medallion */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0.5]} receiveShadow>
        <circleGeometry args={[3.2, 48]} />
        <meshStandardMaterial map={T.medallion} transparent roughness={0.85} />
      </mesh>

      {/* Smooth stone courtyard curb torus */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.05, 0]} scale={[1, 1, 0.45]}>
        <torusGeometry args={[13.75, 0.2, 12, 72]} />
        <meshStandardMaterial map={T.plinth} roughness={0.92} />
      </mesh>

      {/* Continuous smooth cloud-wall merlons */}
      {cloudCrests.map((pt, i) => (
        <group key={i} position={[pt.x, 0, pt.z]} rotation={[0, pt.rot, 0]}>
          <RoundedBox args={[1.75, 0.42, 0.26]} radius={0.07} smoothness={3} position={[0, 0.21, 0]} castShadow receiveShadow>
            <meshStandardMaterial map={T.plaster} color="#e5d7b8" roughness={0.92} />
          </RoundedBox>
          <mesh geometry={cloudWallGeo} position={[0, 0.4, -0.1]} castShadow>
            <meshStandardMaterial map={T.plaster} color="#e8dcc0" roughness={0.9} />
          </mesh>
        </group>
      ))}

      {/* Front Kandyan Torana Entrance Arch */}
      <group position={[0, 0, 13.5]}>
        {[-1.7, 1.7].map((px) => (
          <group key={px} position={[px, 0, 0]}>
            <RoundedBox args={[0.62, 0.5, 0.62]} radius={0.08} smoothness={3} position={[0, 0.25, 0]} castShadow>
              <meshStandardMaterial map={T.plinth} />
            </RoundedBox>
            <mesh position={[0, 1.85, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.17, 2.9, 14]} />
              <meshStandardMaterial map={T.woodCarved} />
            </mesh>
            <mesh position={[px > 0 ? -0.45 : 0.45, 0.68, 0.35]}>
              <sphereGeometry args={[0.09, 12, 12]} />
              <meshStandardMaterial color="#ffb449" emissive="#ffa838" emissiveIntensity={1.6} />
            </mesh>
            <pointLight position={[px > 0 ? -0.45 : 0.45, 0.9, 0.45]} color="#ffb860" intensity={1.15} distance={6.5} decay={2} />
          </group>
        ))}
        <RoundedBox args={[4.2, 0.32, 0.36]} radius={0.07} smoothness={3} position={[0, 3.35, 0]} castShadow>
          <meshStandardMaterial map={T.woodCarved} />
        </RoundedBox>
        <mesh position={[0, 3.82, 0]} scale={[1.3, 0.65, 0.55]} castShadow>
          <cylinderGeometry args={[0.42, 1.7, 0.85, 16, 4, false, Math.PI / 4]} />
          <meshStandardMaterial map={T.roof} />
        </mesh>
        <mesh position={[0, 4.3, 0]}>
          <coneGeometry args={[0.09, 0.35, 12]} />
          <meshStandardMaterial color="#e5bd5a" metalness={0.75} roughness={0.25} />
        </mesh>

        {/* Smooth human searcher silhouette */}
        <group ref={searcher} position={[-0.7, 0, 1.2]} rotation={[0, 0.25, 0]}>
          <mesh position={[0, 0.54, 0]} castShadow>
            <capsuleGeometry args={[0.16, 0.68, 8, 14]} />
            <meshStandardMaterial color="#2a1c19" roughness={0.9} />
          </mesh>
          <mesh position={[0, 1.24, 0]} castShadow>
            <sphereGeometry args={[0.14, 14, 14]} />
            <meshStandardMaterial color="#2a1c19" roughness={0.9} />
          </mesh>
        </group>
      </group>
    </group>
  )
}

// Smooth sculpted Perahera ceremonial elephant silhouette
function Elephant() {
  const g = useRef()
  const legs = useRef([])
  const trunk = useRef()
  const earL = useRef()
  const earR = useRef()

  const trunkGeo = useMemo(() => {
    const c = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, -0.25, 0.14),
      new THREE.Vector3(0, -0.52, 0.08),
      new THREE.Vector3(0, -0.62, 0.24),
    ])
    return new THREE.TubeGeometry(c, 12, 0.075, 10, false)
  }, [])

  useFrame((s) => {
    const t = s.clock.elapsedTime * 0.14
    const rad = 16.4
    const x = Math.sin(t) * rad
    const z = Math.cos(t) * rad - 2
    g.current.position.set(x, 0, z)
    g.current.rotation.y = Math.atan2(Math.cos(t), -Math.sin(t))
    const stride = Math.sin(s.clock.elapsedTime * 3.2) * 0.24
    legs.current.forEach((m, i) => {
      if (m) m.rotation.x = i % 2 === 0 ? stride : -stride
    })
    if (trunk.current) trunk.current.rotation.x = Math.sin(s.clock.elapsedTime * 2) * 0.22
    if (earL.current) earL.current.rotation.y = 0.35 + Math.sin(s.clock.elapsedTime * 2.8) * 0.12
    if (earR.current) earR.current.rotation.y = -0.35 - Math.sin(s.clock.elapsedTime * 2.8) * 0.12
  })

  return (
    <group ref={g} scale={0.78}>
      {/* Smooth ellipsoid torso */}
      <mesh position={[0, 1.12, 0]} scale={[0.56, 0.54, 0.85]} castShadow>
        <sphereGeometry args={[1, 18, 16]} />
        <meshStandardMaterial color="#2e272a" roughness={0.92} />
      </mesh>
      {/* Draped Perahera ceremonial caparison cloth */}
      <RoundedBox args={[1.08, 0.72, 0.96]} radius={0.18} smoothness={4} position={[0, 1.24, -0.04]}>
        <meshStandardMaterial color="#802018" roughness={0.85} />
      </RoundedBox>
      <RoundedBox args={[1.0, 0.14, 0.88]} radius={0.06} smoothness={3} position={[0, 1.6, -0.04]}>
        <meshStandardMaterial color="#d4a036" roughness={0.6} />
      </RoundedBox>
      {/* Rounded head & animated ears */}
      <mesh position={[0, 1.32, 0.84]} castShadow>
        <sphereGeometry args={[0.42, 16, 14]} />
        <meshStandardMaterial color="#2e272a" roughness={0.92} />
      </mesh>
      <mesh ref={earL} position={[0.4, 1.3, 0.68]} scale={[0.1, 0.34, 0.26]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#272123" roughness={0.92} />
      </mesh>
      <mesh ref={earR} position={[-0.4, 1.3, 0.68]} scale={[0.1, 0.34, 0.26]}>
        <sphereGeometry args={[1, 12, 10]} />
        <meshStandardMaterial color="#272123" roughness={0.92} />
      </mesh>
      {[-1, 1].map((sx) => (
        <mesh key={sx} position={[0.16 * sx, 1.06, 1.2]} rotation={[1.1, 0, 0]}>
          <coneGeometry args={[0.035, 0.36, 10]} />
          <meshStandardMaterial color="#efe3c5" roughness={0.6} />
        </mesh>
      ))}
      <group ref={trunk} position={[0, 1.15, 1.2]}>
        <mesh geometry={trunkGeo} castShadow>
          <meshStandardMaterial color="#2e272a" roughness={0.92} />
        </mesh>
      </group>
      {[
        [-0.28, 0.45, 0.44],
        [0.28, 0.45, 0.44],
        [-0.28, 0.45, -0.44],
        [0.28, 0.45, -0.44],
      ].map((lp, i) => (
        <mesh
          key={i}
          ref={(el) => {
            legs.current[i] = el
          }}
          position={lp}
          castShadow
        >
          <capsuleGeometry args={[0.145, 0.62, 6, 10]} />
          <meshStandardMaterial color="#292325" roughness={0.92} />
        </mesh>
      ))}
    </group>
  )
}

// High twilight soaring bird silhouettes
function DistantFlock() {
  const flock = useRef()
  const birds = useRef([])
  useFrame((s) => {
    const t = s.clock.elapsedTime
    if (flock.current) {
      flock.current.position.x = Math.sin(t * 0.12) * 26
      flock.current.position.z = -36 + Math.cos(t * 0.12) * 14
      flock.current.rotation.y = Math.atan2(Math.cos(t * 0.12) * 26, -Math.sin(t * 0.12) * 14)
    }
    birds.current.forEach((b, i) => {
      if (b) b.scale.y = 0.6 + Math.sin(t * 8 + i * 1.1) * 0.6
    })
  })
  return (
    <group ref={flock} position={[0, 16, -34]}>
      {[
        [0, 0, 0],
        [-1.8, 0.4, -1.4],
        [1.9, 0.3, -1.5],
        [-3.4, 0.7, -2.8],
        [3.5, 0.5, -3.0],
      ].map((pos, i) => (
        <mesh
          key={i}
          ref={(el) => {
            birds.current[i] = el
          }}
          position={pos}
          rotation={[0, 0, 0]}
        >
          <torusGeometry args={[0.32, 0.03, 6, 12, Math.PI]} />
          <meshBasicMaterial color="#241522" />
        </mesh>
      ))}
    </group>
  )
}

function Fireflies() {
  const pts = useRef()
  const count = 48
  const base = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const r = 3 + Math.random() * 14
      pos[i * 3] = Math.sin(a) * r
      pos[i * 3 + 1] = 0.6 + Math.random() * 4.5
      pos[i * 3 + 2] = Math.cos(a) * r - 3
    }
    return pos
  }, [])

  useFrame((s) => {
    const t = s.clock.elapsedTime
    const arr = pts.current.geometry.attributes.position.array
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] = base[i * 3 + 1] + Math.sin(t * 0.9 + i) * 0.45
      arr[i * 3] = base[i * 3] + Math.cos(t * 0.6 + i * 1.7) * 0.25
    }
    pts.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pts}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={base.slice()} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.13} color="#ffd07a" transparent opacity={0.72} depthWrite={false} />
    </points>
  )
}

function HiddenFeather({ f, collected, onCollect }) {
  const g = useRef()
  const featherGeo = useMemo(() => {
    const s = new THREE.Shape()
    s.moveTo(0, -0.35)
    s.quadraticCurveTo(0.14, 0, 0.06, 0.4)
    s.quadraticCurveTo(0, 0.48, -0.06, 0.4)
    s.quadraticCurveTo(-0.14, 0, 0, -0.35)
    return new THREE.ExtrudeGeometry(s, { depth: 0.015, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 2 })
  }, [])

  useFrame((s) => {
    if (!g.current) return
    const t = s.clock.elapsedTime
    g.current.position.y = f.p[1] + Math.sin(t * 2.2 + f.rot) * 0.14
    g.current.rotation.y = t * 0.95 + f.rot
  })
  if (collected) return null
  return (
    <group
      ref={g}
      position={f.p}
      onClick={(e) => {
        e.stopPropagation()
        onCollect(f.id)
      }}
      onPointerOver={(e) => {
        e.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto'
      }}
    >
      <mesh geometry={featherGeo} rotation={[0.35, 0, 0.2]}>
        <meshStandardMaterial color="#ebb844" emissive="#c78a1e" emissiveIntensity={0.75} roughness={0.35} />
      </mesh>
      <pointLight color="#ffd07b" intensity={0.65} distance={2.5} decay={2} />
    </group>
  )
}

export default function Scene({ far, active, ending, lit, feathers, onPick, onFeather, onBell }) {
  const unlocked = lit.length >= UNLOCK_AT
  const ab = layout.find((b) => b.id === active)
  const warmth = Math.min(1, lit.length / UNLOCK_AT)

  const shared = useMemo(
    () => ({
      lowerRoof: makeKandyanRoofGeo(1.3, 3.35, 1.05, 0.24, 0.16),
      upperRoof: makeKandyanRoofGeo(0.22, 2.2, 0.96, 0.22, 0.18),
      pillar: makeTurnedPillarGeo(),
      balustrade: makeBalustradeGeo(),
      lampStand: makeLampStandGeo(),
      flame: makeFlameGeo(),
      bell: makeBellGeo(),
    }),
    []
  )

  return (
    <Canvas shadows camera={{ position: [0, 19, 36], fov: 48 }} dpr={[1, 2]}>
      <fog attach="fog" args={['#382039', 42, 118]} />
      <Sky />
      <Hills />
      <ambientLight intensity={0.5 + 0.34 * warmth} color={warmth > 0.4 ? '#ffddb0' : '#ead4c6'} />
      <hemisphereLight args={['#8e94d4', '#4d301c', 0.65 + 0.15 * warmth]} />
      <directionalLight
        position={[-14, 22, 14]}
        intensity={1.05}
        color="#d4dcff"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={5}
        shadow-camera-far={70}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
      />
      <directionalLight position={[12, 14, 18]} intensity={0.65 + 0.35 * warmth} color="#ffc98e" />
      <Stars radius={95} depth={22} count={1300} factor={3} fade />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.06, 0]} receiveShadow>
        <circleGeometry args={[110, 48]} />
        <meshStandardMaterial map={T.grass} roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[13.8, 64]} />
        <meshStandardMaterial map={T.court} roughness={0.94} />
      </mesh>
      <RoundedBox args={[17.5, 0.78, 10.6]} radius={0.14} smoothness={4} position={[0, 0.39, -18.5]} receiveShadow castShadow>
        <meshStandardMaterial map={T.terrace} bumpMap={T.terraceBump} bumpScale={0.025} roughness={0.94} />
      </RoundedBox>
      <RoundedBox args={[5.4, 0.38, 1.4]} radius={0.08} smoothness={3} position={[0, 0.19, -12.6]} receiveShadow>
        <meshStandardMaterial map={T.terrace} roughness={0.94} />
      </RoundedBox>

      <CourtyardEnclosure />
      {layout.map((b) => (
        <Building
          key={b.id}
          b={b}
          lit={lit.includes(b.id)}
          unlocked={unlocked}
          active={active === b.id}
          onPick={onPick}
          onBell={onBell}
          shared={shared}
        />
      ))}
      {PALMS.map(([x, y, z, h], i) => (
        <Palm key={i} p={[x, y, z]} h={h} seed={i * 1.7} />
      ))}
      <Shrubs />
      <Flag />
      <Elephant />
      <DistantFlock />
      <Fireflies />
      {FEATHERS.map((f) => (
        <HiddenFeather key={f.id} f={f} collected={feathers.includes(f.id)} onCollect={onFeather} />
      ))}
      <Mynah target={ab} />
      <Rig active={ab} far={far} ending={ending} />
    </Canvas>
  )
}
