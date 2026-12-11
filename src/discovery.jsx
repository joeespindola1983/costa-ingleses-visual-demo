import { useEffect, useRef, useState } from "react";
import { calendarDate, findStays, mapPlaces, money, nightCount, partnerCategories, partners, stays } from "./content.js";
import { Action, Picture, RouteLink } from "./design-system/atoms.jsx";
import { PageIntro, PartnerCard, SectionHeading, StayCard } from "./design-system/molecules.jsx";
import { scrollToContent } from "./navigation.js";
import mapImage from "./assets/mapa-ingleses.svg";

export function StayGrid({ items, nights }) {
  return (
    <div className="listing-grid">
      {items.map((stay) => <StayCard key={stay.slug} stay={stay} nights={nights} />)}
    </div>
  );
}

const featuredStays = stays.filter(({ featured }) => featured);
const fullStayGallery = [...featuredStays, ...stays.filter(({ featured }) => !featured)];

export function StaysSection({ expanded = false }) {
  return (
    <section className="home-section home-section--stays" id="estadias" aria-label="Apartamentos da Costa dos Ingleses"
      data-home-area={expanded ? undefined : "estadias"} data-expand-to={expanded ? undefined : "/estadias"}
      data-expanded-section={expanded ? "" : undefined}>
      <div className="section-width">
        <SectionHeading eyebrow="Estadias" title="Onde ficar." pageTitle={expanded}
          action={!expanded && <RouteLink className="text-link" to="/estadias" id="ver-estadias">Ver todas as estadias</RouteLink>}>
          Da primeira luz na varanda ao último mergulho do dia.
        </SectionHeading>
        <StayGrid items={expanded ? fullStayGallery : featuredStays} />
        {expanded && <div className="page-action" data-expand-reveal><Action to="/busca">Consultar datas</Action></div>}
      </div>
    </section>
  );
}

export function ExperiencesSection({ expanded = false }) {
  const [category, setCategory] = useState("todos");
  const visible = !expanded ? partners.slice(0, 3) : category === "todos" ? partners
    : partners.filter((partner) => partner.category === category);
  return (
    <section className="home-section" id="experiencias" aria-label="Experiências com parceiros locais"
      data-home-area={expanded ? undefined : "parceiros"} data-expand-to={expanded ? undefined : "/parceiros"}
      data-expanded-section={expanded ? "" : undefined}>
      <div className="section-width">
        <SectionHeading eyebrow="Parceiros locais" title="Quem faz a ilha." pageTitle={expanded}
          action={!expanded && <RouteLink className="text-link" to="/parceiros" id="ver-parceiros">Explorar experiências</RouteLink>}>
          Gente da ilha conduzindo a prática, preparando a mesa e mostrando o caminho.
        </SectionHeading>
        {expanded && <div className="category-list experience-filters" role="group" aria-label="Categorias de parceiros" data-expand-reveal>
          {[["todos", "Todos"], ...partnerCategories].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>
              {label}
            </button>
          ))}
        </div>}
        <div className="partner-grid experience-gallery">
          {visible.map((partner) => <PartnerCard key={partner.slug} partner={partner} />)}
        </div>
      </div>
    </section>
  );
}

function MapImage({ markers, selected, onSelect, inert }) {
  return (
    <div className="map-viewport" inert={inert}>
      <div className="map-image" role="group" aria-label="Entorno da Praia dos Ingleses com pontos ilustrativos">
        <img className="map-ground" src={mapImage} alt="" draggable="false" />
        {markers.map((point) => (
          <button type="button" className={`map-marker map-marker--${point.layer}`} key={point.slug}
            aria-label={point.name} aria-pressed={selected === point.slug}
            style={{ "--left": `${point.point[0]}%`, "--top": `${point.point[1]}%` }}
            onClick={(event) => onSelect(point.slug, event.currentTarget)}>
            <span aria-hidden="true">{point.layer === "estadias" ? "⌂" : "●"}</span>
          </button>
        ))}
      </div>
      <span className="map-water" aria-hidden="true">Oceano Atlântico</span>
      {!markers.length && <p className="map-empty" role="status">Ative uma camada para ver os pontos.</p>}
      <a className="map-credit" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap</a>
    </div>
  );
}

const narrowMap = "(max-width: 760px)";

