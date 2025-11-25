export interface Page {
  id: number;
  data: string;
  frameNumber: number | null;
  lastAccessed?: number;
  loadTime?: number;
}

export interface Frame {
  id: number;
  pageId: number | null;
  isEmpty: boolean;
}

export interface Segment {
  id: number;
  name: string;
  base: number;
  limit: number;
  data: string;
}

export interface MemoryState {
  frames: Frame[];
  pages: Page[];
  segments?: Segment[];
  freeMemory: number;
  usedMemory: number;
}

export interface PageFaultEvent {
  pageId: number;
  timestamp: number;
  replacedPageId?: number;
  algorithm: 'FIFO' | 'LRU';
}

export type SimulationType = 'paging' | 'segmentation' | 'virtual_memory';
export type PageReplacementAlgorithm = 'FIFO' | 'LRU';

export interface SimulationConfig {
  type: SimulationType;
  memorySize: number;
  pageSize: number;
  frameCount: number;
  algorithm?: PageReplacementAlgorithm;
}

export interface SimulationStats {
  totalReferences: number;
  pageFaults: number;
  pageHits: number;
  hitRate: number;
  faultRate: number;
}
