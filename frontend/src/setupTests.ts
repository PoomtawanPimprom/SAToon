// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// jsdom has no matchMedia, which antd needs. A plain function is used because
// react-scripts resets jest mocks before every test.
window.matchMedia = (query: string) =>
  ({
    matches: false,
    media: query,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  } as unknown as MediaQueryList);

// jsdom lacks these too; react-router needs them.
Object.assign(global, { TextDecoder, TextEncoder });
