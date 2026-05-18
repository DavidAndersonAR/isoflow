import React, { useMemo } from 'react';
import { Box, Typography, Stack } from '@mui/material';
import {
  PROJECTED_TILE_SIZE,
  DEFAULT_LABEL_HEIGHT,
  MARKDOWN_EMPTY_VALUE
} from 'src/config';
import { getTilePosition } from 'src/utils';
import { useIcon } from 'src/hooks/useIcon';
import { ViewItem } from 'src/types';
import { useModelItem } from 'src/hooks/useModelItem';
import { ExpandableLabel } from 'src/components/Label/ExpandableLabel';
import { MarkdownEditor } from 'src/components/MarkdownEditor/MarkdownEditor';
import { useIsoflowSlots } from 'src/contexts/IsoflowSlotsContext';

const STATUS_COLOR: Record<string, string> = {
  online:  '#22c55e',
  offline: '#ef4444',
  unknown: '#94a3b8',
};

const SEVERITY_COLOR: Record<string, string> = {
  P1: '#dc2626',  // red-600
  P2: '#ea580c',  // orange-600
  P3: '#ca8a04',  // yellow-600
  P4: '#64748b',  // slate-500
};

interface Props {
  node: ViewItem;
  order: number;
}

export const Node = ({ node, order }: Props) => {
  const modelItem = useModelItem(node.id);
  const { iconComponent, icon } = useIcon(modelItem.icon);
  const { getItemBinding } = useIsoflowSlots();

  const position = useMemo(() => {
    return getTilePosition({
      tile: node.tile,
      origin: 'BOTTOM'
    });
  }, [node.tile]);

  const description = useMemo(() => {
    if (
      modelItem.description === undefined ||
      modelItem.description === MARKDOWN_EMPTY_VALUE
    )
      return null;
    return modelItem.description;
  }, [modelItem.description]);

  const binding = getItemBinding?.(node.id);
  const displayName = modelItem.name || binding?.hostName || '';
  const dotColor = binding?.status ? STATUS_COLOR[binding.status] : undefined;
  const incidentCount = binding?.openIncidents ?? 0;
  const incidentColor = binding?.incidentSeverity
    ? SEVERITY_COLOR[binding.incidentSeverity]
    : SEVERITY_COLOR.P2;
  const inMaintenance = !!binding?.inMaintenanceUntil
    && new Date(binding.inMaintenanceUntil).getTime() > Date.now();
  const simulationAffected = !!binding?.simulationAffected;
  const isCritical = incidentCount > 0
    && binding?.incidentSeverity === 'P1'
    && !inMaintenance;
  const showLabel = !!(displayName || description);

  return (
    <Box sx={{ position: 'absolute', zIndex: order }}>
      <Box
        sx={{ position: 'absolute' }}
        style={{ left: position.x, top: position.y }}
      >
        {showLabel && (
          <Box
            sx={{ position: 'absolute' }}
            style={{ bottom: PROJECTED_TILE_SIZE.height / 2 }}
          >
            <ExpandableLabel
              maxWidth={250}
              expandDirection="BOTTOM"
              labelHeight={node.labelHeight ?? DEFAULT_LABEL_HEIGHT}
            >
              <Stack spacing={1}>
                {displayName && (
                  <Stack direction="row" alignItems="center" spacing={0.5}>
                    {dotColor && (
                      <Box
                        component="span"
                        sx={{
                          display: 'inline-block',
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          background: dotColor,
                          flexShrink: 0,
                          mt: '1px'
                        }}
                      />
                    )}
                    <Typography fontWeight={600}>{displayName}</Typography>
                  </Stack>
                )}
                {modelItem.description &&
                  modelItem.description !== MARKDOWN_EMPTY_VALUE && (
                    <MarkdownEditor value={modelItem.description} readOnly />
                  )}
              </Stack>
            </ExpandableLabel>
          </Box>
        )}
        {iconComponent && (
          <Box sx={{ position: 'absolute', pointerEvents: 'none' }}>
            <Box
              sx={{
                filter: isCritical
                  ? 'url(#ispwatch-critical-red) drop-shadow(0 0 6px rgba(220,38,38,.9))'
                  : undefined,
                animation: isCritical
                  ? 'ispwatch-incident-pulse 1.2s ease-in-out infinite'
                  : undefined,
              }}
            >
              {iconComponent}
            </Box>
            {simulationAffected && (
              <Box
                sx={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: '6px',
                  background: 'rgba(220, 38, 38, .35)',
                  border: '2px dashed #b91c1c',
                  animation: 'ispwatch-incident-pulse 1.6s ease-in-out infinite',
                  pointerEvents: 'none',
                  zIndex: 4,
                }}
              />
            )}
            {incidentCount > 0 && !inMaintenance && (
              <Box
                sx={{
                  position: 'absolute',
                  top: -PROJECTED_TILE_SIZE.height / 2,
                  right: -PROJECTED_TILE_SIZE.width / 4,
                  minWidth: 22,
                  height: 22,
                  px: 0.5,
                  borderRadius: 11,
                  background: incidentColor,
                  color: '#fff',
                  fontSize: 12,
                  fontWeight: 700,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 0 2px #fff, 0 2px 6px rgba(0,0,0,.35)',
                  zIndex: 5,
                  animation: 'ispwatch-incident-pulse 1.6s ease-in-out infinite',
                  transformOrigin: 'center',
                }}
              >
                {incidentCount > 99 ? '99+' : incidentCount}
              </Box>
            )}
            {inMaintenance && (
              <Box
                sx={{
                  position: 'absolute',
                  top: -PROJECTED_TILE_SIZE.height / 2,
                  right: -PROJECTED_TILE_SIZE.width / 4,
                  width: 24,
                  height: 24,
                  borderRadius: '50%',
                  background: '#a16207',
                  color: '#fff',
                  fontSize: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 0 2px #fff, 0 2px 6px rgba(0,0,0,.35)',
                  zIndex: 5,
                }}
                title={`Em manutenção até ${new Date(binding!.inMaintenanceUntil!).toLocaleString()}`}
              >
                🔧
              </Box>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
};
