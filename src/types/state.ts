type QueuedUpdate<T> = (prev: T) => T;
type StateUpdate<T> = T | QueuedUpdate<T>;
type SetState<T> = (newValue: StateUpdate<T>) => void;

export type { SetState, StateUpdate, QueuedUpdate };
