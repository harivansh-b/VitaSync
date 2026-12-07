import React from 'react';
import Svg, { Line, Path } from 'react-native-svg';
import { useTheme } from './ThemeContext';

/** Two capsules crossing at 45 degrees; the overlap forms a drop. Geometry matches scripts/make-logo.py. */
const R = 23, D = 20.7, CX = 50, CY = 60.35, O = R / Math.SQRT2;
const drop = `M${CX} ${CY - R * Math.SQRT2} L${CX + O} ${CY - O} A${R} ${R} 0 1 1 ${CX - O} ${CY - O} Z`;

export default function Logo({ size = 40 }: { size?: number }) {
  const { isDarkMode } = useTheme();
  const [left, right, middle] = isDarkMode ? ['#2BA396', '#9BE3DA', '#FFFFFF'] : ['#0F766E', '#5CC8BD', '#12343B'];
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden>
      <Line x1={CX} y1={CY} x2={CX - D} y2={CY - D} stroke={left} strokeWidth={2 * R} strokeLinecap="round" />
      <Line x1={CX} y1={CY} x2={CX + D} y2={CY - D} stroke={right} strokeWidth={2 * R} strokeLinecap="round" />
      <Path d={drop} fill={middle} />
    </Svg>
  );
}
