import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls, useTexture } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { FRAME, spanInches, type Plan } from "@/lib/neueklasse";
import { slots } from "@/lib/assembly";

const WOOD = "#e4c89a";
const PLY = "#f0d7ae";
const POST = "#6a4630";
const STEEL = "#9aa0a4";
const ZINC = "#c5cacd";

export function HouseScene({
  plan,
  reveal,
  selected,
  onPick,
  lift = 100,
  showFigure = false,
  inside = false,
}: {
  plan: Plan;
  reveal?: number;
  selected?: { side: number; bay: number };
  onPick?: (side: number, bay: number) => void;
  lift?: number;
  showFigure?: boolean;
  inside?: boolean;
}) {
  const front = plan.walls[0]?.length ?? 1;
  const sides = plan.walls[1]?.length ?? 0;
  const spanX = spanInches(front);
  const spanZ = sides ? spanInches(sides) : FRAME.width;
  const dist = Math.max(spanX, spanZ, 140);

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [dist * 1.2, dist * 0.7, dist * 1.45], fov: 34, near: 0.5, far: 8000 }}
      style={{ height: "78svh", minHeight: 560, background: "#f5f5f7" }}
    >
      <color attach="background" args={["#f5f5f7"]} />
      <hemisphereLight args={["#ffffff", "#d9d4cc", 0.9]} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[160, 280, 180]} intensity={1.35} />
      <Suspense fallback={null}>
        <Rig inside={inside} dist={dist} />
        <group position={[0, ((lift - 100) / 100) * 36, 0]}>
          <House plan={plan} reveal={reveal} selected={selected} onPick={onPick} showFigure={showFigure} spanX={spanX} spanZ={spanZ} />
        </group>
        <ContactShadows position={[0, 0.02, 0]} opacity={0.22} scale={dist * 2.4} blur={2.4} far={240} />
      </Suspense>
    </Canvas>
  );
}

function Rig({ inside, dist }: { inside: boolean; dist: number }) {
  const controls = useRef<{ target: THREE.Vector3; object: THREE.Camera; update: () => void }>(null);
  const { camera } = useThree();
  useEffect(() => {
    const rig = controls.current;
    if (!rig) return;
    if (inside) {
      camera.position.set(0, 62, 10);
      rig.target.set(0, 58, spanTarget(dist));
    } else {
      camera.position.set(dist * 1.2, dist * 0.7, dist * 1.45);
      rig.target.set(0, 64, 0);
    }
    rig.update();
  }, [inside, dist, camera]);
  return (
    <OrbitControls
      ref={controls as never}
      enablePan={false}
      maxPolarAngle={Math.PI / 2.04}
      minDistance={inside ? 10 : 30}
      maxDistance={dist * 3}
    />
  );
}

function spanTarget(dist: number) {
  return Math.min(80, dist * 0.25);
}

