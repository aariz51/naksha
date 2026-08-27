"use client";

import { Canvas } from "@react-three/fiber";
import { OrbitControls, Grid, Line, Html } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import type { PlotInput, PlanVerdict } from "@/lib/bylaws";

/**
 * The point of the 3D view.
 *
 * A plan on paper hides the thing that actually matters: whether the building
 * sits inside the envelope the bylaw allows. Two boxes make that obvious in a
 * way a table of numbers never does. The translucent one is what you may build.
 * The solid one is what you have drawn. If the solid one pokes out, that is your
 * rejection, visible before anyone travels to the site.
 *
 * Deliberately restrained: no textures, no sky, no human figures, one light
 * direction. It is a survey drawing that happens to be in three dimensions, not
 * an architectural render, because pretending to photorealism would overclaim
 * what a phone measurement can support.
 */

function Envelope({ v, input }: { v: PlanVerdict; input: PlotInput }) {
  const { width, depth } = input;
  const sb = v.envelope.setbacks;

  // The buildable rectangle after setbacks are taken off each edge.
  const bw = Math.max(0.1, width - sb.side1 - sb.side2);
  const bd = Math.max(0.1, depth - sb.front - sb.rear);
  const cx = (sb.side1 - sb.side2) / 2;
  const cz = (sb.front - sb.rear) / 2;
  const h = v.envelope.maxHeight;

  return (
    <group position={[cx, h / 2, cz]}>
      <mesh>
        <boxGeometry args={[bw, h, bd]} />
        <meshStandardMaterial color="#4ade80" transparent opacity={0.1} depthWrite={false} />
      </mesh>
      {/* Edges, because a translucent solid disappears behind the building it is
          meant to constrain. The wireframe is what makes the limit legible. */}
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(bw, h, bd)]} />
        <lineBasicMaterial color="#4ade80" transparent opacity={0.8} />
      </lineSegments>
    </group>
  );
}

function Proposed({ v, input }: { v: PlanVerdict; input: PlotInput }) {
  const { width, depth, setbackFront, setbackRear, setbackSide1, setbackSide2 } = input;

  const bw = Math.max(0.1, width - setbackSide1 - setbackSide2);
  const bd = Math.max(0.1, depth - setbackFront - setbackRear);
  const cx = (setbackSide1 - setbackSide2) / 2;
  const cz = (setbackFront - setbackRear) / 2;
  const h = Math.max(0.1, input.proposedHeight);

  const breaching = v.blockers > 0;

  return (
    <group>
      <mesh position={[cx, h / 2, cz]} castShadow>
        <boxGeometry args={[bw, h, bd]} />
        <meshStandardMaterial
          color={breaching ? "#f97316" : "#0ea5e9"}
          transparent
          opacity={0.82}
          roughness={0.75}
          metalness={0}
        />
      </mesh>
      {/* floor lines, so the storey count is readable */}
      {Array.from({ length: Math.max(0, input.floors - 1) }, (_, i) => {
        const y = ((i + 1) * h) / input.floors;
        return (
          <Line
            key={i}
            points={[
              [cx - bw / 2, y, cz - bd / 2],
              [cx + bw / 2, y, cz - bd / 2],
              [cx + bw / 2, y, cz + bd / 2],
              [cx - bw / 2, y, cz + bd / 2],
              [cx - bw / 2, y, cz - bd / 2],
            ]}
            color="#ffffff"
            lineWidth={1}
            transparent
            opacity={0.35}
          />
        );
      })}
    </group>
  );
}

function PlotOutline({ width, depth }: { width: number; depth: number }) {
  const pts: [number, number, number][] = [
    [-width / 2, 0.01, -depth / 2],
    [width / 2, 0.01, -depth / 2],
    [width / 2, 0.01, depth / 2],
    [-width / 2, 0.01, depth / 2],
    [-width / 2, 0.01, -depth / 2],
  ];
  return <Line points={pts} color="#94a3b8" lineWidth={2} />;
}

function RoadEdge({ width, depth, roadWidth }: { width: number; depth: number; roadWidth: number }) {
  const z = depth / 2 + roadWidth / 2;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, z]}>
        <planeGeometry args={[width * 1.6, roadWidth]} />
        <meshStandardMaterial color="#1e293b" roughness={1} />
      </mesh>
      <Html position={[0, 0.2, z]} center distanceFactor={26}>
        <span className="scene-tag">{roadWidth.toFixed(1)} m road</span>
      </Html>
    </group>
  );
}

export function PlotScene({ input, verdict }: { input: PlotInput; verdict: PlanVerdict }) {
  const span = useMemo(
    () => Math.max(input.width, input.depth, verdict.envelope.maxHeight) * 1.9,
    [input.width, input.depth, verdict.envelope.maxHeight],
  );

  return (
    <div className="scene">
      <Canvas
        shadows={false}
        dpr={[1, 2]}
        camera={{ position: [span * 0.7, span * 0.55, span * 0.85], fov: 42 }}
      >
        <color attach="background" args={["#0b1220"]} />
        <ambientLight intensity={0.75} />
        <directionalLight position={[12, 20, 8]} intensity={1.5} />

        <Grid
          args={[80, 80]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#1e293b"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#334155"
          fadeDistance={span * 2.4}
          infiniteGrid
        />

        <PlotOutline width={input.width} depth={input.depth} />
        <RoadEdge width={input.width} depth={input.depth} roadWidth={input.roadWidth} />
        <Envelope v={verdict} input={input} />
        <Proposed v={verdict} input={input} />

        <OrbitControls
          enablePan={false}
          minPolarAngle={0.15}
          maxPolarAngle={Math.PI / 2.15}
          minDistance={span * 0.35}
          maxDistance={span * 2}
          autoRotate
          autoRotateSpeed={0.5}
        />
      </Canvas>

      <div className="scene-legend">
        <span><i className="sw sw-env" />What the bylaw allows</span>
        <span><i className={`sw ${verdict.blockers > 0 ? "sw-bad" : "sw-ok"}`} />What you have drawn</span>
      </div>
    </div>
  );
}
