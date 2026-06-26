import { Routes, Route } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Dashboard } from "@/pages/Dashboard";
import { Missions } from "@/pages/Missions";
import { Workspace } from "@/pages/Workspace";
import { Validation } from "@/pages/Validation";
import { Agents } from "@/pages/Agents";
import { Memory } from "@/pages/Memory";
import { History } from "@/pages/History";
import { Connectors } from "@/pages/Connectors";
import { Settings } from "@/pages/Settings";

export default function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="missions" element={<Missions />} />
        <Route path="workspace" element={<Workspace />} />
        <Route path="validation" element={<Validation />} />
        <Route path="agents" element={<Agents />} />
        <Route path="memory" element={<Memory />} />
        <Route path="history" element={<History />} />
        <Route path="connectors" element={<Connectors />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
