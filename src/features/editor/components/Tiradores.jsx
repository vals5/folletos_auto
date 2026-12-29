import { Box } from "@mui/material";

// Cuatro esquinas tipo Canva. Arrastrar desde una esquina escala en proporción, desde el centro.
export default function Tiradores({ escala, min, max, onChange, onCommit }) {
  const empezar = (e) => {
    e.stopPropagation(); // que no arrastre la tarjeta ni el elemento
    e.preventDefault();
    const r = e.currentTarget.parentElement.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const cy = r.top + r.height / 2;
    const inicial = Math.hypot(e.clientX - cx, e.clientY - cy) || 1;
    let valor = escala;
    const tope = typeof max === "function" ? max(e.currentTarget.parentElement.parentElement, escala) : max;

    const mover = (ev) => {
      const nueva = (escala * Math.hypot(ev.clientX - cx, ev.clientY - cy)) / inicial;
      valor = Math.round(Math.min(tope, Math.max(min, nueva)) * 100) / 100;
      onChange(valor);
    };
    const soltar = () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
      if (valor !== escala) onCommit(valor);
      else onChange(null);
    };
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
  };

  return (
    <Box data-export-ignore="true" sx={{ position: "absolute", inset: 0, border: "1px solid #7c3aed", pointerEvents: "none", zIndex: 120 }}>
      {["nw", "ne", "sw", "se"].map((p) => (
        <Box
          key={p}
          onPointerDown={empezar}
          onClick={(e) => e.stopPropagation()}
          sx={{
            position: "absolute",
            width: 6,
            height: 6,
            borderRadius: "50%",
            bgcolor: "#fff",
            border: "1px solid #7c3aed",
            pointerEvents: "auto",
            touchAction: "none",
            cursor: `${p}-resize`,
            [p[0] === "n" ? "top" : "bottom"]: -1,
            [p[1] === "w" ? "left" : "right"]: -1,
          }}
        />
      ))}
    </Box>
  );
}
