import { useRef, useState } from "react";

type UseSwipeStepsOptions = {
  step: number;
  stepCount: number;
  onStepChange: (step: number) => void;
};

type Gesture = {
  pointerId: number;
  startX: number;
  startY: number;
  startTime: number;
  locked: boolean;
};

const LOCK_THRESHOLD_PX = 10;
const DISTANCE_RATIO = 0.25;
const VELOCITY_THRESHOLD = 0.5; // px/ms
const EDGE_RESISTANCE = 0.3;
const IGNORED_TARGETS = "input, textarea, select, [contenteditable]";

// Touch/pen swipe between carousel steps. Mouse is ignored (desktop has buttons),
// and gestures starting in editable fields are left to caret/selection handling.
export const useSwipeSteps = ({ step, stepCount, onStepChange }: UseSwipeStepsOptions) => {
  const gesture = useRef<Gesture | null>(null);
  const suppressClick = useRef(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const reset = () => {
    gesture.current = null;
    setIsDragging(false);
    setDragOffset(0);
  };

  const onPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (event.pointerType === "mouse") return;
    if ((event.target as HTMLElement).closest(IGNORED_TARGETS)) return;
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startTime: event.timeStamp,
      locked: false,
    };
  };

  const onPointerMove = (event: React.PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    const dx = event.clientX - g.startX;
    const dy = event.clientY - g.startY;

    if (!g.locked) {
      if (Math.abs(dy) > LOCK_THRESHOLD_PX && Math.abs(dy) >= Math.abs(dx)) {
        gesture.current = null; // vertical scroll wins
        return;
      }
      if (Math.abs(dx) <= LOCK_THRESHOLD_PX) return;
      g.locked = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      setIsDragging(true);
    }

    const pastStart = step === 0 && dx > 0;
    const pastEnd = step === stepCount - 1 && dx < 0;
    setDragOffset(pastStart || pastEnd ? dx * EDGE_RESISTANCE : dx);
  };

  const onPointerUp = (event: React.PointerEvent<HTMLElement>) => {
    const g = gesture.current;
    if (!g || g.pointerId !== event.pointerId) return;
    if (g.locked) {
      // Browsers don't always fire a click after a drag; expire the guard so
      // it can't swallow the user's next real tap.
      suppressClick.current = true;
      setTimeout(() => (suppressClick.current = false), 300);
      const dx = event.clientX - g.startX;
      const elapsed = Math.max(event.timeStamp - g.startTime, 1);
      const width = event.currentTarget.clientWidth;
      const isSwipe =
        Math.abs(dx) > width * DISTANCE_RATIO ||
        Math.abs(dx) / elapsed > VELOCITY_THRESHOLD;
      if (isSwipe) {
        const next = Math.min(stepCount - 1, Math.max(0, step + (dx < 0 ? 1 : -1)));
        if (next !== step) onStepChange(next);
      }
    }
    reset();
  };

  // A recognised swipe must not also press whatever the finger lifted over.
  const onClickCapture = (event: React.MouseEvent<HTMLElement>) => {
    if (!suppressClick.current) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    dragOffset,
    isDragging,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: reset,
      onClickCapture,
    },
  };
};
