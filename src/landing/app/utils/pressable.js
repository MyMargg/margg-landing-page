// Makes a non-button element keyboard-operable: focusable, announced as a button, Enter/Space activate.
// Usage: <div {...pressable(onOpen)}>. Prefer a real <button> for new code.
export const pressable = (handler) =>
  handler
    ? {
        role: "button",
        tabIndex: 0,
        onClick: handler,
        onKeyDown: (event) => {
          if ((event.key === "Enter" || event.key === " ") && event.target === event.currentTarget) {
            event.preventDefault();
            handler(event);
          }
        },
      }
    : {};
