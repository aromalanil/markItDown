import { useState, type Dispatch, type SetStateAction } from "react";

type Validator<T> = (value: unknown) => value is T;

const getItem = <T>(
  key: string,
  initialValue: T,
  validate?: Validator<T>
): T => {
  try {
    const item = window.localStorage.getItem(key);
    if (!item) {
      return initialValue;
    }
    const parsed: unknown = JSON.parse(item);
    if (parsed === null || parsed === undefined) {
      return initialValue;
    }
    if (validate && !validate(parsed)) {
      return initialValue;
    }
    return parsed as T;
  } catch (error) {
    console.log(error);
    return initialValue;
  }
};

const useLocalStorage = <T>(
  key: string,
  initialValue: T,
  validate?: Validator<T>
): [T, Dispatch<SetStateAction<T>>] => {
  const [storedValue, setStoredValue] = useState<T>(() =>
    getItem(key, initialValue, validate)
  );

  const setValue: Dispatch<SetStateAction<T>> = (value) => {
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

export default useLocalStorage;
