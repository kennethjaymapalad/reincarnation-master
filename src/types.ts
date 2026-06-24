export type AIRealm = 'dreamscape' | 'cyber_abyss' | 'geometric_void' | 'eternal_archive' | 'aether_gardens';

export interface IllusionData {
  id: string;
  seed: number;
  seedName: string;
  realm: AIRealm;
  title: string;
  narrative: string;
  colorPalette: string[];
  svgArt: string;
  coordinates: {
    x: number;
    y: number;
    z: number;
  };
  createdAt: string;
  isBackup: boolean;
}

export interface QueuedTask {
  seed: number;
  realm: AIRealm;
  isBackup: boolean;
  createdAt: string;
}

export interface ServerStateResponse {
  illusions: IllusionData[];
  queue: QueuedTask[];
  afkMode: boolean;
  backupMemoryCount: number;
  statusMessage: string;
  logs: string[];
}
