// Names a place on a screen that the first-time tour can light up (docs/adr/0196).
import { useContext, useEffect, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import type { ViewInstance } from 'react-native';
import { addTourTarget, type TourTargetId } from '../tourTargets';
import { BringContext } from './ScrollTarget';

export interface TourTargetProps {
  /** Left out, the place has no name: for the rows after the first of a list. */
  id?: TourTargetId;
  /** More room to light up, such as the label under a tab's icon. */
  growX?: number;
  growBottom?: number;
  children: ReactNode;
}

export function TourTarget({ id, growX = 0, growBottom = 0, children }: TourTargetProps) {
  const ref = useRef<ViewInstance>(null);
  const bring = useContext(BringContext);
  useEffect(() => {
    if (!id) return undefined;
    return addTourTarget(id, {
      node: () => ref.current,
      scroll: (to) => bring(to === 'here' ? ref.current : to === 'top' ? 'top' : null),
      grow: { x: growX, bottom: growBottom },
    });
  }, [id, bring, growX, growBottom]);
  return (
    <View ref={ref} collapsable={false}>
      {children}
    </View>
  );
}
