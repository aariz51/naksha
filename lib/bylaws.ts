/**
 * THE BYLAW ENGINE
 * ----------------
 * This does not approve anything. It cannot. Approval is a statutory act by a
 * municipal authority and no phone, and no model, gets to perform it.
 *
 * What it does is narrower and more useful: it takes the dimensions an applicant
 * already knows, checks them against the limits the authority has already
 * published, and says which line they cross and by how many centimetres. That is
 * the check the applicant currently cannot do until an inspector has travelled
 * to the site, and it is why files come back.
 *
 * Every rule below is a published figure with a version stamp. Where a real
 * bylaw has discretion, exceptions or a competent authority's relaxation, the
 * rule says so rather than pretending the number is absolute.
 *
 * The numbers here are a SYNTHETIC model bylaw set, close in shape to typical
 * Indian municipal development control rules but not lifted from any one city's
 * DCR. Real deployment would load the actual authority's schedule. The app says
 * this on every screen that shows a verdict.
 */

export const BYLAW_VERSION = "model-v2026.08.1";
export const BYLAW_EFFECTIVE = "2026-08-01";

export type PlotUse = "residential" | "mixed";

export interface PlotInput {
  /** metres, road-facing edge */
  width: number;
  /** metres, depth from road */
  depth: number;
  /** metres, width of the abutting road */
  roadWidth: number;
  use: PlotUse;
  /** metres, proposed built height to top of last slab */
  proposedHeight: number;
  /** number of floors including ground */
  floors: number;
  /** metres, what the applicant has left on each side */
  setbackFront: number;
  setbackRear: number;
  setbackSide1: number;
  setbackSide2: number;
  /** square metres of the plot the building actually covers */
  builtFootprint: number;
}

export type CheckStatus = "pass" | "blocker" | "advisory";

export interface BylawCheck {
  id: string;
  label: string;
  status: CheckStatus;
  /** what the published rule asks for, in words a person can check */
  required: string;
  /** what this applicant's own numbers say */
  actual: string;
  /** the gap, only when there is one */
  gap: string | null;
  why: string;
  /** what to change, when it fails */
  remedy: string | null;
  ruleId: string;
  ruleVersion: string;
  /** true when a competent authority can relax this, so it is not a hard no */
  relaxable: boolean;
}

export interface PlanVerdict {
  checks: BylawCheck[];
  blockers: number;
  advisories: number;
  /** the envelope the applicant is allowed to build inside */
  envelope: {
    maxHeight: number;
    maxFootprint: number;
    maxFloorArea: number;
    setbacks: { front: number; rear: number; side1: number; side2: number };
  };
  plotArea: number;
  proposedFloorArea: number;
  /** the single thing that looks alarming but is not blocking */
  notTheBlocker: { label: string; why: string } | null;
  bylawVersion: string;
  bylawEffective: string;
}

/* ------------------------------------------------------------------ */
/* The published schedule                                              */
/* ------------------------------------------------------------------ */

/**
 * Setbacks and FAR scale with plot size and road width in essentially every
 * Indian DCR. A 6m road cannot carry the traffic of a taller building, which is
 * why height is tied to road width rather than to the plot alone.
 */
function scheduleFor(plotArea: number, roadWidth: number, use: PlotUse) {
  // Front setback follows road width.
  const front = roadWidth < 9 ? 3 : roadWidth < 12 ? 4.5 : 6;

  // Side and rear follow plot size.
  let side = 1.5;
  let rear = 3;
  if (plotArea < 100) {
    side = 0;      // small plots are commonly allowed to build to the side line
    rear = 1.5;
  } else if (plotArea < 200) {
    side = 1;
    rear = 2;
  } else if (plotArea >= 500) {
    side = 3;
    rear = 4.5;
  }

  // Ground coverage and FAR.
  const coverage = plotArea < 100 ? 0.75 : plotArea < 300 ? 0.65 : 0.6;
  const far = use === "mixed" ? 2.0 : plotArea < 100 ? 2.0 : plotArea < 500 ? 1.8 : 1.5;

  // Height ceiling is the smaller of an absolute cap and a road-width function.
  const heightByRoad = roadWidth * 1.5 + front;
  const maxHeight = Math.min(15, heightByRoad);

  return { front, rear, side, coverage, far, maxHeight };
}

const m = (n: number) => `${n.toFixed(2)} m`;
const sqm = (n: number) => `${n.toFixed(1)} sq m`;
const cm = (n: number) => `${Math.round(n * 100)} cm`;

