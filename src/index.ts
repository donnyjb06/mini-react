import type { SetState, StateUpdate, QueuedUpdate } from "./types/state";

const hookState: unknown[] = [];
let hookIndex: number = 0;
const hookQueues: unknown[][] = [];
let isRenderScheduled: boolean = false;

const useState = <T>(initialValue: T): [T, SetState<T>] => {
  const stateIndex = hookIndex;

  if (hookState[stateIndex] === undefined) {
    hookState[stateIndex] = initialValue;
  }

  const setState: SetState<T> = (newValue: StateUpdate<T>) => {
    const queuedUpdate: QueuedUpdate<T> =
      typeof newValue === "function"
        ? (newValue as (prev: T) => T)
        : (_prev: T) => newValue;

    if (hookQueues[stateIndex] === undefined) {
      hookQueues[stateIndex] = [];
    }

    const queuedUpdates = hookQueues[stateIndex] as QueuedUpdate<T>[];
    queuedUpdates.push(queuedUpdate);

    if (!isRenderScheduled) {
      isRenderScheduled = true;

      setTimeout(() => {
        render();
        isRenderScheduled = false;
      }, 0);
    }
  };
  hookIndex++;

  return [hookState[stateIndex] as T, setState] as const;
};

const App = (): {
  increment: () => void;
  toggleIsOpen: () => void;
  incrementTwice: () => void;
} => {
  const [count, setCount] = useState<number>(0);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  console.log(count, isOpen);

  const increment = () => {
    setCount((prev) => prev + 1);
  };

  const incrementTwice = () => {
    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);
  };

  const toggleIsOpen = () => {
    setIsOpen((prev) => !prev);
  };

  return { increment, toggleIsOpen, incrementTwice };
};

const render = (): {
  increment: () => void;
  toggleIsOpen: () => void;
  incrementTwice: () => void;
} => {
  for (let i = 0; i < hookQueues.length; i++) {
    const queuedUpdates = hookQueues[i] as QueuedUpdate<unknown>[];
    if (!queuedUpdates || queuedUpdates.length < 1) {
      continue;
    }

    let stateAccumulator = hookState[i];
    for (const queuedUpdate of queuedUpdates) {
      stateAccumulator = queuedUpdate(stateAccumulator);
    }
    hookState[i] = stateAccumulator;
    hookQueues[i] = [];
  }
  hookIndex = 0;
  return App();
};

const appActions = render();
appActions.incrementTwice();
appActions.toggleIsOpen();
