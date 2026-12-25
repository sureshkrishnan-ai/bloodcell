// `nsh/mobile`: phone-only APIs; on the desktop they do nothing.
export const BackHandler = { on() { return () => {}; }, exit() {} };
