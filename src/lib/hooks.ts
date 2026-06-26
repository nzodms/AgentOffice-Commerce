import { useOutletContext } from "react-router-dom";

export interface LayoutContext {
  openLaunch: () => void;
}

export function useLaunch(): () => void {
  const ctx = useOutletContext<LayoutContext>();
  return ctx?.openLaunch ?? (() => {});
}
