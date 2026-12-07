/** One palette for the whole app. Text colours meet 4.5:1 on `background` and `card`. */
const light = {
  background: '#F4F8F7', card: '#FFFFFF', text: '#12343B', muted: '#547073', border: '#DCE8E6', outline: '#84999A',
  primary: '#0F766E', onPrimary: '#FFFFFF', soft: '#DDF1EE',
  warn: '#7A4A00', warnSoft: '#FFF0D6', danger: '#AD2F3B', dangerSoft: '#FBE6E8', onDanger: '#FFFFFF',
  panel: '#12343B', onPanel: '#F1FAF8', onPanelMuted: '#A9CBC8', panelAccent: '#9BE3DA', panelLine: '#2B5159',
};

export type Palette = typeof light;

const dark: Palette = {
  background: '#0C2024', card: '#132F35', text: '#E9F5F3', muted: '#A3BFBD', border: '#23464C', outline: '#64878A',
  primary: '#5CC8BD', onPrimary: '#0C2024', soft: '#1A4548',
  warn: '#FFCF87', warnSoft: '#3A2E17', danger: '#FF9EA3', dangerSoft: '#43242A', onDanger: '#0C2024',
  panel: '#17424A', onPanel: '#F1FAF8', onPanelMuted: '#B4D3D0', panelAccent: '#9BE3DA', panelLine: '#33646C',
};

export const Colors = { light, dark };
