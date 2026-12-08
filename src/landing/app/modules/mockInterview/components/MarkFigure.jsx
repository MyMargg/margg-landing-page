import React, { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import logo from "../../../images/mock-interview/margg-logo.png";
import { Mark } from "../mark";

/** MARK drawn once into a plain div; parents drive him through the ref: `ref.current.set(state, levels)`. */
const MarkFigure = forwardRef(({ id, className = "", initial = "idle" }, ref) => {
  const host = useRef(null);
  const mark = useRef(null);
  useEffect(() => {
    mark.current = new Mark(host.current, id, logo);
    mark.current.set(initial);
    return () => mark.current.set("idle");
  }, [id, initial]);
  useImperativeHandle(ref, () => ({
    set: (state, levels = null) => mark.current?.set(state, levels),
    get state() { return host.current?.dataset.state; },
    get host() { return host.current; },
  }), []);
  return <div ref={host} className={className} data-mark={id} />;
});

MarkFigure.displayName = "MarkFigure";
export default MarkFigure;
