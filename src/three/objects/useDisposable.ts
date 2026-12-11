import { useEffect } from "react";

interface Disposable {
  dispose: () => void;
}

/**
 * Disposes imperatively-created GPU resources (geometries, materials, textures)
 * when they are replaced or when the owning component unmounts. R3F only
 * auto-disposes resources declared as JSX children, not ones passed as props.
 */
export function useDisposable(
  ...resources: Array<Disposable | null | undefined>
): void {
  useEffect(
    () => () => {
      for (const resource of resources) {
        resource?.dispose();
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    resources,
  );
}