export function checkPlan(input: PlotInput): PlanVerdict {
  const plotArea = input.width * input.depth;
  const s = scheduleFor(plotArea, input.roadWidth, input.use);
  const checks: BylawCheck[] = [];

  const base = { ruleVersion: BYLAW_VERSION };

  /* 1. Front setback -------------------------------------------------- */
  {
    const short = s.front - input.setbackFront;
    checks.push({
      ...base,
      id: "front",
      label: "Front setback",
      status: short > 0.005 ? "blocker" : "pass",
      required: `at least ${m(s.front)} from the road edge`,
      actual: m(input.setbackFront),
      gap: short > 0.005 ? `${cm(short)} short` : null,
      why: `Front setback is set by the width of the road you build on. Your road is ${m(input.roadWidth)}, which puts you in the ${m(s.front)} band.`,
      remedy: short > 0.005 ? `Move the front face back by ${cm(short)}, or reduce the footprint from the front.` : null,
      ruleId: "DCR-SETBACK-FRONT",
      relaxable: false,
    });
  }

  /* 2. Rear setback --------------------------------------------------- */
  {
    const short = s.rear - input.setbackRear;
    checks.push({
      ...base,
      id: "rear",
      label: "Rear setback",
      status: short > 0.005 ? "blocker" : "pass",
      required: `at least ${m(s.rear)} at the rear`,
      actual: m(input.setbackRear),
      gap: short > 0.005 ? `${cm(short)} short` : null,
      why: "Rear setback protects light and ventilation for the plot behind yours, and is the setback most often lost when a plan is drawn to maximise rooms.",
      remedy: short > 0.005 ? `Pull the rear wall forward by ${cm(short)}.` : null,
      ruleId: "DCR-SETBACK-REAR",
      relaxable: true,
    });
  }

  /* 3. Side setbacks -------------------------------------------------- */
  {
    const worst = Math.min(input.setbackSide1, input.setbackSide2);
    const short = s.side - worst;
    checks.push({
      ...base,
      id: "side",
      label: "Side setbacks",
      status: short > 0.005 ? "blocker" : "pass",
      required: s.side === 0 ? "no side setback required at this plot size" : `at least ${m(s.side)} on each side`,
      actual: `${m(input.setbackSide1)} and ${m(input.setbackSide2)}`,
      gap: short > 0.005 ? `${cm(short)} short on the tighter side` : null,
      why:
        s.side === 0
          ? "Plots under 100 sq m are commonly permitted to build up to the side boundary, so this is not a constraint for you."
          : "Side setbacks carry the fire access path. This is the one most likely to be measured on site with a tape.",
      remedy: short > 0.005 ? `Narrow the building by ${cm(short)} on the tighter side.` : null,
      ruleId: "DCR-SETBACK-SIDE",
      relaxable: false,
    });
  }

  /* 4. Ground coverage ------------------------------------------------ */
  {
    const maxFootprint = plotArea * s.coverage;
    const over = input.builtFootprint - maxFootprint;
    checks.push({
      ...base,
      id: "coverage",
      label: "Ground coverage",
      status: over > 0.05 ? "blocker" : "pass",
      required: `at most ${sqm(maxFootprint)}, being ${Math.round(s.coverage * 100)}% of the plot`,
      actual: sqm(input.builtFootprint),
      gap: over > 0.05 ? `${sqm(over)} over` : null,
      why: `Coverage is the share of the plot the building may sit on. Your plot is ${sqm(plotArea)}, so the ceiling is ${Math.round(s.coverage * 100)}%.`,
      remedy: over > 0.05 ? `Reduce the footprint by ${sqm(over)}.` : null,
      ruleId: "DCR-COVERAGE",
      relaxable: false,
    });
  }

  /* 5. Floor area ratio ----------------------------------------------- */
  {
    const maxFloorArea = plotArea * s.far;
    const proposedFloorArea = input.builtFootprint * input.floors;
    const over = proposedFloorArea - maxFloorArea;
    checks.push({
      ...base,
      id: "far",
      label: "Floor area ratio",
      status: over > 0.05 ? "blocker" : "pass",
      required: `at most ${sqm(maxFloorArea)} of total floor area, at FAR ${s.far}`,
      actual: `${sqm(proposedFloorArea)} across ${input.floors} floor${input.floors === 1 ? "" : "s"}`,
      gap: over > 0.05 ? `${sqm(over)} over` : null,
      why: "FAR is the total built area you may have across every floor. It is the rule that decides how many floors your footprint can carry.",
      remedy:
        over > 0.05
          ? `Either drop a floor, or reduce the footprint to ${sqm(maxFloorArea / input.floors)} per floor.`
          : null,
      ruleId: "DCR-FAR",
      relaxable: true,
    });
  }

  /* 6. Height --------------------------------------------------------- */
  {
    const over = input.proposedHeight - s.maxHeight;
    checks.push({
      ...base,
      id: "height",
      label: "Building height",
      status: over > 0.005 ? "blocker" : "pass",
      required: `at most ${m(s.maxHeight)}`,
      actual: m(input.proposedHeight),
      gap: over > 0.005 ? `${cm(over)} over` : null,
      why: `Height is capped by the road you build on, not by your plot. A ${m(input.roadWidth)} road gives you ${m(s.maxHeight)}, because a fire tender has to be able to work from that road.`,
      remedy: over > 0.005 ? `Reduce height by ${cm(over)}, which usually means one less floor or a lower floor-to-floor.` : null,
      ruleId: "DCR-HEIGHT",
      relaxable: false,
    });
  }

  /* 7. Parking, advisory ---------------------------------------------- */
  {
    const proposedFloorArea = input.builtFootprint * input.floors;
    const needed = Math.ceil(proposedFloorArea / 100);
    checks.push({
      ...base,
      id: "parking",
      label: "Parking provision",
      status: "advisory",
      required: `${needed} car space${needed === 1 ? "" : "s"} for ${sqm(proposedFloorArea)}`,
      actual: "not captured in this prototype",
      gap: null,
      why: "Parking is counted per unit of floor area and is a common reason a file is returned. This prototype does not measure it, and says so rather than passing you on a rule it did not check.",
      remedy: null,
      ruleId: "DCR-PARKING",
      relaxable: true,
    });
  }

  /* The red herring ---------------------------------------------------- */
  // People redraw plans over setbacks, because setbacks are the lines they can
  // see on the drawing. When the thing actually stopping the file is FAR,
  // coverage or height, saying "your setbacks are fine, stop moving walls" is
  // worth as much as naming the blocker.
  const SETBACKS = ["front", "rear", "side"];
  const realBlocker = checks.find((c) => c.status === "blocker" && !SETBACKS.includes(c.id));
  const scaryButFine = checks.find((c) => c.status === "pass" && SETBACKS.includes(c.id));
  const notTheBlocker =
    realBlocker && scaryButFine
      ? {
          label: scaryButFine.label,
          why: `This one passes. People redraw the whole plan over setbacks because they are the visible lines, but yours are within the limit. What actually stops this file is "${realBlocker.label}".`,
        }
      : null;

  return {
    checks,
    blockers: checks.filter((c) => c.status === "blocker").length,
    advisories: checks.filter((c) => c.status === "advisory").length,
    envelope: {
      maxHeight: s.maxHeight,
      maxFootprint: plotArea * s.coverage,
      maxFloorArea: plotArea * s.far,
      setbacks: { front: s.front, rear: s.rear, side1: s.side, side2: s.side },
    },
    plotArea,
    proposedFloorArea: input.builtFootprint * input.floors,
    notTheBlocker,
    bylawVersion: BYLAW_VERSION,
    bylawEffective: BYLAW_EFFECTIVE,
  };
}

