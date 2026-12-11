import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { stays } from "../content.js";
import { Action } from "./atoms.jsx";
import { HomeEditor } from "./home-editor.jsx";
import { CoverEditor } from "./cover-editor.jsx";
import { coverEditMessage, initialCover, sameCover } from "./cover.js";
import { homeLayoutMessage, initialHomeLayout, sameHomeLayout } from "./home-layout.js";
import { downloadPreset, maxPresetBytes, readPreset } from "./preset.js";
import { applyTheme, bodyFonts, colors, initialTheme, titleFonts } from "./theme.js";
import { scrollToContent } from "../navigation.js";
import "./studio.css";

const layers = {
  tema: { label: "Tema", route: "/?secao=o-lugar", copy: "Paleta compartilhada por todo o site." },
  atomos: { label: "Átomos", route: "/amostras/atomos", copy: "Tipografia e botões usados nas páginas." },
  moleculas: { label: "Moléculas", route: "/amostras/moleculas", copy: "Cartões que combinam foto, texto e informações." },
  organismos: { label: "Organismos", route: "/estadias", copy: "Vitrines, experiências e mapa com o conteúdo do demo." },
  templates: { label: "Templates", route: "/", copy: "Estrutura das páginas e distribuição do conteúdo." },
};

const organisms = [
  ["/estadias", "Vitrine de estadias"], ["/parceiros", "Experiências"], ["/mapa", "Mapa do entorno"],
];
const templates = [
  ["/", "Home"], ["/estadias", "Listagem"], [`/estadias/${stays[0].slug}`, "Detalhe da estadia"], ["/busca", "Busca"],
];

function Range({ label, value, min, max, step = 1, unit = "", onChange }) {
  return (
    <label className="studio-range">
      <span>{label} <output>{value}{unit}</output></span>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value}
        onChange={(event) => onChange(Number(event.target.value))} />
    </label>
  );
}

function FontSelect({ label, value, options, onChange }) {
  return (
    <label className="field">
      {label}
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {Object.entries(options).map(([id, [name]]) => <option key={id} value={id}>{name}</option>)}
      </select>
    </label>
  );
}

function Preview({ theme, homeLayout, cover, route, device, allowCoverEdit, editingCover, onEditCover }) {
  const host = useRef(null);
  const frame = useRef(null);
  const [available, setAvailable] = useState(0);
  const width = device === "mobile" ? 390 : 1360;
  const height = device === "mobile" ? 790 : 820;
  const scale = Math.min(1, (available || width) / width);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    observer.observe(host.current);
    return () => observer.disconnect();
  }, []);

  function updateTheme() {
    const root = frame.current?.contentDocument?.documentElement;
    if (root) applyTheme(root, theme);
  }

  function send(data) {
    frame.current?.contentWindow?.postMessage({ type: homeLayoutMessage, ...data }, location.origin);
  }

  const { title, subtitle, buttonLabel, buttonHref, media } = cover;
  const copy = { title, subtitle, buttonLabel, buttonHref };
  useLayoutEffect(updateTheme, [theme]);
  useLayoutEffect(() => send({ layout: homeLayout }), [homeLayout]);
  useLayoutEffect(() => send({ copy: { title, subtitle, buttonLabel, buttonHref } }), [title, subtitle, buttonLabel, buttonHref]);
  useLayoutEffect(() => send({ media }), [media]);

  function focusCoverInPreview() {
    const activeFrame = frame.current;
    const section = activeFrame?.contentDocument?.querySelector(".hero");
    if (!editingCover || !section) return;
    const padding = Number.parseFloat(activeFrame.contentWindow.getComputedStyle(activeFrame.contentDocument.documentElement).scrollPaddingTop) || 0;
    activeFrame.contentWindow.scrollTo({ top: activeFrame.contentWindow.scrollY + section.getBoundingClientRect().top - padding, behavior: "instant" });
  }

  useLayoutEffect(focusCoverInPreview, [editingCover]);
  useEffect(() => {
    if (!allowCoverEdit) return;
    const onMessage = (event) => {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow && event.data?.type === coverEditMessage) onEditCover();
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [allowCoverEdit, onEditCover]);

  const url = new URL(location.pathname, location.origin);
  url.search = "?previa=design&animacao=off";
  url.searchParams.set("build", new URL(import.meta.url).pathname.split("/").at(-1));
  if (allowCoverEdit) url.searchParams.set("editar", "capa");
  url.hash = route;

  return (
    <div className="studio-preview__host" ref={host}>
      <div className="studio-preview__screen" style={{ width: width * scale, height: height * scale }}>
        <iframe key={url.href} ref={frame} src={url.href} title="Prévia ao vivo do site"
          width={width} height={height} style={{ transform: `scale(${scale})` }} onLoad={() => {
            updateTheme();
            send({ layout: homeLayout, copy, media });
            focusCoverInPreview();
          }} />
      </div>
    </div>
  );
}