function House({
  plan, reveal, selected, onPick, showFigure, spanX, spanZ,
}: {
  plan: Plan;
  reveal?: number;
  selected?: { side: number; bay: number };
  onPick?: (side: number, bay: number) => void;
  showFigure: boolean;
  spanX: number;
  spanZ: number;
}) {
  const order = useMemo(() => slots(plan), [plan]);
  const maps = useFaces();
  const visible = new Set((reveal == null ? order : order.slice(0, reveal)).map((slot) => slot.id));
  const wallTop = FRAME.lower + (plan.upper ? FRAME.upper : 0);
  const closed = plan.walls.length >= 4 && (plan.walls[1]?.length ?? 0) > 0;
  const front = plan.walls[0]?.length ?? 1;
  const sideCount = Math.max(plan.walls[1]?.length ?? 0, 1);

  return (
    <group>
      {plan.floor === "slab" ? (
        <mesh position={[0, -2, 0]} receiveShadow>
          <boxGeometry args={[spanX + 16, 4, spanZ + 16]} />
          <meshStandardMaterial color="#d4cfc6" roughness={0.92} />
        </mesh>
      ) : (
        <FloorGrid front={front} sides={sideCount} spanX={spanX} spanZ={spanZ} visible={visible} ply={maps.FL} edge={maps.EDGE} />
      )}
      {plan.walls.map((row, side) =>
        row.map((kind, bay) =>
          visible.has(`lo-${side}-${bay}`) ? (
            <Cassette
              key={`lo-${side}-${bay}`}
              width={FRAME.width - 0.2}
              height={FRAME.lower}
              depth={FRAME.depth}
              face={(["SO", "GL", "DR", "SV"] as const)[kind] ?? "SO"}
              maps={maps}
              position={seat(side, bay, row.length, spanX, spanZ, FRAME.width, FRAME.depth, plan.walls.length, FRAME.lower / 2)}
              selected={selected?.side === side && selected.bay === bay}
              onClick={() => onPick?.(side, bay)}
            />
          ) : null,
        ),
      )}
      {plan.upper
        ? plan.walls.map((row, side) =>
            row.map((_, bay) =>
              visible.has(`up-${side}-${bay}`) ? (
                <Cassette
                  key={`up-${side}-${bay}`}
                  width={FRAME.width - 0.2}
                  height={FRAME.upper}
                  depth={FRAME.depth}
                  face="UP"
                  maps={maps}
                  position={seat(side, bay, row.length, spanX, spanZ, FRAME.width, FRAME.depth, plan.walls.length, FRAME.lower + FRAME.upper / 2)}
                />
              ) : null,
            ),
          )
        : null}
      {closed
        ? [0, 1, 2, 3].map((corner) =>
            visible.has(`post-${corner}`) ? (
              <mesh
                key={corner}
                position={[
                  (corner === 1 || corner === 2 ? 1 : -1) * (spanX / 2 + 3),
                  wallTop / 2,
                  (corner === 0 || corner === 1 ? 1 : -1) * (spanZ / 2 + 3),
                ]}
                castShadow
              >
                <boxGeometry args={[6, wallTop, 6]} />
                <meshStandardMaterial color={plan.corner === "angle" ? STEEL : POST} roughness={0.6} metalness={plan.corner === "angle" ? 0.45 : 0} />
              </mesh>
            ) : null,
          )
        : null}
      {order.some((slot) => slot.role === "roof" && visible.has(slot.id)) ? (
        <Roof spanX={spanX} spanZ={spanZ} wallTop={wallTop} zinc={maps.RF} />
      ) : null}
      {closed ? <Person x={0} /> : null}
      {showFigure && front === 1 && !closed ? <Person x={FRAME.width / 2 + 18} /> : null}
    </group>
  );
}

function seat(side: number, bay: number, count: number, spanX: number, spanZ: number, width: number, depth: number, walls: number, y: number) {
  const along = (bay + 0.5 - count / 2) * width;
  if (walls < 4) return { x: along, y, z: 0, rot: 0 };
  if (side === 1) return { x: spanX / 2 + depth / 2, y, z: -along, rot: Math.PI / 2 };
  if (side === 2) return { x: -along, y, z: -spanZ / 2 - depth / 2, rot: Math.PI };
  if (side === 3) return { x: -spanX / 2 - depth / 2, y, z: along, rot: -Math.PI / 2 };
  return { x: along, y, z: spanZ / 2 + depth / 2, rot: 0 };
}

type FaceMap = Record<"SO" | "GL" | "DR" | "SV" | "UP" | "FL" | "RF" | "EDGE", THREE.Texture>;

function useFaces(): FaceMap {
  const maps = useTexture({
    SO: "/photos/product/face-so.jpg",
    GL: "/photos/product/face-gl.jpg",
    DR: "/photos/product/face-dr.jpg",
    SV: "/photos/product/face-so.jpg",
    UP: "/photos/product/face-up.jpg",
    FL: "/photos/product/face-fl.jpg",
    RF: "/photos/product/face-rf.jpg",
    EDGE: "/photos/product/face-edge.jpg",
  });
  Object.values(maps).forEach((tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
  });
  maps.EDGE.wrapS = maps.EDGE.wrapT = THREE.RepeatWrapping;
  maps.FL.wrapS = maps.FL.wrapT = THREE.RepeatWrapping;
  maps.RF.wrapS = maps.RF.wrapT = THREE.RepeatWrapping;
  return maps;
}

