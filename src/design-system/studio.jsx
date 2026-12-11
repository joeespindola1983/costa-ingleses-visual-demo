import { useLayoutEffect, useRef, useState } from "react";
import { stays } from "../content.js";
import { Action } from "./atoms.jsx";
import { HomeEditor } from "./home-editor.jsx";
import { homeLayoutMessage, initialHomeLayout, sameHomeLayout } from "./home-layout.js";
import { applyTheme, bodyFonts, colors, initialTheme, titleFonts } from "./theme.js";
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

function Preview({ theme, homeLayout, route, device }) {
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

  function updatePreview() {
    const root = frame.current?.contentDocument?.documentElement;
    if (root) applyTheme(root, theme);
    frame.current?.contentWindow?.postMessage({ type: homeLayoutMessage, layout: homeLayout }, location.origin);
  }

  useLayoutEffect(updatePreview, [theme, homeLayout]);
  const url = new URL(location.pathname, location.origin);
  url.search = "?previa=design&animacao=off";
  url.hash = route;

  return (
    <div className="studio-preview__host" ref={host}>
      <div className="studio-preview__screen" style={{ width: width * scale, height: height * scale }}>
        <iframe key={route} ref={frame} src={url.href} title="Prévia ao vivo do site"
          width={width} height={height} style={{ transform: `scale(${scale})` }} onLoad={updatePreview} />
      </div>
    </div>
  );
}

export function DesignStudio({ theme, setTheme, homeLayout, setHomeLayout }) {
  const [layer, setLayer] = useState("tema");
  const [organism, setOrganism] = useState(organisms[0][0]);
  const [template, setTemplate] = useState(templates[0][0]);
  const [device, setDevice] = useState(() => matchMedia("(max-width: 760px)").matches ? "mobile" : "desktop");
  const active = layers[layer];
  const changed = !sameHomeLayout(homeLayout, initialHomeLayout) || Object.keys(initialTheme).some((key) => theme[key] !== initialTheme[key]);
  const route = layer === "organismos" ? organism : layer === "templates" ? template : active.route;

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
          <button type="button" className="text-link" disabled={!changed}
            onClick={() => { setTheme(initialTheme); setHomeLayout(initialHomeLayout); }}>Restaurar visual inicial</button>
          <Action to="/" variant="outline" data-home-top="">Ver o site</Action>
        </div>
      </div>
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
              {template === "/" && <HomeEditor layout={homeLayout} setLayout={setHomeLayout} />}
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
          <Preview theme={theme} homeLayout={homeLayout} route={route} device={device} />
        </section>
      </div>
    </div>
  );
}
