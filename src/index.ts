import type {
  SetState,
  StateUpdate,
  QueuedUpdate,
  CallbackTypes,
  Effect,
} from "./types/state";

const hookState: unknown[] = [];
let hookIndex: number = 0;
const hookQueues: unknown[][] = [];
let isRenderScheduled: boolean = false;
let effectIndex: number = 0;
const effectDeps: (unknown[] | undefined)[] = [];
let pendingEffects: (() => void)[] = [];

const useEffect: Effect = (callback: () => void, deps?: unknown[]) => {
  const currentIndex = effectIndex;
  const prevDeps = effectDeps[currentIndex];
  const isDepsUndefined = deps === undefined;
  const isFirstRender = deps !== undefined && prevDeps === undefined;

  effectDeps[currentIndex] = isDepsUndefined ? undefined : deps;
  effectIndex++;

  if (isDepsUndefined || isFirstRender) {
    pendingEffects.push(callback);
    return;
  }

  if (prevDeps === undefined) return;

  if (prevDeps.length !== deps.length) {
    pendingEffects.push(callback);
    return;
  }

  for (let i = 0; i < deps.length; i++) {
    if (deps[i] !== prevDeps[i]) {
      pendingEffects.push(callback);
      return;
    }
  }
};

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

const App = (): CallbackTypes => {
  const [count, setCount] = useState<number>(0);
  const [isOpen, setIsOpen] = useState<boolean>(false);

  const increment = () => {
    setCount((prev) => prev + 1);
  };

  const incrementTwiceAndLog = () => {
    console.log("CALLBACK BEFORE:", count);

    setCount((prev) => prev + 1);
    setCount((prev) => prev + 1);

    console.log("CALLBACK AFTER:", count);
  };

  // useEffect(() => {
  //   console.log("effect: undefined deps");
  // });

  // useEffect(() => {
  //   console.log("effect: empty deps");
  // }, []);
  useEffect(() => {
    console.log("effect: count changed", count);
  }, [count]);

  const toggleIsOpen = () => {
    setIsOpen((prev) => !prev);
    console.log("isopen has changed");
  };

  const incrementToggleIncrementAndLog = () => {
    console.log("before:", count, isOpen);
    setCount((prev) => prev + 1);
    setIsOpen((prev) => !prev);
    setCount((prev) => prev + 1);
    console.log("after:", count, isOpen);
  };

  return {
    increment,
    toggleIsOpen,
    incrementTwiceAndLog,
    incrementToggleIncrementAndLog,
  };
};

const render = (): CallbackTypes => {
  if (hookQueues.length > 0) {
    console.log("COMMIT QUEUE STARTED");
  }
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
  if (isRenderScheduled) {
    console.log("COMMIT QUEUE FINISHED");
  }

  hookIndex = 0;
  effectIndex = 0;

  const actions = App();

  for (const effect of pendingEffects) {
    effect();
  }

  pendingEffects = [];

  return actions;
};

const appActions = render();
appActions.increment();
appActions.toggleIsOpen();