function Cassette({
  width, height, depth, face, maps, position, selected, onClick,
}: {
  width: number;
  height: number;
  depth: number;
  face: "SO" | "GL" | "DR" | "SV" | "UP";
  maps: FaceMap;
  position: { x: number; y: number; z: number; rot: number };
  selected?: boolean;
  onClick?: () => void;
}) {
  return (
    <group
      position={[position.x, position.y, position.z]}
      rotation={[0, position.rot, 0]}
      onClick={(event) => {
        event.stopPropagation();
        onClick?.();
      }}
    >
      <mesh castShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial attach="material-0" map={maps.EDGE} roughness={0.62} />
        <meshStandardMaterial attach="material-1" map={maps.EDGE} roughness={0.62} />
        <meshStandardMaterial attach="material-2" map={maps.EDGE} roughness={0.62} />
        <meshStandardMaterial attach="material-3" map={maps.EDGE} roughness={0.62} />
        <meshStandardMaterial attach="material-4" map={maps[face]} roughness={0.5} />
        <meshStandardMaterial attach="material-5" map={maps.EDGE} roughness={0.75} />
      </mesh>
      <Bolts width={width} height={height} />
      {selected ? (
        <mesh position={[0, height / 2 + 4, 0]}>
          <sphereGeometry args={[1.6, 12, 12]} />
          <meshBasicMaterial color="#1d1d1f" />
        </mesh>
      ) : null}
    </group>
  );
}

function Frame({ width, height, depth, thickness }: { width: number; height: number; depth: number; thickness: number }) {
  const rail = width - thickness * 2;
  return (
    <group>
      <Bar args={[thickness, height, depth]} position={[-(width - thickness) / 2, 0, 0]} />
      <Bar args={[thickness, height, depth]} position={[(width - thickness) / 2, 0, 0]} />
      <Bar args={[rail, thickness, depth]} position={[0, (height - thickness) / 2, 0]} />
      <Bar args={[rail, thickness, depth]} position={[0, -(height - thickness) / 2, 0]} />
    </group>
  );
}

function Bar({ args, position }: { args: [number, number, number]; position: [number, number, number] }) {
  return (
    <mesh position={position} castShadow>
      <boxGeometry args={args} />
      <meshStandardMaterial color={WOOD} roughness={0.68} />
    </mesh>
  );
}

function Bolts({ width, height }: { width: number; height: number }) {
  const spots = [-0.22, 0.22];
  return (
    <group>
      {[-1, 1].map((side) =>
        spots.map((spot) => (
          <mesh key={`${side}-${spot}`} position={[side * (width / 2 + 0.15), spot * height, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.38, 0.38, 0.45, 10]} />
            <meshStandardMaterial color="#d5d8dc" metalness={0.8} roughness={0.25} />
          </mesh>
        )),
      )}
    </group>
  );
}

