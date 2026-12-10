'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, type ThreeElements } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Environment, Edges } from '@react-three/drei';
import * as THREE from 'three';

/*
 * Macheta 3D a bisericii parohiei, după schița din proiect: biserică în stil
 * moldovenesc — pronaos cu acoperiș mare în patru ape, naos trilobat (abside
 * laterale + altar), turlă octogonală cu două rânduri de streșini și coif
 * ascuțit, pridvor cu coloane, brâu de arcade, pereți albi.
 *
 * Progresul e real (din donații):
 *  - Temelia (beton gri) e gata.
 *  - Zidurile cresc din cărămidă, rând cu rând, pe măsură ce vin banii.
 *  - Zidurile terminate se tencuiesc alb; apoi acoperișul, turla, crucile.
 * Ce nu e încă zidit apare ca o „fantomă” transparentă a formei finale.
 */

// ── Etape (aceleași praguri ca etichetele de sub machetă) ───────────────────
export const STAGE_AT = { temelie: 18, ziduri: 55, acoperis: 75, turla: 90, cruce: 98 } as const;

const WHITE = '#f4f1ea';
const WHITE_SHADE = '#e8e3d8';
const ROOF = '#47484b';
const ROOF_EDGE = '#26282b';
const CONCRETE = '#dcd8cc'; // beton turnat, deschis ca să se vadă că e gata
const WOOD = '#6b4426';
const GLASS = '#3d4a5c';
const IRON = '#2b2b2b';

// Dimensiuni (unități de machetă)
const Y0 = 0.16; // înălțimea temeliei
const H = 1.25; // înălțimea zidurilor
const TOP = Y0 + H;
const GROUP_Y = -1.05;
const SCALE = 0.85;
const TX = 0.4; // centrul naosului / turlei pe axa est-vest

