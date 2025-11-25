import { Frame, Page, PageFaultEvent } from '../types/memory';

export class PageReplacementSimulator {
  private frames: Frame[];
  private pages: Map<number, Page>;
  private pageFaults: number = 0;
  private pageHits: number = 0;
  private totalReferences: number = 0;
  private events: PageFaultEvent[] = [];
  private fifoQueue: number[] = [];
  private accessHistory: Map<number, number> = new Map();

  constructor(frameCount: number) {
    this.frames = Array.from({ length: frameCount }, (_, i) => ({
      id: i,
      pageId: null,
      isEmpty: true,
    }));
    this.pages = new Map();
  }

  accessPage(pageId: number, algorithm: 'FIFO' | 'LRU'): boolean {
    this.totalReferences++;
    this.accessHistory.set(pageId, this.totalReferences);

    const pageInMemory = this.frames.some(frame => frame.pageId === pageId);

    if (pageInMemory) {
      this.pageHits++;
      const page = this.pages.get(pageId);
      if (page) {
        page.lastAccessed = this.totalReferences;
      }
      return false;
    }

    this.pageFaults++;
    const emptyFrame = this.frames.find(frame => frame.isEmpty);

    if (emptyFrame) {
      this.loadPageIntoFrame(pageId, emptyFrame.id);
      if (algorithm === 'FIFO') {
        this.fifoQueue.push(emptyFrame.id);
      }
      this.events.push({
        pageId,
        timestamp: this.totalReferences,
        algorithm,
      });
      return true;
    }

    const victimFrameId = algorithm === 'FIFO'
      ? this.selectVictimFIFO()
      : this.selectVictimLRU();

    const victimFrame = this.frames[victimFrameId];
    const replacedPageId = victimFrame.pageId!;

    this.loadPageIntoFrame(pageId, victimFrameId);

    this.events.push({
      pageId,
      timestamp: this.totalReferences,
      replacedPageId,
      algorithm,
    });

    return true;
  }

  private selectVictimFIFO(): number {
    const victimFrameId = this.fifoQueue.shift()!;
    this.fifoQueue.push(victimFrameId);
    return victimFrameId;
  }

  private selectVictimLRU(): number {
    let oldestAccess = Infinity;
    let victimFrameId = 0;

    this.frames.forEach(frame => {
      if (frame.pageId !== null) {
        const page = this.pages.get(frame.pageId);
        const lastAccessed = page?.lastAccessed || 0;
        if (lastAccessed < oldestAccess) {
          oldestAccess = lastAccessed;
          victimFrameId = frame.id;
        }
      }
    });

    return victimFrameId;
  }

  private loadPageIntoFrame(pageId: number, frameId: number): void {
    this.frames[frameId] = {
      id: frameId,
      pageId,
      isEmpty: false,
    };

    if (!this.pages.has(pageId)) {
      this.pages.set(pageId, {
        id: pageId,
        data: `Page ${pageId}`,
        frameNumber: frameId,
        lastAccessed: this.totalReferences,
        loadTime: this.totalReferences,
      });
    } else {
      const page = this.pages.get(pageId)!;
      page.frameNumber = frameId;
      page.lastAccessed = this.totalReferences;
    }
  }

  getFrames(): Frame[] {
    return [...this.frames];
  }

  getPages(): Page[] {
    return Array.from(this.pages.values());
  }

  getStats() {
    return {
      totalReferences: this.totalReferences,
      pageFaults: this.pageFaults,
      pageHits: this.pageHits,
      hitRate: this.totalReferences > 0
        ? (this.pageHits / this.totalReferences) * 100
        : 0,
      faultRate: this.totalReferences > 0
        ? (this.pageFaults / this.totalReferences) * 100
        : 0,
    };
  }

  getEvents(): PageFaultEvent[] {
    return [...this.events];
  }

  reset(): void {
    this.frames.forEach(frame => {
      frame.pageId = null;
      frame.isEmpty = true;
    });
    this.pages.clear();
    this.pageFaults = 0;
    this.pageHits = 0;
    this.totalReferences = 0;
    this.events = [];
    this.fifoQueue = [];
    this.accessHistory.clear();
  }
}
