"use client";
export default function PickerInput(props) {
  return (
    <input
      {...props}
      onClick={(event) => {
        props.onClick?.(event);
        try {
          event.currentTarget.showPicker?.();
        } catch {
          /* Native keyboard entry remains available where showPicker is unsupported. */
        }
      }}
    />
  );
}
