import React, { createContext, useContext } from 'react';

export type ItemBinding = {
  hostName?: string;
  status?: 'online' | 'offline' | 'unknown';
  /** Open incidents count on this host. Renders as a badge on the node label. */
  openIncidents?: number;
  /** P1/P2/P3/P4 — drives badge color. */
  incidentSeverity?: 'P1' | 'P2' | 'P3' | 'P4';
  /** ISO timestamp until which an active maintenance window suppresses alerts.
   *  When set, renders a small clock indicator on the node so operators see
   *  at a glance that this host is intentionally muted. */
  inMaintenanceUntil?: string;
  /** When true, this node would be affected by the active what-if simulation.
   *  Renders a temporary red wash overlay until the simulation is cleared. */
  simulationAffected?: boolean;
};

export type NodeSlotTab = 'binding' | 'alert' | 'actions' | 'host';

interface IsoflowSlotsContextValue {
  nodeControlsSlot?: (nodeId: string, updateName: (name: string) => void, activeTab: NodeSlotTab) => React.ReactNode;
  rectangleControlsSlot?: (rectangleId: string) => React.ReactNode;
  getItemBinding?: (nodeId: string) => ItemBinding | undefined;
  onConnectorHover?: (connectorId: string | null, x: number, y: number) => void;
}

const IsoflowSlotsContext = createContext<IsoflowSlotsContextValue>({});

export const IsoflowSlotsProvider = ({
  children,
  nodeControlsSlot,
  rectangleControlsSlot,
  getItemBinding,
  onConnectorHover,
}: IsoflowSlotsContextValue & { children: React.ReactNode }) => {
  return (
    <IsoflowSlotsContext.Provider value={{ nodeControlsSlot, rectangleControlsSlot, getItemBinding, onConnectorHover }}>
      {children}
    </IsoflowSlotsContext.Provider>
  );
};

export const useIsoflowSlots = () => useContext(IsoflowSlotsContext);
