export interface MachineHotspot {
  id: string;
  machineId: string;
  partName: string;
  partCode: string;
  type: "warning" | "part";
  severity?: "high" | "medium";
  position: string;
  normal: string;
  details: string;
  whatNotToDo?: string;
}

export const MACHINE_HOTSPOTS: MachineHotspot[] = [
  // ── CNC Milling Machine (cnc-01) — Exact coordinates from your .glb ──
  {
    id: "cnc-spindle",
    machineId: "cnc-01",
    partName: "SP-4000 Spindle Head",
    partCode: "ER-32 Collet",
    type: "warning",
    severity: "high",
    position: "17.51m 96.69m -55.63m",
    normal: "-0.96m -0.03m -0.28m",
    details:
      "Clean ER-32 collet nut and torque to 45 Nm if humming occurs above 4000 RPM.",
    whatNotToDo:
      "Do NOT over-torque past 45 Nm or run spindle with a loose collet.",
  },
  {
    id: "cnc-breaker",
    machineId: "cnc-01",
    partName: "Main Electrical Breaker",
    partCode: "CB-2",
    type: "warning",
    severity: "high",
    position: "-300.61m -1.47m -107.94m",
    normal: "-1m 0m 0m",
    details:
      "Primary power isolation point before opening the rear cabinet.",
    whatNotToDo:
      "Do NOT service servo drives without Lockout/Tagout (LOTO).",
  },
  {
    id: "cnc-coolant",
    machineId: "cnc-01",
    partName: "Coolant Tank & Pump",
    partCode: "COOL-02",
    type: "part",
    position: "243.06m -31.86m 221.82m",
    normal: "0m 0m 1m",
    details:
      "Check coolant level and filter screen at the start of every shift.",
  },
  {
    id: "cnc-bed",
    machineId: "cnc-01",
    partName: "Worktable / T-Slot Bed",
    partCode: "TBL-A1",
    type: "part",
    position: "-158.11m -63.30m 208.72m",
    normal: "0m 0m 1m",
    details:
      "Clear metal chips before clamping a new workpiece.",
  },

  // ── Hydraulic Press (press-01) — Exact coordinates from your .glb ────
  {
    id: "press-manifold",
    machineId: "press-01",
    partName: "Main Manifold O-Ring",
    partCode: "HYD-OR-14",
    type: "warning",
    severity: "high",
    position: "-0.0718m 0.2716m -0.0621m",
    normal: "-0.823m 0m -0.5681m",
    details: "Inspect around the manifold seal for oil seepage.",
    whatNotToDo:
      "Do NOT loosen fittings while the hydraulic line is pressurized.",
  },
  {
    id: "press-gauge",
    machineId: "press-01",
    partName: "Oil Temp & Pressure Gauge",
    partCode: "TMP-01",
    type: "warning",
    severity: "medium",
    position: "-0.78m -0.6115m 0.0033m",
    normal: "0.342m 0m -0.9397m",
    details: "Normal operating temperature is around 45°C–55°C.",
    whatNotToDo: "Do NOT continue pressing if oil temperature exceeds 65°C.",
  },
  {
    id: "press-ram",
    machineId: "press-01",
    partName: "Hydraulic Ram / Platen",
    partCode: "RAM-P2",
    type: "part",
    position: "-0.0188m -0.4621m -0.0229m",
    normal: "-0.5556m 0m -0.8315m",
    details: "Verify safety guard alignment before each cycle.",
  },
];