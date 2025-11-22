export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export interface ModelingResponse {
  stepByStepGuide: string;
  maxScriptCode: string;
  topologyNotes: string;
}

export interface ImageRef {
  file: File;
  previewUrl: string;
  type: 'front' | 'side';
}
