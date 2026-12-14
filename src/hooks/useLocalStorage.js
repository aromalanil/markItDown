import { useState } from "react";

const useLocalStorage = (key, initialValue, validate) => {
  const [storedValue, setStoredValue] = useState(() =>
    getItem(key, initialValue, validate)
  );

  const setValue = (value) => {
    try {
      const valueToStore =
        value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.log(error);
    }
  };

  return [storedValue, setValue];
};

const getItem = (key, initialValue, validate) => {
  try {
    const item = window.localStorage.getItem(key);
    if (!item) {
      return initialValue;
    }
    const parsed = JSON.parse(item);
    if (parsed === null || parsed === undefined) {
      return initialValue;
    }
    if (validate && !validate(parsed)) {
      return initialValue;
    }
    return parsed;
  } catch (error) {
    console.log(error);
    return initialValue;
  }
};

export default useLocalStorage;
