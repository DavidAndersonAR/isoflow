import React, { useEffect, useRef } from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { Box } from '@mui/material';
import { theme } from 'src/styles/theme';
import { IsoflowProps } from 'src/types';
import { setWindowCursor, modelFromModelStore } from 'src/utils';
import { useModelStore, ModelProvider } from 'src/stores/modelStore';
import { SceneProvider } from 'src/stores/sceneStore';
import { GlobalStyles } from 'src/styles/GlobalStyles';
import { Renderer } from 'src/components/Renderer/Renderer';
import { UiOverlay } from 'src/components/UiOverlay/UiOverlay';
import { UiStateProvider, useUiStateStore } from 'src/stores/uiStateStore';
import { INITIAL_DATA, MAIN_MENU_OPTIONS } from 'src/config';
import { useInitialDataManager } from 'src/hooks/useInitialDataManager';
import { IsoflowSlotsProvider } from 'src/contexts/IsoflowSlotsContext';
import { useScene } from 'src/hooks/useScene';
import { connectorPathTileToGlobal } from 'src/utils';

/** Detects connector hover using isoflow's internal tile-based mouse position.
 *  Must be a separate component so useScene() is called after data is ready. */
const ConnectorHoverWatcher = ({
  onConnectorHover
}: {
  onConnectorHover: (id: string | null, x: number, y: number) => void;
}) => {
  const mouse = useUiStateStore((state) => state.mouse);
  const rendererEl = useUiStateStore((state) => state.rendererEl);
  const itemControls = useUiStateStore((state) => state.itemControls);
  const { connectors } = useScene();

  useEffect(() => {
    if (itemControls) {
      onConnectorHover(null, 0, 0);
      return;
    }
    const mouseTile = mouse.position.tile;
    for (const c of connectors) {
      const origin = c.path.rectangle.from;
      const hit = c.path.tiles.some((t: { x: number; y: number }) => {
        const global = connectorPathTileToGlobal(t, origin);
        return Math.abs(global.x - mouseTile.x) <= 0.4 && Math.abs(global.y - mouseTile.y) <= 0.4;
      });
      if (hit) {
        const rect = rendererEl?.getBoundingClientRect() ?? { left: 0, top: 0 };
        onConnectorHover(
          c.id,
          mouse.position.screen.x + rect.left,
          mouse.position.screen.y + rect.top
        );
        return;
      }
    }
    onConnectorHover(null, 0, 0);
  }, [mouse.position.tile, connectors, onConnectorHover, rendererEl, itemControls]);

  return null;
};

const App = ({
  initialData,
  mainMenuOptions = MAIN_MENU_OPTIONS,
  width = '100%',
  height = '100%',
  onModelUpdated,
  onItemSelected,
  onConnectorCompleted,
  onConnectorHover,
  enableDebugTools = false,
  editorMode = 'EDITABLE',
  renderer
}: IsoflowProps) => {
  const uiStateActions = useUiStateStore((state) => state.actions);
  const itemControls = useUiStateStore((state) => state.itemControls);
  const mode = useUiStateStore((state) => state.mode);
  const initialDataManager = useInitialDataManager();
  const model = useModelStore((state) => modelFromModelStore(state));
  const ModelActions = useModelStore((state) => state.actions);
  const prevModeRef = useRef(mode);

  const { load } = initialDataManager;

  useEffect(() => {
    load({ ...INITIAL_DATA, ...initialData });
  }, [initialData, load]);

  useEffect(() => {
    uiStateActions.setEditorMode(editorMode);
    uiStateActions.setMainMenuOptions(mainMenuOptions);
  }, [editorMode, uiStateActions, mainMenuOptions]);

  useEffect(() => {
    return () => { setWindowCursor('default'); };
  }, []);

  useEffect(() => {
    if (!initialDataManager.isReady || !onModelUpdated) return;
    onModelUpdated(model);
  }, [model, initialDataManager.isReady, onModelUpdated]);

  useEffect(() => {
    uiStateActions.setEnableDebugTools(enableDebugTools);
  }, [enableDebugTools, uiStateActions]);

  useEffect(() => {
    if (!onItemSelected) return;
    if (itemControls && 'id' in itemControls) {
      onItemSelected(itemControls.id);
    } else {
      onItemSelected(null);
    }
  }, [itemControls, onItemSelected]);

  useEffect(() => {
    const prevMode = prevModeRef.current;
    prevModeRef.current = mode;
    if (
      prevMode.type === 'CONNECTOR' &&
      'id' in prevMode &&
      prevMode.id &&
      mode.type === 'CURSOR' &&
      onConnectorCompleted
    ) {
      const connId = prevMode.id as string;
      const currentModel = ModelActions.get();
      const connectors = currentModel.views?.[0]?.connectors ?? [];
      const conn = connectors.find((c) => c.id === connId);
      if (conn) {
        const srcId = conn.anchors?.[0]?.ref?.item ?? null;
        const tgtId = conn.anchors?.[conn.anchors.length - 1]?.ref?.item ?? null;
        if (srcId && tgtId && srcId !== tgtId) {
          onConnectorCompleted(connId, srcId, tgtId);
        }
      }
    }
  }, [mode, onConnectorCompleted, ModelActions]);

  if (!initialDataManager.isReady) return null;

  return (
    <>
      <GlobalStyles />
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
        <defs>
          <filter id="ispwatch-critical-red">
            <feColorMatrix
              type="matrix"
              values="0 0 0 0 0.86
                      0 0 0 0 0.15
                      0 0 0 0 0.15
                      0 0 0 1 0"
            />
          </filter>
        </defs>
      </svg>
      <Box
        sx={{
          width,
          height,
          position: 'relative',
          overflow: 'hidden',
          transform: 'translateZ(0)'
        }}
      >
        <Renderer {...renderer} />
        <UiOverlay />
        {onConnectorHover && (
          <ConnectorHoverWatcher onConnectorHover={onConnectorHover} />
        )}
      </Box>
    </>
  );
};

export const Isoflow = ({ nodeControlsSlot, rectangleControlsSlot, getItemBinding, onConnectorHover, ...props }: IsoflowProps) => {
  return (
    <ThemeProvider theme={theme}>
      <ModelProvider>
        <SceneProvider>
          <UiStateProvider>
            <IsoflowSlotsProvider
              nodeControlsSlot={nodeControlsSlot}
              rectangleControlsSlot={rectangleControlsSlot}
              getItemBinding={getItemBinding}
              onConnectorHover={onConnectorHover}
            >
              <App onConnectorHover={onConnectorHover} {...props} />
            </IsoflowSlotsProvider>
          </UiStateProvider>
        </SceneProvider>
      </ModelProvider>
    </ThemeProvider>
  );
};

const useIsoflow = () => {
  const rendererEl = useUiStateStore((state) => state.rendererEl);
  const ModelActions = useModelStore((state) => state.actions);
  const uiStateActions = useUiStateStore((state) => state.actions);

  return {
    Model: ModelActions,
    uiState: uiStateActions,
    rendererEl
  };
};

export { useIsoflow };
export * from 'src/standaloneExports';
export default Isoflow;
