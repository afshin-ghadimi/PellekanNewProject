type MathJaxV2Hub = {
  Config?: (config: Record<string, unknown>) => void;
  Queue: (...args: unknown[]) => void;
};

type MathJaxV2 = {
  Hub: MathJaxV2Hub;
  InputJax?: {
    TeX?: unknown;
  };
};

declare global {
  interface Window {
    MathJax?: MathJaxV2;
  }
}

export {};