export function MapExplorer({ mapState, updateMap }) {
  const { selected, layers } = mapState;
  const activeMarkers = mapPlaces.filter(({ layer }) => layers[layer]);
  const selectedPlace = activeMarkers.find(({ slug }) => slug === selected);
  const [narrow, setNarrow] = useState(() => matchMedia(narrowMap).matches);
  const [lastPlace, setLastPlace] = useState(selectedPlace);
  const lastTrigger = useRef(null);
  const pointSelect = useRef(null);
  const details = useRef(null);
  const detailTitle = useRef(null);
  const place = selectedPlace ?? lastPlace;
  const slideOpen = narrow && Boolean(selectedPlace);
  const noAnimation = new URLSearchParams(location.search).get("animacao") === "off";

  useEffect(() => {
    const query = matchMedia(narrowMap);
    const update = () => setNarrow(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!selectedPlace) return;
    setLastPlace(selectedPlace);
    details.current?.scrollTo({ top: 0 });
  }, [selectedPlace]);

  function closePlace() {
    updateMap((state) => ({ ...state, selected: "" }));
    requestAnimationFrame(() => {
      const trigger = lastTrigger.current;
      const destination = trigger?.isConnected ? trigger : pointSelect.current;
      destination?.focus({ preventScroll: true });
    });
  }

  function selectPlace(slug, trigger, moveFocus = narrow) {
    if (!slug) return closePlace();
    lastTrigger.current = trigger;
    updateMap((state) => ({ ...state, selected: slug }));
    if (moveFocus) requestAnimationFrame(() => detailTitle.current?.focus({ preventScroll: true }));
  }

  function toggleLayer(key) {
    updateMap((state) => ({
      ...state,
      layers: { ...state.layers, [key]: !state.layers[key] },
      selected: state.layers[key] && mapPlaces.some((point) => point.slug === state.selected && point.layer === key)
        ? "" : state.selected,
    }));
  }

  return (
    <div data-expand-part="map" className={`map-explorer${selectedPlace ? " map-explorer--selected" : ""}${noAnimation ? " map-explorer--instant" : ""}`}
      onKeyDown={(event) => {
        if (event.key === "Escape" && selectedPlace && !event.defaultPrevented) closePlace();
      }}>
      <MapImage markers={activeMarkers} selected={selectedPlace?.slug} onSelect={selectPlace} inert={slideOpen} />
      <div className="map-tools" inert={slideOpen}>
        <div className="category-list" role="group" aria-label="Camadas do mapa">
          {[["estadias", "Estadias"], ["parceiros", "Parceiros"]].map(([key, label]) => (
            <button type="button" key={key} aria-pressed={layers[key]} onClick={() => toggleLayer(key)}>
              <span className={`map-key map-key--${key}`} aria-hidden="true"></span>{label}
            </button>
          ))}
        </div>
        <label className="field map-select"><span>Ponto no mapa</span>
          <select ref={pointSelect} aria-label="Ponto no mapa" value={selectedPlace?.slug ?? ""}
            onChange={(event) => selectPlace(event.target.value, event.currentTarget)} disabled={!activeMarkers.length}>
            <option value="">Selecione um ponto</option>
            {activeMarkers.map(({ name, slug }) => <option value={slug} key={slug}>{name}</option>)}
          </select>
        </label>
      </div>
      <button className="map-back-strip" type="button" aria-label="Voltar ao mapa pela faixa lateral" hidden={!slideOpen} onClick={closePlace}>
        <span aria-hidden="true">←</span>
      </button>
      <aside className="map-details" ref={details} inert={narrow && !slideOpen} aria-label="Locais no mapa">
        {!selectedPlace && !narrow && (
          <>
            <h2 className="map-details__title">Locais no mapa</h2>
            {activeMarkers.length ? (
              <ul className="map-locations" role="list">
                {activeMarkers.map((point) => (
                  <li key={point.slug}>
                    <button type="button" onClick={(event) => selectPlace(point.slug, event.currentTarget, true)}>
                      <span className={`map-key map-key--${point.layer}`} aria-hidden="true"></span>
                      <span><strong>{point.name}</strong><small>{point.label}</small></span>
                      <span className="map-list-arrow" aria-hidden="true">›</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : <p>Ative uma camada para ver os pontos.</p>}
          </>
        )}
        {place && <div hidden={!narrow && !selectedPlace}>
          <button type="button" className="map-back-text" onClick={closePlace}>
            <span aria-hidden="true">←</span> {narrow ? "Voltar ao mapa" : "Todos os locais"}
          </button>
          <Picture picture={place.photos[0]} />
          <p className="eyebrow">{place.label}</p>
          <h2 tabIndex={-1} ref={detailTitle} aria-live="polite">{place.name}</h2>
          <p>{place.description}</p>
          <RouteLink className="text-link" to={place.url}>
            {place.layer === "estadias" ? "Conhecer a estadia" : "Conhecer o parceiro"}
          </RouteLink>
        </div>}
      </aside>
    </div>
  );
}

export function MapSection({ map, expanded = false }) {
  return (
    <section className="map-area" id="mapa" aria-label="Mapa do entorno"
      data-home-area={expanded ? undefined : "mapa"} data-expand-to={expanded ? undefined : "/mapa"}
      data-expanded-section={expanded ? "" : undefined}>
      <div className="section-width">
        <SectionHeading title="Tudo por perto." pageTitle={expanded}
          action={!expanded && <RouteLink className="text-link" to="/mapa" id="abrir-mapa">Expandir mapa</RouteLink>} />
      </div>
      <MapExplorer {...map} />
    </section>
  );
}

function SearchFields({ criteria, updateCriteria }) {
  const change = ({ target }) => {
    updateCriteria((current) => ({ ...current, [target.name]: target.type === "checkbox" ? target.checked : target.value }));
  };
  return (
    <>
      <label className="field">Entrada
        <input type="date" name="arrival" min={calendarDate()} value={criteria.arrival} onChange={change} required />
      </label>
      <label className="field">Saída
        <input type="date" name="departure" min={criteria.arrival || calendarDate()} value={criteria.departure} onChange={change} required />
      </label>
      <label className="field">Hóspedes
        <select name="guests" value={criteria.guests} onChange={change}>
          {[1, 2, 3, 4, 5, 6].map((number) => (
            <option value={number} key={number}>{number} {number === 1 ? "hóspede" : "hóspedes"}</option>
          ))}
        </select>
      </label>
    </>
  );
}

function SearchForm({ criteria, updateCriteria, onSearch }) {
  const [error, setError] = useState("");
  const changeAdvanced = ({ target }) => {
    updateCriteria((current) => ({ ...current, [target.name]: target.type === "checkbox" ? target.checked : target.value }));
  };
  function submit(event) {
    event.preventDefault();
    if (!(nightCount(criteria) > 0)) {
      setError("A saída deve ser posterior à entrada.");
      return;
    }
    setError("");
    onSearch();
  }
  return (
    <form className="stay-form" onSubmit={submit}
      onChange={() => { if (error) setError(""); }}>
      <div className="stay-form__basics">
        <SearchFields criteria={criteria} updateCriteria={updateCriteria} />
        <Action type="submit">Buscar estadias</Action>
      </div>
      <fieldset className="advanced-filters">
        <legend>Preferências da estadia</legend>
        <div className="advanced-filters__grid">
          <label className="field">Quartos
            <select name="bedrooms" value={criteria.bedrooms} onChange={changeAdvanced}>
              <option value="0">Qualquer número</option>
              <option value="1">1 ou mais</option>
              <option value="2">2 ou mais</option>
              <option value="3">3 ou mais</option>
            </select>
          </label>
          <label className="field">Diária máxima
            <select name="maxRate" value={criteria.maxRate} onChange={changeAdvanced}>
              <option value="0">Sem limite</option>
              <option value="250">Até R$ 250</option>
              <option value="350">Até R$ 350</option>
              <option value="500">Até R$ 500</option>
            </select>
          </label>
          <div className="check-options">
            <label><input type="checkbox" name="beachfront" checked={criteria.beachfront} onChange={changeAdvanced} /> Pé na areia</label>
            <label><input type="checkbox" name="entire" checked={criteria.entire} onChange={changeAdvanced} /> Espaço inteiro</label>
          </div>
        </div>
      </fieldset>
      {error && <p className="form-error" role="alert">{error}</p>}
    </form>
  );
}

const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", timeZone: "UTC" });

function SearchSummary({ criteria, onEdit, summaryRef }) {
  const { arrival, departure, guests, bedrooms, maxRate, beachfront, entire } = criteria;
  const dates = shortDate.formatRange(new Date(`${arrival}T00:00:00Z`), new Date(`${departure}T00:00:00Z`));
  const filters = [
    Number(bedrooms) > 0 && `${bedrooms}+ ${bedrooms === "1" ? "quarto" : "quartos"}`,
    Number(maxRate) > 0 && `Até ${money(Number(maxRate))} por noite`,
    beachfront && "Pé na areia",
    entire && "Espaço inteiro",
  ].filter(Boolean);
  return (
    <div className="search-summary" ref={summaryRef}>
      <div>
        <p><strong>{dates}</strong> · {guests} {guests === "1" ? "hóspede" : "hóspedes"}</p>
        {filters.length > 0 && <p className="search-summary__filters">{filters.join(" · ")}</p>}
      </div>
      <Action variant="outline" aria-controls="filtros-da-estadia" aria-expanded={false} onClick={onEdit}>Editar busca</Action>
    </div>
  );
}

export function SearchPage({ criteria, updateCriteria, submitted, onSearch, selectedStay }) {
  const formPanel = useRef(null);
  const summary = useRef(null);
  const resultsRegion = useRef(null);
  const [editing, setEditing] = useState(false);
  const [destination, setDestination] = useState(null);
  const selected = stays.find(({ slug }) => slug === selectedStay);
  const snapshot = submitted?.selectedStay === selected?.slug ? submitted?.criteria : null;
  const results = snapshot ? findStays(snapshot, selected?.slug) : [];
  const compact = Boolean(snapshot && !editing);
  const instant = new URLSearchParams(location.search).get("animacao") === "off";

  function showResults() {
    onSearch(selected?.slug);
    setEditing(false);
    setDestination("results");
  }

  function editSearch() {
    setEditing(true);
    setDestination("filters");
  }

  useEffect(() => {
    if (!destination) return;
    let active = true;
    const reduced = instant || matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(async () => {
      if (!reduced) {
        const animations = formPanel.current?.getAnimations?.() ?? [];
        await Promise.allSettled(animations.map((animation) => animation.finished));
      }
      if (!active) return;
      const goingToResults = destination === "results";
      const target = goingToResults ? resultsRegion.current : formPanel.current;
      const focus = goingToResults ? target : target?.querySelector("input");
      const inset = goingToResults ? (summary.current?.getBoundingClientRect().height ?? 0) + 10 : 10;
      focus?.focus({ preventScroll: true });
      scrollToContent(target, reduced ? "instant" : "smooth", inset);
      setDestination(null);
    });
    return () => { active = false; cancelAnimationFrame(frame); };
  }, [destination, instant]);

  return (
    <>
      <PageIntro eyebrow="Sua viagem" title={selected ? `Datas para ${selected.name}.` : "Planeje sua estadia."}>
        Selecione o período, o número de hóspedes e as preferências de quem vai com você.
      </PageIntro>
      <section className={`section-width page-content search-page${compact ? " search-page--compact" : ""}${instant ? " search-page--instant" : ""}`} aria-label="Pesquisar estadias">
        {selected && <RouteLink className="text-link search-clear" to="/busca">Pesquisar todos os apartamentos</RouteLink>}
        <div className="search-form-panel" id="filtros-da-estadia" ref={formPanel} inert={compact}>
          <div className="search-form-panel__inner">
            <SearchForm criteria={criteria} updateCriteria={updateCriteria} onSearch={showResults} />
          </div>
        </div>
        {compact && <SearchSummary criteria={snapshot} onEdit={editSearch} summaryRef={summary} />}
        {snapshot && (
          <div className="search-results" role="region" aria-label="Resultados da busca" tabIndex={-1} ref={resultsRegion}>
            <SectionHeading eyebrow="Disponibilidade demonstrativa" title={results.length ? "Estadias para estas datas" : "Nenhuma estadia para estas datas"} />
            <p className="visually-hidden" role="status">{results.length} {results.length === 1 ? "estadia encontrada" : "estadias encontradas"}</p>
            {results.length ? <StayGrid items={results} nights={nightCount(snapshot)} /> : <p>Tente outras datas ou ajuste as preferências da estadia.</p>}
          </div>
        )}
      </section>
    </>
  );
}
