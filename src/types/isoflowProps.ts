import type React from 'react';
import type { EditorModeEnum, MainMenuOptions } from './common';
import type { Model } from './model';
import type { RendererProps } from './rendererProps';

export type InitialData = Model & {
  fitToView?: boolean;
  view?: string;
};

export interface IsoflowProps {
  initialData?: InitialData;
  mainMenuOptions?: MainMenuOptions;
  onModelUpdated?: (Model: Model) => void;
  onItemSelected?: (nodeId: string | null) => void;
  onConnectorCompleted?: (connectorId: string, sourceItemId: string, targetItemId: string) => void;
  nodeControlsSlot?: (nodeId: string, updateName: (name: string) => void, activeTab: 'binding' | 'alert' | 'actions' | 'host') => React.ReactNode;
  rectangleControlsSlot?: (rectangleId: string) => React.ReactNode;
  getItemBinding?: (nodeId: string) => {
    hostName?: string;
    status?: 'online' | 'offline' | 'unknown';
    openIncidents?: number;
    incidentSeverity?: 'P1' | 'P2' | 'P3' | 'P4';
    inMaintenanceUntil?: string;
    simulationAffected?: boolean;
  } | undefined;
  onConnectorHover?: (connectorId: string | null, x: number, y: number) => void;
  width?: number | string;
  height?: number | string;
  enableDebugTools?: boolean;
  editorMode?: keyof typeof EditorModeEnum;
  renderer?: RendererProps;
}