// ── Texturi desenate în cod (fără fișiere de descărcat) ─────────────────────
function makeBrickTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#cdbfa8'; // mortar
  g.fillRect(0, 0, 256, 128);
  const rows = 8,
    bw = 32,
    bh = 128 / rows;
  const tones = ['#9c4f2e', '#a85a35', '#8f4527', '#b0623b', '#964a2c'];
  for (let r = 0; r < rows; r++) {
    const off = r % 2 ? bw / 2 : 0;
    for (let x = -bw; x < 256 + bw; x += bw) {
      g.fillStyle = tones[(r * 7 + Math.round(x / bw) * 3) % tones.length];
      g.fillRect(x + off + 1.5, r * bh + 1.5, bw - 3, bh - 3);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Arcade oarbe înalte (pe abside), ca în schiță. */
function makeArchTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = WHITE;
  g.fillRect(0, 0, 128, 256);
  g.strokeStyle = 'rgba(70,70,70,0.55)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(18, 250);
  g.lineTo(18, 70);
  g.arc(64, 70, 46, Math.PI, 0);
  g.lineTo(110, 250);
  g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Brâul de arcade mici de sub streașină. */
function makeFriezeTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 32;
  const g = c.getContext('2d')!;
  g.fillStyle = WHITE;
  g.fillRect(0, 0, 64, 32);
  g.strokeStyle = 'rgba(60,60,60,0.6)';
  g.lineWidth = 2;
  for (const cx of [16, 48]) {
    g.beginPath();
    g.moveTo(cx - 11, 30);
    g.lineTo(cx - 11, 14);
    g.arc(cx, 14, 11, Math.PI, 0);
    g.lineTo(cx + 11, 30);
    g.stroke();
  }
  g.fillStyle = 'rgba(60,60,60,0.5)';
  g.fillRect(0, 0, 64, 2);
  g.fillRect(0, 30, 64, 2);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// ── Piese ───────────────────────────────────────────────────────────────────
function Ghost({ color = WHITE_SHADE }: { color?: string }) {
  return <meshStandardMaterial color={color} transparent opacity={0.05} depthWrite={false} roughness={1} />;
}

/** Conturul piesei, ca liniile din schița de arhitect. Plin = construit, palid = urmează. */
function Outline({ built }: { built: boolean }) {
  return (
    <Edges threshold={28}>
      <lineBasicMaterial
        color={built ? '#1c1c1c' : '#6e5a40'}
        transparent
        opacity={built ? 0.8 : 0.42}
        depthWrite={false}
      />
    </Edges>
  );
}

/** O piesă care e fie construită (solidă), fie „fantomă”. */
type PartProps = ThreeElements['mesh'] & {
  built: boolean;
  color: string;
  roughness?: number;
  metalness?: number;
  ghostColor?: string;
};

function Part({ built, color, roughness = 0.9, metalness = 0, ghostColor, children, ...props }: PartProps) {
  return (
    <mesh castShadow={built} receiveShadow {...props}>
      {children}
      <Outline built={built} />
      {built ? (
        <meshStandardMaterial
          color={color}
          roughness={roughness}
          metalness={metalness}
          envMapIntensity={color === ROOF || color === ROOF_EDGE ? 0.35 : 1}
        />
      ) : (
        <Ghost color={ghostColor} />
      )}
    </mesh>
  );
}

/** Acoperiș „clopot” moldovenesc (streașină largă, vârf ascuțit), fațetat. */
function bellRoof(r: number, h: number, segs = 8) {
  const pts = [
    [r, 0],
    [r * 0.93, h * 0.05],
    [r * 0.62, h * 0.32],
    [r * 0.36, h * 0.62],
    [r * 0.14, h * 0.9],
    [0, h],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  return new THREE.LatheGeometry(pts, segs);
}

/** Acoperiș în patru ape, cu streașină. */
function hipRoof(a: number, b: number, h: number, ridge: number) {
  const v = [
    [-a, 0, -b],
    [a, 0, -b],
    [a, 0, b],
    [-a, 0, b], // bază
    [-ridge, h, 0],
    [ridge, h, 0], // coamă
  ];
  const idx = [
    0,
    4,
    1,
    1,
    4,
    5, // nord
    3,
    2,
    4,
    2,
    5,
    4, // sud
    0,
    3,
    4, // vest
    1,
    5,
    2, // est
    0,
    1,
    2,
    0,
    2,
    3, // dedesubt
  ];
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v.flat(), 3));
  geo.setIndex(idx);
  const g2 = geo.toNonIndexed();
  g2.computeVertexNormals();
  return g2;
}

/** Cruce subțire, de fier, ca în schiță. */
function Cross({ built, position, s = 1 }: { built: boolean; position: [number, number, number]; s?: number }) {
  return (
    <group position={position} scale={s}>
      <Part built={built} color={IRON} metalness={0.4} roughness={0.5} ghostColor="#888">
        <boxGeometry args={[0.035, 0.7, 0.035]} />
      </Part>
      <Part built={built} color={IRON} metalness={0.4} roughness={0.5} ghostColor="#888" position={[0, 0.16, 0]}>
        <boxGeometry args={[0.26, 0.035, 0.035]} />
      </Part>
    </group>
  );
}

// Zidurile, ca listă de volume (pronaos/naos + abside).
type WallSpec =
  | { kind: 'box'; size: [number, number]; pos: [number, number] } // [lungime x, lățime z], centru [x,z]
  | { kind: 'cyl'; r: number; pos: [number, number]; theta: number; apse?: boolean }; // semicerc spre exterior

type CylWall = Extract<WallSpec, { kind: 'cyl' }>;

const WALLS: WallSpec[] = [
  { kind: 'box', size: [3.2, 1.9], pos: [-0.6, 0] }, // pronaos + naos
  { kind: 'cyl', r: 0.62, pos: [TX, 0.95], theta: -Math.PI / 2, apse: true }, // absida de sud
  { kind: 'cyl', r: 0.62, pos: [TX, -0.95], theta: Math.PI / 2, apse: true }, // absida de nord
  { kind: 'cyl', r: 0.8, pos: [1.0, 0], theta: 0, apse: true }, // altarul (est)
];

function WallGeo({ w, height }: { w: WallSpec; height: number }) {
  return w.kind === 'box' ? (
    <boxGeometry args={[w.size[0], height, w.size[1]]} />
  ) : (
    <cylinderGeometry args={[w.r, w.r, height, 20, 1, true, w.theta, Math.PI]} />
  );
}

/** Zid de cărămidă „gol” (fără podea/capac), tăiat la înălțimea reală. */
function BrickShell({ w, map, clip }: { w: WallSpec; map: THREE.Texture; clip: THREE.Plane }) {
  const mat = (
    <meshStandardMaterial map={map} roughness={0.95} side={THREE.DoubleSide} clippingPlanes={[clip]} clipShadows />
  );
  if (w.kind === 'cyl')
    return (
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[w.r, w.r, H, 20, 1, true, w.theta, Math.PI]} />
        {mat}
      </mesh>
    );
  const [L, W] = w.size;
  const T = 0.1; // grosimea zidului
  const slabs: [number, number, number, number][] = [
    [0, W / 2 - T / 2, L, T],
    [0, -W / 2 + T / 2, L, T],
    [L / 2 - T / 2, 0, T, W],
    [-L / 2 + T / 2, 0, T, W],
  ];
  return (
    <>
      {slabs.map(([x, z, sx, sz], i) => (
        <mesh key={i} position={[x, 0, z]} castShadow receiveShadow>
          <boxGeometry args={[sx, H, sz]} />
          {mat}
        </mesh>
      ))}
    </>
  );
}

