// src/App.jsx
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Image, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { useMemo } from 'react'

/* ---------- Config de sala y montaje ---------- */
const ROOM = {
  W: 22,
  H: 6.0, // podés subirlo/tranquilo: el techo no interferirá
  L: 16,
  colors: {
    wall: '#e9e9e9',
    floor: '#d6d6d6',
    ceiling: '#f2f2f2',
    bg: '#0f0f0f',
  },
}

const CONFIG = {
  MOUNT_Y: 1.6,        // altura (desde el piso) del centro del cuadro
  LABEL_GAP: 0.24,     // distancia fija cuadro → placa
  LABEL_H: 0.22,       // alto de la placa (en metros)
  LABEL_W_FACTOR: 0.9, // ancho de placa = w * factor
  WALL_ART_OPACITY: 0.10,
  WALL_ART_PADDING: 0.2,
}

/* ---------- Imagen decorativa en paredes (placeholder) ---------- */
const WALL_ART = {
  front: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_2000/sample.jpg',
  back:  'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_2000/balloons.jpg',
  left:  'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_2000/park.jpg',
  right: 'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_2000/beach.jpg',
}

/* ---------- Tus 8 obras (2 por pared) ---------- */
const EXHIBITS = {
  front: [
    {
      title: 'Proyecto 01 — Sombra',
      url: 'https://res.cloudinary.com/doifn90y6/image/upload/f_auto,q_auto,w_1600/v1762535988/subir_1_ghsedt.jpg',
      w: 4.2, h: 2.6,
    },
    {
      title: 'Proyecto 02 — Branding Luana',
      url: '',
      w: 3.0, h: 3.2,
    },
  ],
  left: [
    { title: 'Proyecto 03 — JustTalk UI', url: '', w: 3.2, h: 2.6 },
    { title: 'Proyecto 04 — Posters Panorama', url: '', w: 3.0, h: 2.2 },
  ],
  right: [
    { title: 'Proyecto 05 — Motion Reels', url: '', w: 3.0, h: 2.0 },
    { title: 'Proyecto 06 — Ilustración', url: '', w: 3.4, h: 2.6 },
  ],
  back: [
    { title: 'Proyecto 07 — Web Dev', url: '', w: 3.2, h: 2.2 },
    { title: 'Proyecto 08 — Experimentos 3D', url: '', w: 3.2, h: 2.2 },
  ],
}

/* ---------- Luces ---------- */
function Lights() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight castShadow position={[8, 10, 6]} intensity={0.8} />
    </>
  )
}