export function DesignStudio({ theme, setTheme, homeLayout, setHomeLayout, cover, setCover }) {
  const [layer, setLayer] = useState("tema");
  const [organism, setOrganism] = useState(organisms[0][0]);
  const [template, setTemplate] = useState(templates[0][0]);
  const [device, setDevice] = useState(() => matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop");
  const [editingCover, setEditingCover] = useState(false);
  const [notice, setNotice] = useState("");
  const [presetRevision, setPresetRevision] = useState(0);
  const presetFile = useRef(null);
  const importing = useRef(0);
  const active = layers[layer];
  const changed = !sameHomeLayout(homeLayout, initialHomeLayout) || !sameCover(cover, initialCover) ||
    Object.keys(initialTheme).some((key) => theme[key] !== initialTheme[key]);
  const route = layer === "organismos" ? organism : layer === "templates" ? template : active.route;
  const allowCoverEdit = layer === "templates" && template === "/";

  function applyPreset(preset) {
    setTheme(preset.theme);
    setHomeLayout(preset.layout);
    setCover(preset.cover);
    setPresetRevision((current) => current + 1);
  }

  async function importPreset(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const operation = ++importing.current;
    if (file.size > maxPresetBytes) {
      setNotice("O arquivo JSON excede o limite do preset.");
      return;
    }
    try {
      const preset = readPreset(await file.text());
      if (operation !== importing.current) return;
      if (!preset) throw new Error("Preset inválido");
      applyPreset(preset);
      setNotice("Tema e home importados nesta aba.");
    } catch {
      if (operation === importing.current) setNotice("Arquivo inválido. Escolha um JSON exportado por este laboratório.");
    }
  }

  useLayoutEffect(() => {
    if (editingCover && allowCoverEdit) scrollToContent(document.getElementById("editar-capa"), "instant");
  }, [editingCover, allowCoverEdit]);

  const update = (key, value) => setTheme((current) => ({ ...current, [key]: value }));
  const range = (key, label, min, max, unit, step) => (
    <Range label={label} value={theme[key]} min={min} max={max} unit={unit} step={step}
      onChange={(value) => update(key, value)} />
  );

  return (
    <div className="studio">
      <div className="studio-heading">
        <div>
          <p className="eyebrow">Costa dos Ingleses</p>
          <h1 tabIndex={-1} data-route-heading>Laboratório de design</h1>
          <p>Experimente o visual ao vivo. As mudanças duram até recarregar ou fechar esta aba.</p>
        </div>
        <div className="studio-heading__actions">
          <button type="button" className="text-link" onClick={() => downloadPreset(theme, homeLayout, cover)}>Exportar JSON</button>
          <button type="button" className="text-link" onClick={() => presetFile.current.click()}>Importar JSON</button>
          <input ref={presetFile} hidden type="file" accept=".json,application/json" onChange={importPreset} aria-label="Arquivo do tema" />
          <button type="button" className="text-link" disabled={!changed}
            onClick={() => {
              importing.current += 1;
              applyPreset({ theme: initialTheme, layout: initialHomeLayout, cover: initialCover });
              setNotice("Visual inicial restaurado.");
            }}>Restaurar visual inicial</button>
          <Action to="/" variant="outline" data-home-top="">Ver o site</Action>
        </div>
      </div>
      {notice && <p className="studio-notice" role="status">{notice}</p>}
      <nav className="studio-tabs" aria-label="Camadas do design">
        {Object.entries(layers).map(([id, item]) => (
          <button key={id} type="button" aria-pressed={layer === id} onClick={() => setLayer(id)}>{item.label}</button>
        ))}
      </nav>
      <div className="studio-workspace">
        <aside className="studio-controls" aria-labelledby="studio-controls-title">
          <h2 id="studio-controls-title">{active.label}</h2>
          <p>{active.copy}</p>
          {layer === "tema" && (
            <div className="studio-colors">
              {colors.map(([key, label]) => (
                <label key={key} className="studio-color">
                  <input type="color" aria-label={label} value={theme[key]} onChange={(event) => update(key, event.target.value)} />
                  <span>{label}</span>
                  <span className="studio-color__value" aria-hidden="true">{theme[key]}</span>
                </label>
              ))}
            </div>
          )}
          {layer === "atomos" && (
            <div className="studio-fields">
              <FontSelect label="Fonte dos títulos" value={theme.titleFont} options={titleFonts} onChange={(value) => update("titleFont", value)} />
              <FontSelect label="Fonte dos textos" value={theme.bodyFont} options={bodyFonts} onChange={(value) => update("bodyFont", value)} />
              {range("titleScale", "Tamanho dos títulos", 75, 120, "%", 5)}
              {range("bodyScale", "Tamanho dos textos", 85, 120, "%", 5)}
              {range("buttonRadius", "Cantos dos botões", 0, 24, " px")}
            </div>
          )}
          {layer === "moleculas" && (
            <div className="studio-fields">
              {range("cardRadius", "Cantos das fotos dos cartões", 0, 24, " px")}
              {range("cardGap", "Espaço entre cartões", 50, 150, "%", 5)}
            </div>
          )}
          {layer === "organismos" && (
            <div className="studio-fields">
              <label className="field">Bloco de exemplo
                <select value={organism} onChange={(event) => setOrganism(event.target.value)}>
                  {organisms.map(([path, label]) => <option key={path} value={path}>{label}</option>)}
                </select>
              </label>
              {range("sectionSpace", "Respiro dos blocos", 60, 140, "%", 5)}
              {range("listingColumns", "Colunas de estadias no desktop", 2, 4)}
            </div>
          )}
          {layer === "templates" && (
            <div className="studio-fields">
              <label className="field">Página de exemplo
                <select value={template} onChange={(event) => setTemplate(event.target.value)}>
                  {templates.map(([path, label]) => <option key={path} value={path}>{label}</option>)}
                </select>
              </label>
              {allowCoverEdit && <HomeEditor layout={homeLayout} setLayout={setHomeLayout} editingCover={editingCover}
                onEditCover={() => setEditingCover((current) => !current)} />}
              {allowCoverEdit && editingCover && <CoverEditor key={presetRevision} cover={cover} setCover={setCover} />}
              {range("pageMargin", "Margens laterais", 70, 145, "%", 5)}
              {range("contentWidth", "Largura máxima do conteúdo", 60, 91, " rem")}
              {range("heroHeight", "Altura mínima da capa", 70, 110, "%", 5)}
            </div>
          )}
        </aside>
        <section className="studio-preview" aria-label="Prévia ao vivo">
          <div className="studio-preview__bar">
            <h2>Prévia ao vivo</h2>
            <div role="group" aria-label="Tamanho da prévia">
              <button type="button" aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}>Desktop</button>
              <button type="button" aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}>Celular</button>
            </div>
          </div>
          <Preview theme={theme} homeLayout={homeLayout} cover={cover} route={route} device={device}
            allowCoverEdit={allowCoverEdit} editingCover={allowCoverEdit && editingCover} onEditCover={() => {
              setEditingCover(true);
              if (editingCover) scrollToContent(document.getElementById("editar-capa"), "instant");
            }} />
        </section>
      </div>
    </div>
  );
}