/**
 * Zidurile: partea zidită (cărămidă, tăiată la înălțimea reală), plus fantoma
 * întregului zid. Când sunt gata (frac = 1), pereții devin albi, tencuiți.
 */
function Walls({ frac, finished, clip }: { frac: number; finished: boolean; clip: THREE.Plane }) {
  const brick = useMemo(makeBrickTexture, []);
  const arch = useMemo(makeArchTexture, []);
  const frieze = useMemo(makeFriezeTexture, []);
  const brickBox = useMemo(() => {
    const t = brick.clone();
    t.repeat.set(5, 3);
    t.needsUpdate = true;
    return t;
  }, [brick]);
  const brickCyl = useMemo(() => {
    const t = brick.clone();
    t.repeat.set(4, 3);
    t.needsUpdate = true;
    return t;
  }, [brick]);
  const archCyl = useMemo(() => {
    const t = arch.clone();
    t.repeat.set(5, 1);
    t.needsUpdate = true;
    return t;
  }, [arch]);
  const friezeT = useMemo(() => {
    const t = frieze.clone();
    t.repeat.set(16, 1);
    t.needsUpdate = true;
    return t;
  }, [frieze]);

  return (
    <group>
      {WALLS.map((w, i) => (
        <group key={i} position={[w.pos[0], Y0 + H / 2, w.pos[1]]}>
          {finished ? (
            <mesh castShadow receiveShadow>
              <WallGeo w={w} height={H} />
              <Outline built />
              {w.kind === 'cyl' ? (
                <meshStandardMaterial map={archCyl} roughness={0.85} />
              ) : (
                <meshStandardMaterial color={WHITE} roughness={0.85} />
              )}
            </mesh>
          ) : (
            <>
              {frac > 0 && <BrickShell w={w} map={w.kind === 'cyl' ? brickCyl : brickBox} clip={clip} />}
              <mesh>
                <WallGeo w={w} height={H} />
                <Outline built={false} />
                <Ghost />
              </mesh>
            </>
          )}
        </group>
      ))}

      {/* brâul de arcade de sub streașină + ferestrele + ușa (doar la ziduri gata) */}
      {finished && (
        <>
          {WALLS.map((w, i) => (
            <mesh key={`f${i}`} position={[w.pos[0], TOP - 0.11, w.pos[1]]}>
              {w.kind === 'box' ? (
                <boxGeometry args={[w.size[0] + 0.02, 0.16, w.size[1] + 0.02]} />
              ) : (
                <cylinderGeometry args={[w.r + 0.01, w.r + 0.01, 0.16, 20, 1, true, w.theta, Math.PI]} />
              )}
              <meshStandardMaterial map={friezeT} roughness={0.85} />
            </mesh>
          ))}
          {/* ferestre înguste pe laturile lungi ale pronaosului */}
          {[-1.8, -1.2].flatMap((x) =>
            [0.951, -0.951].map((z) => (
              <mesh key={`w${x}${z}`} position={[x, Y0 + 0.72, z]}>
                <boxGeometry args={[0.13, 0.42, 0.02]} />
                <meshStandardMaterial color={GLASS} roughness={0.4} />
              </mesh>
            )),
          )}
          {/* ferestre în abside */}
          {[
            [1.8, 0, Math.PI / 2],
            [TX, 1.57, 0],
            [TX, -1.57, 0],
          ].map(([x, z, ry], i) => (
            <mesh key={`aw${i}`} position={[x, Y0 + 0.7, z]} rotation={[0, ry, 0]}>
              <boxGeometry args={[0.12, 0.4, 0.03]} />
              <meshStandardMaterial color={GLASS} roughness={0.4} />
            </mesh>
          ))}
          {/* ușa de sub pridvor (latura de sud) */}
          <mesh position={[-1.6, Y0 + 0.36, 0.955]}>
            <boxGeometry args={[0.32, 0.72, 0.02]} />
            <meshStandardMaterial color={WOOD} roughness={0.8} />
          </mesh>
          {/* ușița din altar */}
          <mesh position={[1.42, Y0 + 0.28, 0.6]} rotation={[0, 0.9, 0]}>
            <boxGeometry args={[0.18, 0.56, 0.02]} />
            <meshStandardMaterial color={WOOD} roughness={0.8} />
          </mesh>
        </>
      )}
    </group>
  );
}

