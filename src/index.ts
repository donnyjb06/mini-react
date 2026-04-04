const persistantValues: [number, boolean] = [0, true];

const useState = () => {
  const setState = (newValue: number) => {
    persistantValues[0] = newValue;
  };

  return [persistantValues[0], setState] as const;
};

const App = () => {
  const [count, setCount] = useState();
  console.log(count);
};

const render = () => {
  App();
};

render();
render();
