import type { Device } from "../types/device";

// ignore dis file
// will replace later with info returned by flask
export const devices: Device[] = [
  {
    name: "R1",
    ip: "192.168.56.102",
    type: "Cisco vIOS Router",
    status: "Online",
    role: "router",
  },
  {
    name: "R2",
    ip: "192.168.56.103",
    type: "Cisco vIOS Router",
    status: "Online",
    role: "router",
  },
  {
    name: "S1",
    ip: "192.168.56.104",
    type: "Cisco vIOS L2 Switch",
    status: "Online",
    role: "switch",
  },
];
