import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { Suspense, useEffect, useMemo } from "react";
import { FRAME, spanInches, type Plan } from "@/lib/neueklasse";
import { slots } from "@/lib/assembly";

const WOOD = "#4a2814";
const PLY = "#f7ead0";
const POST = "#6e767c";
const ZINC = "#6e787f";
const STILE = 1.5;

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
  const span = Math.max(spanInches(front), FRAME.width);
  const height = FRAME.lower + (plan.upper ? FRAME.upper : 0) + FRAME.depth + 28;
  const dist = Math.max(height, span + 36) * 2.15;
  return (
    <div className="h-[78svh] min-h-[560px] bg-[#e4dfd4]">
      <Canvas
        shadows
        gl={{ preserveDrawingBuffer: true, antialias: true }}
        camera={{ position: [dist * 0.62, 86, dist * 0.9], fov: 28, near: 0.1, far: 8000 }}
      >
        <color attach="background" args={["#e4dfd4"]} />
        <ambientLight intensity={0.85} />
        <directionalLight position={[120, 220, 80]} intensity={1.6} castShadow />
        <Suspense fallback={null}>
          <View inside={inside} lift={lift} span={span} height={height} dist={dist} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.6, 0]} receiveShadow>
            <planeGeometry args={[span * 0.9, span * 0.9]} />
            <meshStandardMaterial color="#7d8b62" roughness={1} />
          </mesh>
          <Assembly plan={plan} reveal={reveal} selected={selected} onPick={onPick} showFigure={showFigure} />
          <ContactShadows position={[0, 0, 0]} opacity={0.28} scale={span * 2} blur={2.4} far={40} />
        </Suspense>
        <OrbitControls target={[0, 64, 0]} maxPolarAngle={Math.PI / 2.05} />
      </Canvas>
    </div>
  );
}

function View({ inside, lift, span, height, dist }: { inside: boolean; lift: number; span: number; height: number; dist: number }) {
  const { camera } = useThree();
  useEffect(() => {
    if (inside) camera.position.set(0, 62, 18);
    else camera.position.set(dist * 0.62, 86, dist * 0.9);
    camera.lookAt(0, 52, 0);
  }, [camera, inside, lift, span, height, dist]);
  return null;
}

