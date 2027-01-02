// Brings one part of a Screen to the top, such as the question that was tapped in a report.
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import type { ScrollViewInstance, ViewInstance } from 'react-native';
import { space } from '../theme';

/** To a part, to the very top, or (null) no longer anywhere. */
type Bring = (to: ViewInstance | 'top' | null) => void;
export const BringContext = createContext<Bring>(() => undefined);
export const ScrollTargetProvider = BringContext.Provider;

/**
 * The scroll side, for Screen. The target stays in place while the content above it still grows
 * (maths is measured after it is drawn), until the user scrolls.
 */
export function useScrollTarget(scrollRef: React.RefObject<ScrollViewInstance | null>) {
  const contentRef = useRef<ViewInstance>(null);
  const target = useRef<ViewInstance | null>(null);
  const handlers = useMemo(() => {
    const place = () => {
      const content = contentRef.current;
      if (!target.current || !content) return;
      target.current.measureLayout(content, (_x, y) =>
        scrollRef.current?.scrollTo({ y: Math.max(0, y - space(4)), animated: false }),
      );
    };
    return {
      bring: (to: ViewInstance | 'top' | null) => {
        target.current = to === 'top' ? null : to;
        if (to === 'top') scrollRef.current?.scrollTo({ y: 0, animated: false });
        place();
      },
      onContentSizeChange: place,
      onScrollBeginDrag: () => {
        target.current = null;
      },
    };
  }, [scrollRef]);
  return { contentRef, ...handlers };
}

/** `request` names the wish to see this part: each new value brings it to the top again. */
export function ScrollTarget({ request, children }: { request?: number; children: ReactNode }) {
  const bring = useContext(BringContext);
  const ref = useRef<ViewInstance>(null);
  useEffect(() => {
    if (request === undefined) return undefined;
    bring(ref.current);
    return () => bring(null);
  }, [bring, request]);
  return <View ref={ref}>{children}</View>;
}
