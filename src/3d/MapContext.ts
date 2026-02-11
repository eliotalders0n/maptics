import { createContext } from 'react';

export interface MapProjection {
  center: [number, number];
  scale: number;
}

export interface MapContextType {
  projection: MapProjection | null;
}

export const MapContext = createContext<MapContextType>({ projection: null });