/* ---------- Sala (piso + techo) ---------- */
function Room({ W, H, L, colors }) {
  return (
    <>
      {/* Piso */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[W, L]} />
        <meshStandardMaterial color={colors.floor} roughness={0.9} />
      </mesh>
      {/* Techo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, H, 0]}>
        <planeGeometry args={[W, L]} />
        <meshStandardMaterial color={colors.ceiling} />
      </mesh>
    </>
  )
}

/* ---------- Módulo: Cuadro + placa debajo (sin HTML) ---------- */
function Exhibit({ url, w, h, mountY }) {
  const frameDepth = 0.06
  const hasImage = Boolean(url)

  // posición vertical de la placa (debajo del cuadro)
  // labelY es relativo al centro del cuadro:
  const desiredLabelY = -(h / 2) - CONFIG.LABEL_GAP
  // clamp para que el borde inferior de la placa no pase el piso (y=0)
  // borde inferior = mountY + (desiredLabelY - LABEL_H/2)
  const minLabelY = -mountY + CONFIG.LABEL_H / 2 // valor mínimo que evita tocar el piso
  const labelY = Math.max(desiredLabelY, minLabelY)

  const labelW = w * CONFIG.LABEL_W_FACTOR

  return (
    <group>
      {/* Marco */}
      <mesh castShadow>
        <boxGeometry args={[w + 0.18, h + 0.18, frameDepth]} />
        <meshStandardMaterial color="#222" metalness={0.2} roughness={0.6} />
      </mesh>

      {/* Imagen o placeholder */}
      <group position={[0, 0, frameDepth / 2 + 0.006]}>
        {hasImage ? (
          <Image url={url} scale={[w, h, 1]} toneMapped={false} />
        ) : (
          <mesh>
            <planeGeometry args={[w, h]} />
            <meshStandardMaterial color="#666" />
          </mesh>
        )}
      </group>

      {/* Placa debajo (solo fondo por ahora; después le metemos texto con Html si querés) */}
      <mesh position={[0, labelY, frameDepth / 2 + 0.012]}>
        <boxGeometry args={[labelW, CONFIG.LABEL_H, 0.02]} />
        <meshStandardMaterial color="#1c1c1c" />
      </mesh>
    </group>
  )
}

/* ---------- Pared con 2 slots + imagen de pared (banner tenue) ---------- */
function WallWithSlots({ width, height, exhibits = [], position, rotation, wallArtUrl, mountY }) {
  const half = width / 4
  const z = 0.001
  const artH = Math.max(0, height - CONFIG.WALL_ART_PADDING * 2)

  return (
    <group position={position} rotation={rotation}>
      {/* Pared base */}
      <mesh receiveShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color={ROOM.colors.wall} />
      </mesh>

      {/* Imagen de pared (decorativa) */}
      {wallArtUrl && (
        <group position={[0, 0, z]}>
          <Image
            url={wallArtUrl}
            scale={[width, artH, 1]}
            transparent
            opacity={CONFIG.WALL_ART_OPACITY}
          />
        </group>
      )}

      {/* Slot 1 (50% izquierda) */}
      {exhibits[0] && (
        <group position={[-half, mountY, z + 0.02]}>
          <Exhibit {...exhibits[0]} mountY={mountY} />
        </group>
      )}

      {/* Slot 2 (50% derecha) */}
      {exhibits[1] && (
        <group position={[half, mountY, z + 0.02]}>
          <Exhibit {...exhibits[1]} mountY={mountY} />
        </group>
      )}
    </group>
  )
}

/* ---------- Escena ---------- */
function Scene() {
  const { W, H, L, colors } = ROOM
  const mountY = CONFIG.MOUNT_Y

  const walls = useMemo(
    () => [
      {
        key: 'front',
        position: [0, H / 2, -L / 2],
        rotation: [0, 0, 0],
        width: W,
        height: H,
        exhibits: EXHIBITS.front,
        art: WALL_ART.front,
      },
      {
        key: 'back',
        position: [0, H / 2, L / 2],
        rotation: [0, Math.PI, 0],
        width: W,
        height: H,
        exhibits: EXHIBITS.back,
        art: WALL_ART.back,
      },
      {
        key: 'left',
        position: [-W / 2, H / 2, 0],
        rotation: [0, Math.PI / 2, 0],
        width: L,
        height: H,
        exhibits: EXHIBITS.left,
        art: WALL_ART.left,
      },
      {
        key: 'right',
        position: [W / 2, H / 2, 0],
        rotation: [0, -Math.PI / 2, 0],
        width: L,
        height: H,
        exhibits: EXHIBITS.right,
        art: WALL_ART.right,
      },
    ],
    [W, H, L]
  )

  return (
    <>
      <color attach="background" args={[colors.bg]} />
      <Lights />
      <Room W={W} H={H} L={L} colors={colors} />

      {walls.map(w => (
        <WallWithSlots
          key={w.key}
          width={w.width}
          height={w.height}
          exhibits={w.exhibits}
          position={w.position}
          rotation={w.rotation}
          wallArtUrl={w.art}
          mountY={mountY} // ← altura fija de montaje para toda la sala
        />
      ))}

      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.35}
        blur={2.2}
        scale={Math.max(W, L) + 4}
      />

      <OrbitControls
        enablePan={false}
        target={[0, 1.8, 0]}
        maxDistance={Math.max(W, L)}
        minDistance={3}
      />
    </>
  )
}

/* ---------- App ---------- */
export default function App() {
  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <Canvas
        shadows
        dpr={[1, 2]}
        camera={{ position: [0, 1.8, 9], fov: 60, near: 0.1, far: 150 }}
        gl={{ antialias: true, outputColorSpace: THREE.SRGBColorSpace }}
      >
        <Scene />
      </Canvas>
    </div>
  )
}
