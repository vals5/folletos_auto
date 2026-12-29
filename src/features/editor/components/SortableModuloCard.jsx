import { Box } from "@mui/material";
import { useDraggable } from "@dnd-kit/core";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { CSS } from "@dnd-kit/utilities";
import MiniProducto from "./MiniProducto";
import PrecioStarburst from "./PrecioStarburst";
import FooterUploader from "./FooterUploader";
import { useEditor } from "../context/EditorContext";
import { TAMANO_SIZE, FONDO_COLORS, BORDER_STYLES } from "../../../config/editorTheme";

export default function SortableModuloCard({ modulo, isSelected, onClick }) {
  const { grid, onUpdateModulo } = useEditor();
  const isFreeEdit = Boolean(modulo.edicion_libre);

  // Con edición libre activa se deshabilita el arrastre de la tarjeta en la grilla.
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({
    id: modulo.id,
    data: { modulo },
  });

  const colSpan = modulo.colSpan || 1;
  const rowSpan = modulo.rowSpan || 1;

  const pos = modulo.posicion || 0;
  const rowStart = Math.floor(pos / grid.cols) + 1;
  const colStart = (pos % grid.cols) + 1;

  const style = {
    position: "relative",
    transform: CSS.Translate.toString(transform),
    opacity: isDragging ? 0.8 : 1,
    gridColumn: `${colStart} / span ${colSpan}`,
    gridRow: `${rowStart} / span ${rowSpan}`,
    zIndex: isDragging ? 50 : 10,
    width: "100%",
    height: "100%",
    boxSizing: "border-box",
  };

  // El módulo se mueve en la grilla SOLO desde esta manija; el resto queda para sus elementos.
  const manija = (
    <Box
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      className="manija"
      data-export-ignore="true"
      aria-label="Mover módulo"
      title="Mover módulo en la grilla"
      sx={{
        position: "absolute", top: 1, left: 1, zIndex: 130, width: 13, height: 13,
        display: isSelected || isDragging ? "flex" : "none", alignItems: "center", justifyContent: "center",
        bgcolor: "#1d4ed8", color: "#fff", borderRadius: "3px", cursor: "grab", touchAction: "none",
      }}
    >
      <DragIndicatorIcon sx={{ fontSize: 11 }} />
    </Box>
  );

  const handleCardClick = (e) => {
    e.stopPropagation();
    // Un clic dentro de un campo editable (ej. el legal del pie) no debe cerrarlo.
    if (e.target.closest?.("input, textarea, [contenteditable='true']")) return;
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
    if (onClick) onClick();
  };

  if (modulo.formato === "footer") {
    return (
      <Box
        ref={setNodeRef}
        style={{
          ...style,
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-end",
          cursor: "default",
          border: "2px solid transparent",
          borderRadius: "4px",
        }}
        onClick={handleCardClick}
        sx={{ "&:hover .manija": { display: "flex" } }}
      >
        {manija}
        <FooterUploader />
      </Box>
    );
  }

  const size = TAMANO_SIZE[modulo.tamano] || TAMANO_SIZE.S;

  const isBgRed = modulo.fondo_modulo === "rojo" || modulo.fondo_modulo === "red";
  const bgColor = FONDO_COLORS[isBgRed ? "red" : modulo.fondo_modulo] ?? FONDO_COLORS.empty;
  const borderStyle = BORDER_STYLES[modulo.estilo_borde] || "1px solid #e2e8f0";
  const textColor = isBgRed ? "#ffffff" : "#000000";

  const handlePositionChange = (campo, nuevaPos) => onUpdateModulo(modulo.id, { [campo]: nuevaPos });

  return (
    <Box
      ref={setNodeRef}
      data-modulo
      style={{
        ...style,
        backgroundColor: bgColor,
        borderRadius: "4px",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        cursor: "default",
        position: "relative",
        border: borderStyle,
      }}
      onClick={handleCardClick}
      sx={{ "&:hover .manija": { display: "flex" } }}
    >
      {manija}
      <Box
        sx={{
            flex: 1,
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: colSpan > 1 ? "row" : "column",
            alignItems: "center",
            justifyContent: "center",
            position: "relative",
            p: 0.5,
            gap: 0.5,
            boxSizing: "border-box",
          }}
        >
          <MiniProducto
            producto={modulo.productos}
            imgOverride={modulo.img_override}
            esPromo={Boolean(modulo.es_promo_3x1)}
            nombreOverride={modulo.nombre_override}
            descripcionOverride={modulo.descripcion_override}
            precioRegularOverride={modulo.precio_regular_override}
            textColor={textColor}
            edicionLibre={isFreeEdit || isSelected}
            posImagen={modulo.pos_imagen}
            posTexto={modulo.pos_texto}
            escalaImagen={modulo.escala_imagen}
            seleccionado={isSelected}
            escalaTexto={modulo.escala_texto}
            onPositionChange={handlePositionChange}
            colSpan={colSpan}
            rowSpan={rowSpan}
          />
      </Box>

      {/* Contorno de selección: es una capa aparte para no mover el contenido y no salir en la exportación */}
      {(isSelected || isFreeEdit) && (
        <Box
          data-export-ignore="true"
          aria-hidden
          sx={{
            position: "absolute",
            inset: 0,
            pointerEvents: "none",
            zIndex: 100,
            borderRadius: "4px",
            border: "2px",
            borderStyle: isFreeEdit ? "dashed" : "solid",
            borderColor: isFreeEdit ? "success.main" : "primary.main",
          }}
        />
      )}

      <PrecioStarburst
        precio={modulo.precio}
        tipoPrecio={modulo.tipo_precio}
        size={size}
        colSpan={colSpan}
        rowSpan={rowSpan}
        isBgRed={isBgRed}
        edicionLibre={isFreeEdit || isSelected}
        escala={modulo.escala_precio}
        onScaleCommit={(v) => handlePositionChange("escala_precio", v)}
        posPrecio={modulo.pos_precio}
        onPositionChange={(nuevaPos) => handlePositionChange("pos_precio", nuevaPos)}
      />
    </Box>
  );
}