/** Turla: bază octogonală, două rânduri de streșini, tambur cu ferestre, coif. */
function Tower({ tower, cross }: { tower: boolean; cross: boolean }) {
  const skirt1 = useMemo(() => bellRoof(1.0, 0.4, 8), []);
  const skirt2 = useMemo(() => bellRoof(0.8, 0.34, 8), []);
  const cap = useMemo(() => bellRoof(0.62, 1.3, 8), []);
  const y1 = TOP + 0.5; // vârful bazei
  return (
    <group position={[TX, 0, 0]}>
      {/* baza turlei, pe naos */}
      <Part built={tower} color={WHITE} position={[0, TOP + 0.25, 0]}>
        <cylinderGeometry args={[0.62, 0.62, 0.5, 8]} />
      </Part>
      <Part built={tower} color={ROOF} roughness={0.7} ghostColor={ROOF} position={[0, y1, 0]} geometry={skirt1} />
      <Part built={tower} color={WHITE} position={[0, y1 + 0.36, 0]}>
        <cylinderGeometry args={[0.5, 0.5, 0.5, 8]} />
      </Part>
      <Part
        built={tower}
        color={ROOF}
        roughness={0.7}
        ghostColor={ROOF}
        position={[0, y1 + 0.6, 0]}
        geometry={skirt2}
      />
      {/* tamburul înalt cu ferestre */}
      <Part built={tower} color={WHITE} position={[0, y1 + 1.24, 0]}>
        <cylinderGeometry args={[0.42, 0.42, 1.16, 8]} />
      </Part>
      {tower &&
        Array.from({ length: 8 }, (_, i) => {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          const r = 0.4;
          return (
            <mesh key={i} position={[Math.sin(a) * r, y1 + 1.3, Math.cos(a) * r]} rotation={[0, a, 0]}>
              <boxGeometry args={[0.09, 0.42, 0.02]} />
              <meshStandardMaterial color={GLASS} roughness={0.4} />
            </mesh>
          );
        })}
      <Part built={tower} color={WHITE_SHADE} position={[0, y1 + 1.84, 0]}>
        <cylinderGeometry args={[0.47, 0.47, 0.06, 8]} />
      </Part>
      <Part built={tower} color={ROOF} roughness={0.7} ghostColor={ROOF} position={[0, y1 + 1.86, 0]} geometry={cap} />
      <Cross built={cross} position={[0, y1 + 3.42, 0]} s={1.2} />
    </group>
  );
}

