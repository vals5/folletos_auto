import { useState, useRef } from "react";
import { Box } from "@mui/material";
import Tiradores from "./Tiradores";

// Escala máxima para que el elemento, creciendo desde su centro, no salga del módulo.
function maximoEnModulo(el, escala) {
  const m = el.closest("[data-modulo]")?.getBoundingClientRect();
  if (!m) return 2.5;
  const r = el.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const factor = Math.min((2 * Math.min(cx - m.left, m.right - cx)) / r.width, (2 * Math.min(cy - m.top, m.bottom - cy)) / r.height);
  return Math.max(escala, Math.min(2.5, escala * factor));
}

// Elemento arrastrable dentro de un módulo (modo "edición libre").
// Llama a onPositionChange({x, y}) al soltar, para que el padre guarde la posición.
export default function MovableElement({
  children,
  defaultPosition = { x: 0, y: 0 },
  isAbsolute = false,
  sx = {},
  disabled = false,
  onPositionChange,
  escala = 1,
  onScaleCommit, // si se pasa, el elemento muestra esquinas para escalarlo
}) {
  const [temporal, setTemporal] = useState(null);
  const actual = temporal ?? escala;
  const [pos, setPos] = useState(defaultPosition);
  const [prevDefault, setPrevDefault] = useState({ x: defaultPosition.x, y: defaultPosition.y });

  // Si cambia la posición guardada (otro módulo, reset, etc.) se sincroniza sin usar useEffect.
  if (prevDefault.x !== defaultPosition.x || prevDefault.y !== defaultPosition.y) {
    setPrevDefault({ x: defaultPosition.x, y: defaultPosition.y });
    setPos(defaultPosition);
  }

  const dragging = useRef(false);
  const latest = useRef(pos);

  const handlePointerDown = (e) => {
    if (disabled) return;
    e.stopPropagation();

    if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId);

    // El canvas puede estar con zoom (transform: scale): se convierte el movimiento del mouse a px del folleto.
    const rect = e.currentTarget.getBoundingClientRect();
    const scale = e.currentTarget.offsetWidth ? rect.width / e.currentTarget.offsetWidth : 1;

    dragging.current = false;
    const startMouse = { x: e.clientX, y: e.clientY };
    const startPos = { ...pos };

    // Cuánto se puede mover sin salirse del módulo (en px de pantalla).
    const el = e.currentTarget;
    const m = el.closest("[data-modulo]")?.getBoundingClientRect();
    const t = (el.querySelector("[data-marco]") || el).getBoundingClientRect();
    const limitar = (v, a, b) => Math.min(Math.max(a, b), Math.max(Math.min(a, b), v));

    const onPointerMove = (ev) => {
      if (Math.abs(ev.clientX - startMouse.x) > 3 || Math.abs(ev.clientY - startMouse.y) > 3) {
        dragging.current = true;
      }
      if (!dragging.current) return;
      ev.stopPropagation();

      const next = {
        x: startPos.x + (m ? limitar(ev.clientX - startMouse.x, m.left - t.left, m.right - t.right) : ev.clientX - startMouse.x) / scale,
        y: startPos.y + (m ? limitar(ev.clientY - startMouse.y, m.top - t.top, m.bottom - t.bottom) : ev.clientY - startMouse.y) / scale,
      };
      latest.current = next;
      setPos(next);
    };

    const onPointerUp = () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      if (dragging.current && onPositionChange) {
        onPositionChange({ x: Math.round(latest.current.x * 10) / 10, y: Math.round(latest.current.y * 10) / 10 });
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: false });
    window.addEventListener("pointerup", onPointerUp);
  };

  const styleProps = isAbsolute
    ? { position: "absolute", left: pos.x, top: pos.y, transform: `scale(${actual})`, zIndex: 99 }
    : { transform: `translate(${pos.x}px, ${pos.y}px) scale(${actual})`, position: "relative", zIndex: 50 };

  return (
    <Box
      onPointerDown={handlePointerDown}
      onClick={(e) => {
        if (dragging.current && !disabled) e.stopPropagation();
      }}
      sx={{
        display: "inline-flex",
        ...styleProps,
        cursor: disabled ? "inherit" : "grab",
        "&:active": { cursor: disabled ? "inherit" : "grabbing" },
        ...sx,
      }}
    >
      {children}
      {!disabled && onScaleCommit && (
        <Tiradores
          escala={actual}
          min={0.5}
          max={maximoEnModulo}
          onChange={setTemporal}
          onCommit={async (v) => {
            await onScaleCommit(v);
            setTemporal(null);
          }}
        />
      )}
    </Box>
  );
}