function Assembly({
  plan, reveal, selected, onPick, showFigure,
}: {
  plan: Plan;
  reveal?: number;
  selected?: { side: number; bay: number };
  onPick?: (side: number, bay: number) => void;
  showFigure: boolean;
}) {
  const order = useMemo(() => slots(plan), [plan]);
  const visible = new Set((reveal == null ? order : order.slice(0, reveal)).map((slot) => slot.id));
  const floorLift = plan.floor === "ply" ? FRAME.depth : 0;
  const wallTop = floorLift + FRAME.lower + (plan.upper ? FRAME.upper : 0);
  const closed = plan.walls.length >= 4 && (plan.walls[1]?.length ?? 0) > 0;
  const front = plan.walls[0]?.length ?? 1;
  const sideCount = Math.max(plan.walls[1]?.length ?? 0, 1);
  const spanX = spanInches(front);
  const spanZ = closed ? spanInches(sideCount) : FRAME.depth;
  const roofOn = plan.roof && order.some((slot) => slot.role === "roof" && visible.has(slot.id));

  return (
    <group>
      {plan.floor === "slab" ? (
        <mesh position={[0, -2, 0]} receiveShadow>
          <boxGeometry args={[spanX + 16, 4, spanZ + 16]} />
          <meshStandardMaterial color="#d4cfc6" roughness={0.92} />
        </mesh>
      ) : (
        <FloorGrid front={front} sides={sideCount} spanX={spanX} spanZ={Math.max(spanZ, FRAME.width)} visible={visible} />
      )}
      {plan.walls.map((row, side) =>
        row.map((kind, bay) =>
          visible.has(`lo-${side}-${bay}`) ? (
            <Cassette
              key={`lo-${side}-${bay}`}
              width={FRAME.width - 0.15}
              height={FRAME.lower}
              depth={FRAME.depth}
              face={(["SO", "GL", "DR", "SV"] as const)[kind] ?? "SO"}
              position={seat(side, bay, row.length, spanX, Math.max(spanZ, FRAME.width), FRAME.width, FRAME.depth, plan.walls.length, floorLift + FRAME.lower / 2)}
              selected={selected?.side === side && selected?.bay === bay}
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
                  width={FRAME.width - 0.15}
                  height={FRAME.upper}
                  depth={FRAME.depth}
                  face="UP"
                  position={seat(side, bay, row.length, spanX, Math.max(spanZ, FRAME.width), FRAME.width, FRAME.depth, plan.walls.length, floorLift + FRAME.lower + FRAME.upper / 2)}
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
                  floorLift + (wallTop - floorLift) / 2,
                  (corner === 0 || corner === 1 ? 1 : -1) * (spanZ / 2 + 3),
                ]}
                castShadow
              >
                <boxGeometry args={[3, wallTop - floorLift, 3]} />
                <meshStandardMaterial color={POST} roughness={0.6} />
              </mesh>
            ) : null,
          )
        : null}
      {roofOn ? <RoofDeck spanX={spanX} spanZ={Math.max(spanZ, FRAME.width)} front={front} sides={closed ? sideCount : 1} wallTop={wallTop} visible={visible} /> : null}
      {closed ? <Person x={0} y={floorLift} /> : null}
      {showFigure && front === 1 && !closed ? <Person x={FRAME.width / 2 + 18} y={floorLift} /> : null}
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

function Cassette({
  width, height, depth, face, position, selected, onClick,
}: {
  width: number;
  height: number;
  depth: number;
  face: "SO" | "GL" | "DR" | "SV" | "UP";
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
      <Frame width={width} height={height} depth={depth} thickness={STILE} />
      {face === "GL" ? <GlassPane /> : null}
      {face !== "GL" && face !== "DR" ? (
        <mesh position={[0, 0, depth / 2 - 0.15]} castShadow>
          <boxGeometry args={[width - STILE * 2, height - STILE * 2, 0.28]} />
          <meshStandardMaterial color={PLY} roughness={0.72} />
        </mesh>
      ) : null}
      {face === "DR" ? <DoorLeaf /> : null}
      {face === "SV" ? (
        <mesh position={[0, height * 0.12, depth / 2 + 0.02]}>
          <boxGeometry args={[width * 0.46, height * 0.18, 0.08]} />
          <meshStandardMaterial color="#8ea394" roughness={0.8} />
        </mesh>
      ) : null}
      <EdgeBolts width={width} height={height} depth={depth} />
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

function EdgeBolts({ width, height }: { width: number; height: number; depth: number }) {
  const spots = [-0.32, 0.32];
  return (
    <group>
      {[-1, 1].map((side) =>
        spots.map((spot) => (
          <mesh key={`${side}-${spot}`} position={[side * (width / 2 - STILE / 2), spot * height, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.28, 0.28, STILE * 0.9, 8]} />
            <meshStandardMaterial color="#f4f7f8" metalness={0.85} roughness={0.2} />
          </mesh>
        )),
      )}
    </group>
  );
}

function GlassPane() {
  return (
    <mesh position={[0, 0, FRAME.depth / 2 - 0.2]}>
      <boxGeometry args={[36, 36, 0.12]} />
      <meshStandardMaterial color="#d5e4ea" transparent opacity={0.45} roughness={0.05} metalness={0.15} />
    </mesh>
  );
}

function DoorLeaf() {
  return (
    <mesh position={[0, -9, FRAME.depth / 2 - 0.55]} castShadow>
      <boxGeometry args={[36, 80, 1]} />
      <meshStandardMaterial color="#c4a574" roughness={0.7} />
    </mesh>
  );
}

function FloorGrid({ front, sides, spanX, spanZ, visible }: { front: number; sides: number; spanX: number; spanZ: number; visible: Set<string> }) {
  const cellW = spanX / front;
  const cellD = spanZ / sides;
  const thick = FRAME.depth;
  const cells = [];
  let bay = 0;
  for (let z = 0; z < sides; z += 1) {
    for (let x = 0; x < front; x += 1) {
      const id = `fl-${bay}`;
      if (visible.has(id)) {
        cells.push(
          <mesh key={id} position={[-spanX / 2 + cellW * (x + 0.5), thick / 2, spanZ / 2 - cellD * (z + 0.5)]} receiveShadow>
            <boxGeometry args={[cellW, thick, cellD]} />
            <meshStandardMaterial attach="material-0" color={WOOD} roughness={0.7} />
            <meshStandardMaterial attach="material-1" color={WOOD} roughness={0.7} />
            <meshStandardMaterial attach="material-2" color={PLY} roughness={0.55} />
            <meshStandardMaterial attach="material-3" color={WOOD} roughness={0.7} />
            <meshStandardMaterial attach="material-4" color={WOOD} roughness={0.7} />
            <meshStandardMaterial attach="material-5" color={WOOD} roughness={0.7} />
          </mesh>,
        );
      }
      bay += 1;
    }
  }
  return <group>{cells}</group>;
}

function RoofDeck({ spanX, spanZ, front, sides, wallTop, visible }: { spanX: number; spanZ: number; front: number; sides: number; wallTop: number; visible: Set<string> }) {
  const cellW = spanX / front;
  const cellD = spanZ / Math.max(sides, 1);
  const thick = FRAME.depth;
  const overhang = 1.6;
  const pitch = 0.09;
  const dropOf = (z: number) => (spanZ / 2 - z) * Math.tan(pitch);
  const frontLift = wallTop + spanZ * Math.tan(pitch) + 6;
  const cells = [];
  let bay = 0;
  for (let z = 0; z < Math.max(sides, 1); z += 1) {
    for (let x = 0; x < front; x += 1) {
      const id = `rf-${bay}`;
      const cx = -spanX / 2 + cellW * (x + 0.5);
      const cz = spanZ / 2 - cellD * (z + 0.5);
      if (visible.has(id)) {
        const timberY = frontLift - dropOf(cz);
        const zincLift = (thick * 0.72) / 2 + 0.2;
        cells.push(
          <group key={id} position={[cx, timberY, cz]} rotation={[-pitch, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[cellW, thick * 0.72, cellD]} />
              <meshStandardMaterial color={WOOD} roughness={0.7} />
            </mesh>
            <mesh position={[0, zincLift, 0]} castShadow>
              <boxGeometry args={[cellW + overhang * 2, 0.16, cellD + overhang * 2]} />
              <meshStandardMaterial color={ZINC} metalness={0.45} roughness={0.35} />
            </mesh>
            {[-1, 1].map((dir) => (
              <mesh key={`lx-${dir}`} position={[dir * (cellW / 2 + overhang * 0.2), zincLift + 0.12, 0]}>
                <boxGeometry args={[1.05, 0.07, cellD + overhang]} />
                <meshStandardMaterial color="#4e575d" />
              </mesh>
            ))}
            {[-1, 1].map((dir) => (
              <mesh key={`lz-${dir}`} position={[0, zincLift + 0.12, dir * (cellD / 2 + overhang * 0.2)]}>
                <boxGeometry args={[cellW + overhang, 0.07, 1.05]} />
                <meshStandardMaterial color="#4e575d" />
              </mesh>
            ))}
          </group>,
        );
      }
      bay += 1;
    }
  }
  const backY = frontLift - dropOf(-spanZ / 2);
  const midY = (frontLift + backY) / 2;
  const supports = Math.ceil(spanX / 39.3701) + 1;
  const gutterZ = -(spanZ / 2 + 3.2);
  return (
    <group>
      {cells}
      {[-1, 1].map((dir) => (
        <mesh key={`side-${dir}`} position={[dir * (spanX / 2 + 1.2), midY, 0]} rotation={[-pitch, 0, 0]} castShadow>
          <boxGeometry args={[0.7, 8, spanZ + 8]} />
          <meshStandardMaterial color={ZINC} metalness={0.25} roughness={0.5} />
        </mesh>
      ))}
      <mesh position={[0, backY + 1.2, gutterZ]} castShadow>
        <boxGeometry args={[spanX + 6, 3.2, 3.4]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.45} />
      </mesh>
      {Array.from({ length: supports }, (_, index) => {
        const x = -spanX / 2 + (spanX * index) / Math.max(supports - 1, 1);
        return (
          <mesh key={`br-${index}`} position={[x, backY - 1.4, gutterZ]} castShadow>
            <boxGeometry args={[0.7, 2.2, 3.2]} />
            <meshStandardMaterial color="#f4f1ea" roughness={0.5} />
          </mesh>
        );
      })}
      <mesh position={[spanX / 2 - 10, backY / 2, gutterZ]} castShadow>
        <boxGeometry args={[3, backY, 3]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.45} />
      </mesh>
      <mesh position={[spanX / 2 - 10, backY - 1.2, gutterZ + 1.6]} rotation={[0.4, 0, 0]} castShadow>
        <boxGeometry args={[3.2, 3.2, 4]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.45} />
      </mesh>
      <mesh position={[spanX / 2 - 10, 1.6, gutterZ - 2.4]} rotation={[0.9, 0, 0]} castShadow>
        <boxGeometry args={[3.2, 3.2, 5]} />
        <meshStandardMaterial color="#f4f1ea" roughness={0.45} />
      </mesh>
    </group>
  );
}

function Person({ x, y }: { x: number; y: number }) {
  return (
    <group position={[x, y, 0]}>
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