/** Cărămizile donatorului care cad și se așază pe zid. */
type Drop = { id: number; x: number; z: number; ry: number; y: number; delay: number };

function FallingBricks({ drops, startAt, onLand }: { drops: Drop[]; startAt: number; onLand?: () => void }) {
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const landed = useRef<Set<number>>(new Set());
  const brick = useMemo(() => new THREE.MeshStandardMaterial({ color: '#b4623a', roughness: 0.9 }), []);
  useEffect(() => {
    landed.current = new Set();
  }, [startAt]);
  useFrame(({ clock }) => {
    const now = clock.getElapsedTime();
    drops.forEach((d, i) => {
      const m = refs.current[i];
      if (!m) return;
      const t = (now - startAt - d.delay) / 0.55; // 0..1 cădere
      if (t < 0) {
        m.visible = false;
        return;
      }
      m.visible = true;
      const k = Math.min(1, t);
      m.position.y = d.y + (1 - k * k) * 2.4;
      m.rotation.x = (1 - k) * 1.6;
      if (k >= 1 && !landed.current.has(d.id)) {
        landed.current.add(d.id);
        onLand?.();
      }
    });
  });
  return (
    <group>
      {drops.map((d, i) => (
        <mesh
          key={d.id}
          ref={(el) => {
            refs.current[i] = el;
          }}
          position={[d.x, d.y + 2.4, d.z]}
          rotation={[0, d.ry, 0]}
          material={brick}
          castShadow
          visible={false}
        >
          <boxGeometry args={[0.24, 0.1, 0.12]} />
        </mesh>
      ))}
    </group>
  );
}