/**
 * The extra-floor question, asked directly.
 * People do not ask "what is my FAR headroom", they ask "can I add a floor".
 */
export function canAddFloor(input: PlotInput): {
  allowed: boolean;
  reason: string;
  headroomFloors: number;
} {
  const plotArea = input.width * input.depth;
  const s = scheduleFor(plotArea, input.roadWidth, input.use);
  const maxFloorArea = plotArea * s.far;
  const used = input.builtFootprint * input.floors;
  const headroom = maxFloorArea - used;
  const headroomFloors = input.builtFootprint > 0 ? headroom / input.builtFootprint : 0;

  const floorHeight = input.floors > 0 ? input.proposedHeight / input.floors : 3;
  const heightAfter = input.proposedHeight + floorHeight;

  if (headroom < input.builtFootprint - 0.05) {
    return {
      allowed: false,
      reason: `FAR is the binding limit. You have ${sqm(Math.max(0, headroom))} of floor area left, and another full floor needs ${sqm(input.builtFootprint)}.`,
      headroomFloors,
    };
  }
  if (heightAfter > s.maxHeight + 0.005) {
    return {
      allowed: false,
      reason: `Height is the binding limit, not FAR. Another floor takes you to ${m(heightAfter)} against a ceiling of ${m(s.maxHeight)} for a ${m(input.roadWidth)} road.`,
      headroomFloors,
    };
  }
  return {
    allowed: true,
    reason: `You have ${sqm(headroom)} of unused floor area and ${m(s.maxHeight - heightAfter)} of height left after the new floor.`,
    headroomFloors,
  };
}
