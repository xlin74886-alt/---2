/**
 * Native Detector Module Type Definitions
 */

export interface DetectionBox {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  classId: number;
  className: string;
}

export interface DetectionResult {
  success: boolean;
  detections: DetectionBox[];
  message?: string;
}

/**
 * Native Detector Module
 */
export const initModel: (modelPath: string) => boolean;
export const detect: (imageBase64: string) => DetectionResult;
export const setConfidenceThreshold: (threshold: number) => void;
export const setIouThreshold: (threshold: number) => void;
export const release: () => void;