function Church({
  percent,
  hasDonations,
  dropCount,
  dropKey,
  onBrickLand,
}: {
  percent: number;
  hasDonations: boolean;
  dropCount: number;
  dropKey: number;
  onBrickLand?: () => void;
}) {
  const g = useRef<THREE.Group>(null);
  const p = Math.max(0, Math.min(100, percent));
  const built = (at: number) => p >= at;

  // Cât din ziduri e ridicat (0..1). Dacă există donații, se vede măcar primul
  // rând de cărămizi pe temelie.
  const rawFrac = (p - STAGE_AT.temelie) / (STAGE_AT.ziduri - STAGE_AT.temelie);
  const frac = Math.max(hasDonations ? 0.07 : 0, Math.min(1, rawFrac));
  const finished = rawFrac >= 1;
  const wallTop = Y0 + frac * H;

  // Planul care „taie” zidul de cărămidă la înălțimea reală (coordonate lume).
  const clip = useMemo(() => new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), []);
  clip.constant = GROUP_Y + SCALE * wallTop;

  const hip = useMemo(() => hipRoof(1.32, 1.24, 1.5, 0.42), []);
  const apseRoof = useMemo(() => bellRoof(0.82, 1.15, 12), []);
  const altarRoof = useMemo(() => bellRoof(1.0, 0.85, 12), []);
  const naosRoof = useMemo(() => bellRoof(1.15, 0.55, 8), []);
  const porchRoof = useMemo(() => bellRoof(0.62, 0.55, 4), []);

  // Pozițiile cărămizilor donatorului, pe coama zidului (perimetrul pronaosului).
  const [startAt, setStartAt] = useState(-100);
  const drops = useMemo<Drop[]>(() => {
    const n = Math.max(0, Math.min(36, dropCount));
    const out: Drop[] = [];
    const per = 2 * (3.2 + 1.9);
    for (let i = 0; i < n; i++) {
      const s = ((i * 0.37 + 0.11) % 1) * per;
      let x = -2.2,
        z = -0.95,
        ry = 0;
      if (s < 3.2) {
        x = -2.2 + s;
        z = 0.95;
        ry = 0;
      } else if (s < 5.1) {
        x = 1.0 - 0.05;
        z = 0.95 - (s - 3.2);
        ry = Math.PI / 2;
      } else if (s < 8.3) {
        x = 1.0 - (s - 5.1);
        z = -0.95;
        ry = 0;
      } else {
        x = -2.2 + 0.05;
        z = -0.95 + (s - 8.3);
        ry = Math.PI / 2;
      }
      const zz = z > 0 ? z - 0.05 : z + 0.05;
      out.push({ id: dropKey * 1000 + i, x, z: zz, ry, y: wallTop + 0.05 + Math.floor(i / 12) * 0.1, delay: i * 0.14 });
    }
    return out;
  }, [dropCount, dropKey, wallTop]);

  useFrame(({ clock }, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.2;
    if (dropKey > 0 && startAt < 0) setStartAt(clock.getElapsedTime() + 0.3);
  });
  useEffect(() => {
    setStartAt(-100);
  }, [dropKey]);

  const roofs = built(STAGE_AT.acoperis);
  const tower = built(STAGE_AT.turla);
  const cross = built(STAGE_AT.cruce);

  return (
    <group ref={g} position={[0, GROUP_Y, 0]} scale={SCALE}>
      {/* teren */}
      <mesh receiveShadow position={[0, -0.12, 0]}>
        <cylinderGeometry args={[3.6, 3.8, 0.22, 56]} />
        <meshStandardMaterial color="#cdbd98" roughness={1} />
      </mesh>
      <mesh receiveShadow position={[-0.4, 0.0, 0]}>
        <boxGeometry args={[4.6, 0.04, 3.9]} />
        <meshStandardMaterial color="#7d8852" roughness={1} />
      </mesh>

      {/* temelia — beton, gata */}
      <group>
        <Part built={built(STAGE_AT.temelie)} color={CONCRETE} position={[-0.6, Y0 / 2, 0]}>
          <boxGeometry args={[3.35, Y0, 2.05]} />
        </Part>
        {WALLS.filter((w): w is CylWall => w.kind === 'cyl').map((w, i) => (
          <Part key={i} built={built(STAGE_AT.temelie)} color={CONCRETE} position={[w.pos[0], Y0 / 2, w.pos[1]]}>
            <cylinderGeometry args={[w.r + 0.07, w.r + 0.07, Y0, 20, 1, false, w.theta, Math.PI]} />
          </Part>
        ))}
      </group>

      <Walls frac={frac} finished={finished} clip={clip} />

      {/* acoperișurile */}
      <Part built={roofs} color={ROOF} roughness={0.7} ghostColor={ROOF} position={[-1.2, TOP, 0]} geometry={hip} />
      <Part
        built={roofs}
        color={ROOF}
        roughness={0.7}
        ghostColor={ROOF}
        position={[TX, TOP, 0.95]}
        geometry={apseRoof}
      />
      <Part
        built={roofs}
        color={ROOF}
        roughness={0.7}
        ghostColor={ROOF}
        position={[TX, TOP, -0.95]}
        geometry={apseRoof}
      />
      <Part
        built={roofs}
        color={ROOF}
        roughness={0.7}
        ghostColor={ROOF}
        position={[1.05, TOP, 0]}
        geometry={altarRoof}
      />
      <Part
        built={roofs}
        color={ROOF_EDGE}
        roughness={0.7}
        ghostColor={ROOF}
        position={[TX - 0.05, TOP, 0]}
        geometry={naosRoof}
      />

      {/* pridvorul cu coloane (latura de sud) */}
      <group position={[-1.6, 0, 1.38]}>
        {[
          [-0.3, -0.25],
          [0.3, -0.25],
          [-0.3, 0.25],
          [0.3, 0.25],
        ].map(([x, z], i) => (
          <Part key={i} built={finished} color={WHITE} position={[x, Y0 + 0.4, z]}>
            <cylinderGeometry args={[0.045, 0.05, 0.8, 10]} />
          </Part>
        ))}
        <Part built={built(STAGE_AT.temelie)} color={CONCRETE} position={[0, Y0 / 2, 0]}>
          <boxGeometry args={[0.8, Y0, 0.7]} />
        </Part>
        <Part
          built={roofs}
          color={ROOF}
          roughness={0.7}
          ghostColor={ROOF}
          position={[0, Y0 + 0.8, 0]}
          rotation={[0, Math.PI / 4, 0]}
          geometry={porchRoof}
        />
      </group>

      <Tower tower={tower} cross={cross} />

      {/* crucile: pe coama pronaosului și pe turlele absidelor */}
      <Cross built={cross} position={[-1.62, TOP + 1.5 + 0.3, 0]} />
      <Cross built={cross} position={[-0.78, TOP + 1.5 + 0.3, 0]} />
      <Cross built={cross} position={[TX, TOP + 1.15 + 0.3, 0.95]} />
      <Cross built={cross} position={[TX, TOP + 1.15 + 0.3, -0.95]} />

      {dropCount > 0 && dropKey > 0 && <FallingBricks drops={drops} startAt={startAt} onLand={onBrickLand} />}
    </group>
  );
}

