export type Device = {
  name: string;
  ip: string;
  type: string;
  status: "Online" | "Offline";
  role: "router" | "switch";
};
