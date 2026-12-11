import { useRef, useState } from "react";
import { homeBlocks } from "./home-layout.js";

export function HomeEditor({ layout, setLayout, onEditCover, editingCover }) {
  const list = useRef(null);
  const drag = useRef(null);
  const [dragged, setDragged] = useState(null);
  const [announcement, setAnnouncement] = useState("");

  function move(id, index) {
    setLayout((current) => {
      const from = current.findIndex((block) => block.id === id);
      if (from === index || index < 0 || index >= current.length) return current;
      const next = [...current];
      const [block] = next.splice(from, 1);
      next.splice(index, 0, block);
      return next;
    });
  }

  function beginDrag(event, id) {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    list.current.setPointerCapture(event.pointerId);
    drag.current = { id, pointer: event.pointerId };
    setDragged(id);
  }

  function followPointer(event) {
    if (drag.current?.pointer !== event.pointerId) return;
    const rows = [...list.current.children];
    const index = rows.findIndex((row) => {
      const box = row.getBoundingClientRect();
      return event.clientY < box.top + box.height;
    });
    move(drag.current.id, index < 0 ? rows.length - 1 : index);
  }

  function finishDrag(event) {
    if (drag.current?.pointer !== event.pointerId) return;
    setAnnouncement(`${homeBlocks[drag.current.id]} na posição ${layout.findIndex((block) => block.id === drag.current.id) + 1}.`);
    drag.current = null;
    setDragged(null);
  }

  return (
    <section className="home-editor" aria-labelledby="home-editor-heading">
      <h3 id="home-editor-heading">Blocos da home</h3>
      <p>Arraste para reordenar ou use as setas. Marque os blocos que quer exibir.</p>
      <ol ref={list} className="home-editor__list" aria-label="Ordem dos blocos da home"
        onPointerMove={followPointer} onPointerUp={finishDrag} onPointerCancel={finishDrag} onLostPointerCapture={finishDrag}>
        {layout.map(({ id, enabled }, index) => (
          <li key={id} data-dragging={dragged === id || undefined} data-disabled={!enabled || undefined}>
            <span className="home-editor__handle" aria-hidden="true"
              onPointerDown={(event) => beginDrag(event, id)}>⠿</span>
            <div className="home-editor__block">
              <label className="home-editor__visibility">
                <input type="checkbox" checked={enabled} aria-label={`Exibir ${homeBlocks[id]}`}
                  onChange={(event) => {
                    const checked = event.target.checked;
                    setLayout((current) => current.map((block) => block.id === id ? { ...block, enabled: checked } : block));
                  }} />
                {id !== "inicio" && <span>{homeBlocks[id]}</span>}
              </label>
              {id === "inicio" ? <button type="button" className="home-editor__edition" onClick={onEditCover}
                aria-label="Editar bloco Capa" aria-expanded={editingCover} aria-controls={editingCover ? "editar-capa" : undefined}>Capa</button>
                : null}
            </div>
            <div className="home-editor__arrows">
              <button type="button" aria-label={`Subir ${homeBlocks[id]}`} disabled={index === 0}
                onClick={() => { move(id, index - 1); setAnnouncement(`${homeBlocks[id]} na posição ${index}.`); }}>↑</button>
              <button type="button" aria-label={`Descer ${homeBlocks[id]}`} disabled={index === layout.length - 1}
                onClick={() => { move(id, index + 1); setAnnouncement(`${homeBlocks[id]} na posição ${index + 2}.`); }}>↓</button>
            </div>
          </li>
        ))}
      </ol>
      <p className="visually-hidden" role="status">{announcement}</p>
    </section>
  );
}
