import React from 'react';
import { GlobalStyles as MUIGlobalStyles } from '@mui/material';
import 'react-quill/dist/quill.snow.css';

export const GlobalStyles = () => {
  return (
    <MUIGlobalStyles
      styles={{
        div: {
          boxSizing: 'border-box'
        },
        '@keyframes ispwatch-connector-flow': {
          to: { strokeDashoffset: -40 }
        },
        '@keyframes ispwatch-incident-pulse': {
          '0%, 100%': {
            transform: 'scale(1)',
            boxShadow: '0 0 0 2px #fff, 0 0 0 0 rgba(220, 38, 38, .6)'
          },
          '50%': {
            transform: 'scale(1.08)',
            boxShadow: '0 0 0 2px #fff, 0 0 0 6px rgba(220, 38, 38, 0)'
          }
        }
      }}
    />
  );
};
