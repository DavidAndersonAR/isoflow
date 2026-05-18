import React, { useState, useCallback } from 'react';
import { Box, Stack, Button } from '@mui/material';
import {
  ChevronRight as ChevronRightIcon,
  ChevronLeft as ChevronLeftIcon
} from '@mui/icons-material';
import { useIconCategories } from 'src/hooks/useIconCategories';
import { useIcon } from 'src/hooks/useIcon';
import { useScene } from 'src/hooks/useScene';
import { useViewItem } from 'src/hooks/useViewItem';
import { useUiStateStore } from 'src/stores/uiStateStore';
import { useModelItem } from 'src/hooks/useModelItem';
import { ControlsContainer } from '../components/ControlsContainer';
import { Icons } from '../IconSelectionControls/Icons';
import { NodeSettings } from './NodeSettings/NodeSettings';
import { Section } from '../components/Section';
import { useIsoflowSlots } from 'src/contexts/IsoflowSlotsContext';

interface Props {
  id: string;
}

const ModeOptions = {
  SETTINGS: 'SETTINGS',
  CHANGE_ICON: 'CHANGE_ICON'
} as const;

type Mode = keyof typeof ModeOptions;
type NodePanelTab = 'icon' | 'host' | 'binding' | 'alert' | 'actions';

const TABS: { key: NodePanelTab; label: string }[] = [
  { key: 'icon',    label: 'Ícone' },
  { key: 'binding', label: 'Vínculo' },
  { key: 'host',    label: 'Host' },
  { key: 'alert',   label: 'Alerta' },
  { key: 'actions', label: 'Ações' },
];

export const NodeControls = ({ id }: Props) => {
  const [mode, setMode] = useState<Mode>('SETTINGS');
  const [tab, setTab] = useState<NodePanelTab>('icon');
  const { updateModelItem, updateViewItem, deleteViewItem } = useScene();
  const uiStateActions = useUiStateStore((state) => {
    return state.actions;
  });
  const viewItem = useViewItem(id);
  const modelItem = useModelItem(id);
  const { iconCategories } = useIconCategories();
  const { icon } = useIcon(modelItem.icon);
  const { nodeControlsSlot } = useIsoflowSlots();

  const onSwitchMode = useCallback((newMode: Mode) => {
    setMode(newMode);
  }, []);

  // While the user is in the icon picker, the tab strip is hidden so the
  // picker can use the full panel height. Switch back to SETTINGS to expose.
  const showTabs = mode === 'SETTINGS';

  return (
    <ControlsContainer>
      {showTabs && (
        <Box
          sx={{
            display: 'flex',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
          role="tablist"
        >
          {TABS.map((t) => {
            const active = tab === t.key;
            return (
              <Box
                key={t.key}
                component="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t.key)}
                sx={{
                  flex: 1,
                  py: 1.25,
                  px: 1,
                  fontSize: 11,
                  fontWeight: 700,
                  letterSpacing: '.04em',
                  textTransform: 'uppercase',
                  color: active ? 'primary.main' : 'text.secondary',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: '2px solid',
                  borderBottomColor: active ? 'primary.main' : 'transparent',
                  cursor: 'pointer',
                  transition: 'color 120ms, border-color 120ms',
                  '&:hover': { color: 'text.primary' },
                }}
              >
                {t.label}
              </Box>
            );
          })}
        </Box>
      )}

      {mode === 'SETTINGS' && tab === 'icon' && (
        <>
          <Box
            sx={{
              bgcolor: (theme) => theme.customVars.customPalette.diagramBg,
            }}
          >
            <Section sx={{ py: 2 }}>
              <Stack
                direction="row"
                spacing={2}
                alignItems="flex-end"
                justifyContent="space-between"
              >
                <Box
                  component="img"
                  src={icon.url}
                  sx={{ width: 70, height: 70 }}
                />
                <Button
                  endIcon={<ChevronRightIcon />}
                  onClick={() => onSwitchMode('CHANGE_ICON')}
                  variant="text"
                >
                  Update icon
                </Button>
              </Stack>
            </Section>
          </Box>
          <NodeSettings
            key={viewItem.id}
            node={viewItem}
            onModelItemUpdated={(updates) => {
              updateModelItem(viewItem.id, updates);
            }}
            onViewItemUpdated={(updates) => {
              updateViewItem(viewItem.id, updates);
            }}
            onDeleted={() => {
              uiStateActions.setItemControls(null);
              deleteViewItem(viewItem.id);
            }}
          />
        </>
      )}

      {mode === 'SETTINGS' && tab !== 'icon' && nodeControlsSlot && (
        <Section sx={{ pt: 2 }}>
          {nodeControlsSlot(id, (name) => updateModelItem(id, { name }), tab)}
        </Section>
      )}

      {mode === 'CHANGE_ICON' && (
        <>
          <Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
            <Section sx={{ py: 1.5 }}>
              <Button
                startIcon={<ChevronLeftIcon />}
                onClick={() => onSwitchMode('SETTINGS')}
                variant="text"
                size="small"
              >
                Voltar
              </Button>
            </Section>
          </Box>
          <Icons
            key={viewItem.id}
            iconCategories={iconCategories}
            onClick={(_icon) => {
              updateModelItem(viewItem.id, { icon: _icon.id });
            }}
          />
        </>
      )}
    </ControlsContainer>
  );
};
