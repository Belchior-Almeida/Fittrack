import { definePreset } from '@primeuix/themes';
import Aura from '@primeuix/themes/aura';

export const FitTrackPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50:  '#EEF6F4', 100: '#D6EBE6', 200: '#B0D9CF', 300: '#84C3B5',
      400: '#5DAB9A', 500: '#3E9384', 600: '#31766B', 700: '#2A5E56',
      800: '#244B45', 900: '#1F3E3A', 950: '#0F2320'
    },
    colorScheme: {
      light: {
        surface: {
          0:   '#FFFFFF',
          50:  '#F7F9F8',
          100: '#EDF1EF',
          200: '#DDE4E1',
          300: '#C5CFCB',
          400: '#9AA8A3',
          500: '#738079',
          600: '#586460',
          700: '#45504C',
          800: '#2F3835',
          900: '#1D2422',
          950: '#121715'
        },
        primary: {
          color:         '{primary.500}',
          contrastColor: '#ffffff',
          hoverColor:    '{primary.600}',
          activeColor:   '{primary.700}'
        },
        content: {
          background:  '{surface.0}',
          borderColor: '{surface.200}'
        },
        text: {
          color:      '{surface.800}',
          mutedColor: '{surface.500}'
        }
      },
      dark: {
        surface: {
          0:   '#121715',
          50:  '#1D2422',
          100: '#2F3835',
          200: '#45504C',
          300: '#586460',
          400: '#738079',
          500: '#9AA8A3',
          600: '#C5CFCB',
          700: '#DDE4E1',
          800: '#EDF1EF',
          900: '#F7F9F8',
          950: '#FFFFFF'
        },
        primary: {
          color:         '{primary.400}',
          contrastColor: '#ffffff',
          hoverColor:    '{primary.300}',
          activeColor:   '{primary.200}'
        },
        content: {
          background:  '{surface.50}',
          borderColor: '{surface.200}'
        },
        text: {
          color:      '{surface.900}',
          mutedColor: '{surface.500}'
        }
      }
    }
  },
  components: {
    datatable: {
      colorScheme: {
        dark: {
          row: {
            stripedBackground: '{surface.100}'
          },
          headerCell: {
            background:   '{surface.0}',
            borderColor:  '{surface.200}'
          }
        }
      }
    }
  }
});