export default function Church3D({
  percent = 0,
  hasDonations = false,
  dropCount = 0,
  dropKey = 0,
  onBrickLand,
}: {
  percent?: number;
  hasDonations?: boolean;
  /** câte cărămizi ale donatorului să cadă pe zid */
  dropCount?: number;
  /** se schimbă la fiecare apăsare pe „Pune-ți cărămizile” */
  dropKey?: number;
  onBrickLand?: () => void;
}) {
  // Performanță: desenăm doar cât macheta e pe ecran, iar pe telefon fără
  // umbre și la rezoluție mai mică (altfel telefoanele slabe se blochează).
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [light, setLight] = useState(false);
  useEffect(() => {
    setLight(window.matchMedia('(max-width: 768px), (pointer: coarse)').matches);
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className="relative w-full" style={{ height: 'min(68vh, 440px)' }}>
      <Canvas
        shadows={!light}
        frameloop={visible ? 'always' : 'never'}
        camera={{ position: [6.4, 3.8, 6.8], fov: 40 }}
        dpr={light ? [1, 1.5] : [1, 2]}
        gl={{ antialias: !light, powerPreference: 'low-power' }}
        onCreated={({ gl }) => {
          gl.localClippingEnabled = true;
        }}
      >
        <color attach="background" args={['#f7edd9']} />
        <fog attach="fog" args={['#f7edd9', 12, 24]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[6, 10, 5]} intensity={1.5} castShadow={!light} shadow-mapSize={[1024, 1024]} />
        <directionalLight position={[-6, 4, -4]} intensity={0.4} color="#ffe9c4" />
        <Church
          percent={percent}
          hasDonations={hasDonations}
          dropCount={dropCount}
          dropKey={dropKey}
          onBrickLand={onBrickLand}
        />
        <ContactShadows
          frames={light ? 1 : Infinity}
          resolution={light ? 256 : 512}
          position={[0, -1.2, 0]}
          opacity={0.35}
          scale={14}
          blur={2.6}
          far={6}
        />
        <Environment files="/3d/venice_sunset_1k.hdr" />
        <OrbitControls
          target={[0, 0.95, 0]}
          enablePan={false}
          enableZoom={false}
          minPolarAngle={Math.PI / 4.5}
          maxPolarAngle={Math.PI / 2.05}
        />
      </Canvas>
    </div>
  );
}
