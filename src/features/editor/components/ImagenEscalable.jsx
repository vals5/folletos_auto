import { useLayoutEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import Tiradores from "./Tiradores";

const MIN = 0.4;
const MAX = 2;

// Imagen que se agranda/achica sin salirse nunca de su módulo de la grilla.
export default function ImagenEscalable({ src, alt, escala = 1, activa, posicion, onCommit, onError }) {
  const ref = useRef(null);
  const [natural, setNatural] = useState(null);
  const [medida, setMedida] = useState(null);
  const [temporal, setTemporal] = useState(null);

  useLayoutEffect(() => {
    const el = ref.current;
    const modulo = el?.closest("[data-modulo]");
    if (!el || !modulo || !natural) return;

    const medir = () => {
      const c = el.getBoundingClientRect();
      const m = modulo.getBoundingClientRect();
      const zoom = c.width / el.offsetWidth || 1;
      const fit = Math.min(el.offsetWidth / natural.w, el.offsetHeight / natural.h);
      const w = natural.w * fit;
      const h = natural.h * fit;
      // Distancia del centro de la imagen al borde más cercano del módulo (con 2px de aire).
      const cx = (c.left + c.width / 2 - m.left) / zoom;
      const cy = (c.top + c.height / 2 - m.top) / zoom;
      const libreX = Math.min(cx, m.width / zoom - cx) - 2;
      const libreY = Math.min(cy, m.height / zoom - cy) - 2;
      const max = Math.max(MIN, Math.min(MAX, (2 * libreX) / w, (2 * libreY) / h));
      setMedida({ w, h, max });
    };

    medir();
    const ro = new ResizeObserver(medir);
    ro.observe(el);
    ro.observe(modulo);
    return () => ro.disconnect();
  }, [natural, posicion?.x, posicion?.y]);

  const actual = Math.min(temporal ?? escala, medida?.max ?? 1);

  return (
    <Box ref={ref} sx={{ width: "100%", height: "100%", position: "relative" }}>
      <Box
        data-marco
        sx={{
          position: "absolute",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          width: medida ? medida.w * actual : "100%",
          height: medida ? medida.h * actual : "100%",
        }}
      >
        <img
          src={src}
          alt={alt}
          crossOrigin="anonymous"
          decoding="sync"
          onLoad={(e) => setNatural({ w: e.target.naturalWidth, h: e.target.naturalHeight })}
          onError={onError}
          style={{ display: "block", width: "100%", height: "100%", objectFit: "contain", pointerEvents: "none", userSelect: "none" }}
        />
        {activa && medida && (
          <Tiradores
            escala={actual}
            min={MIN}
            max={medida.max}
            onChange={setTemporal}
            onCommit={async (v) => {
              await onCommit(v);
              setTemporal(null);
            }}
          />
        )}
      </Box>
    </Box>
  );
}
