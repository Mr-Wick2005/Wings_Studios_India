import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface RouteTransitionContextValue {
  /** True while SlateTransition is actively covering/uncovering a route change. */
  isTransitioning: boolean;
  /** Increments every time a route transition completes so ScrollTriggers recreate cleanly. */
  transitionEpoch: number;
  beginTransition: () => void;
  completeTransition: () => void;
}

const RouteTransitionContext = createContext<RouteTransitionContextValue>({
  isTransitioning: false,
  transitionEpoch: 0,
  beginTransition: () => {},
  completeTransition: () => {},
});

export function RouteTransitionProvider({ children }: { children: ReactNode }) {
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [transitionEpoch, setTransitionEpoch] = useState(0);

  const beginTransition = useCallback(() => {
    setIsTransitioning(true);
  }, []);

  const completeTransition = useCallback(() => {
    setIsTransitioning(false);
    setTransitionEpoch((n) => n + 1);
  }, []);

  const value = useMemo(
    () => ({
      isTransitioning,
      transitionEpoch,
      beginTransition,
      completeTransition,
    }),
    [isTransitioning, transitionEpoch, beginTransition, completeTransition],
  );

  return (
    <RouteTransitionContext.Provider value={value}>
      {children}
    </RouteTransitionContext.Provider>
  );
}

export function useRouteTransition() {
  return useContext(RouteTransitionContext);
}
