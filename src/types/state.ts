type QueuedUpdate<T> = (prev: T) => T;
type StateUpdate<T> = T | QueuedUpdate<T>;
type SetState<T> = (newValue: StateUpdate<T>) => void;
type Callback = () => void;
type CallbackTypes = {
  incrementTwiceAndLog: Callback;
  incrementToggleIncrementAndLog: Callback;
  increment: Callback;
  toggleIsOpen: Callback;
};
type Effect = (callback: () => void, deps?: unknown[]) => void;

export type { SetState, StateUpdate, QueuedUpdate, CallbackTypes, Effect };
