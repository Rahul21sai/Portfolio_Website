import { useEffect, useState } from 'react';

export function useWebGLSupport(enabled: boolean): boolean | null {
  const [supported, setSupported] = useState<boolean | null>(enabled ? null : false);

  useEffect(() => {
    if (!enabled) {
      setSupported(false);
      return;
    }

    const canvas = document.createElement('canvas');
    const context =
      canvas.getContext('webgl2', { powerPreference: 'high-performance' }) ??
      canvas.getContext('webgl', { powerPreference: 'high-performance' });
    setSupported(Boolean(context));
    context?.getExtension('WEBGL_lose_context')?.loseContext();
  }, [enabled]);

  return supported;
}