function Louvres({ width, height, depth }: { width: number; height: number; depth: number }) {
  return (
    <group>
      {Array.from({ length: 5 }, (_, index) => (
        <mesh key={index} position={[0, (index - 2) * (height / 6), depth / 2 - 0.4]}>
          <boxGeometry args={[width - 1, 1.2, 0.25]} />
          <meshStandardMaterial color="#d5e4ea" transparent opacity={0.55} roughness={0.05} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
}

function DoorLeaf({ width, height, depth }: { width: number; height: number; depth: number }) {
  return (
    <group>
      <mesh position={[0, 0, depth / 2 - 0.7]} castShadow>
        <boxGeometry args={[width - 1.2, height - 1.2, 1.1]} />
        <meshStandardMaterial color="#e7d3b0" roughness={0.7} />
      </mesh>
      {[0.28, -0.12].map((spot) => (
        <mesh key={spot} position={[width / 2 - 0.2, spot * height, depth / 2 - 0.15]}>
          <boxGeometry args={[0.35, 3.2, 0.5]} />
          <meshStandardMaterial color="#4a4e52" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function FloorGrid({ front, sides, spanX, spanZ, visible, ply, edge }: { front: number; sides: number; spanX: number; spanZ: number; visible: Set<string>; ply: THREE.Texture; edge: THREE.Texture }) {
  const cellW = spanX / front;
  const cellD = spanZ / sides;
  const cells = [];
  let bay = 0;
  for (let z = 0; z < sides; z += 1) {
    for (let x = 0; x < front; x += 1) {
      const id = `fl-${bay}`;
      if (visible.has(id)) {
        cells.push(
          <mesh key={id} position={[-spanX / 2 + cellW * (x + 0.5), 0.45, spanZ / 2 - cellD * (z + 0.5)]} receiveShadow>
            <boxGeometry args={[cellW - 0.35, 0.9, cellD - 0.35]} />
            <meshStandardMaterial attach="material-0" map={edge} roughness={0.7} />
            <meshStandardMaterial attach="material-1" map={edge} roughness={0.7} />
            <meshStandardMaterial attach="material-2" map={ply} roughness={0.55} />
            <meshStandardMaterial attach="material-3" map={edge} roughness={0.7} />
            <meshStandardMaterial attach="material-4" map={edge} roughness={0.7} />
            <meshStandardMaterial attach="material-5" map={edge} roughness={0.7} />
          </mesh>,
        );
      }
      bay += 1;
    }
  }
  return <group>{cells}</group>;
}

function Roof({ spanX, spanZ, wallTop, zinc }: { spanX: number; spanZ: number; wallTop: number; zinc: THREE.Texture }) {
  const rise = spanZ * 0.22;
  const overhang = 12;
  const back = -spanZ / 2 - 6;
  const front = spanZ / 2 + overhang;
  const half = spanX / 2;
  const metal = useMemo(() => {
    const map = zinc.clone();
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(Math.max(1, spanX / 70), Math.max(1, spanZ / 48));
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  }, [zinc, spanX, spanZ]);
  const deck = useMemo(() => sheet(half + overhang, back, front, rise), [half, back, front, rise]);
  const cheek = useMemo(() => enclosure(back, front, rise), [back, front, rise]);
  return (
    <group position={[0, wallTop + 3, 0]}>
      <mesh geometry={deck} castShadow>
        <meshStandardMaterial map={metal} side={THREE.DoubleSide} metalness={0.35} roughness={0.42} />
      </mesh>
      {[-1, 1].map((dir) => (
        <mesh key={dir} geometry={cheek} position={[dir * half, 0, 0]} castShadow>
          <meshStandardMaterial map={metal} side={THREE.DoubleSide} metalness={0.2} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function sheet(half: number, back: number, front: number, rise: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([
      -half, 0, back, half, 0, back, half, rise, front,
      -half, 0, back, half, rise, front, -half, rise, front,
    ]), 3),
  );
  geometry.setAttribute(
    "uv",
    new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1]), 2),
  );
  geometry.computeVertexNormals();
  return geometry;
}

function enclosure(back: number, front: number, rise: number) {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array([
      0, 0, back, 0, rise, front, 0, 0, front,
    ]), 3),
  );
  geometry.computeVertexNormals();
  return geometry;
}

function Person({ x }: { x: number }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh position={[0, 64, 0]}>
        <sphereGeometry args={[5, 18, 18]} />
        <meshStandardMaterial color="#8d5a3c" />
      </mesh>
      <mesh position={[0, 44, 0]}>
        <boxGeometry args={[16, 26, 8]} />
        <meshStandardMaterial color="#3d5c4e" />
      </mesh>
      <mesh position={[0, 18, 0]}>
        <boxGeometry args={[15, 24, 8]} />
        <meshStandardMaterial color="#c4b59a" />
      </mesh>
    </group>
  );
}
