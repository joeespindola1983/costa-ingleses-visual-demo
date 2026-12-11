import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { initialSearch, mapPlaces, partners, stays } from "./content.js";
import { SiteTemplate } from "./design-system/templates.jsx";
import { DesignStudio } from "./design-system/studio.jsx";
import { Specimens } from "./design-system/specimens.jsx";
import { applyTheme, initialTheme } from "./design-system/theme.js";
import { homeLayoutMessage, initialHomeLayout, isHomeLayout, sameHomeLayout } from "./design-system/home-layout.js";
import { initialCover, sameCover, validCoverCopy, validCoverMedia } from "./design-system/cover.js";
import { MapPage, PartnersPage, SearchPage, StaysPage } from "./discovery.jsx";
import { Home, NotFound, PartnerDetail, StayDetail } from "./pages.jsx";
import { useHomeScroll } from "./home-scroll.js";
import { useNavigation } from "./navigation.js";
import "./styles.css";

const preview = window.parent !== window && new URLSearchParams(location.search).get("previa") === "design";
const previewCoverEditor = preview && new URLSearchParams(location.search).get("editar") === "capa";

function App({ previewLayout = initialHomeLayout, previewCover = initialCover }) {
  const { path, handleLink } = useNavigation();
  const [criteria, updateCriteria] = useState(initialSearch);
  const [submitted, setSubmitted] = useState(null);
  const [mapState, updateMap] = useState({ layers: { estadias: true, parceiros: true }, selected: "" });
  const [theme, setTheme] = useState(initialTheme);
  const [sessionLayout, setHomeLayout] = useState(initialHomeLayout);
  const [sessionCover, setCover] = useState(initialCover);
  const homeLayout = preview ? previewLayout : sessionLayout;
  const cover = preview ? previewCover : sessionCover;
  const visibleBlocks = useMemo(() => homeLayout.filter((block) => block.enabled).map((block) => block.id), [homeLayout]);
  const [pathname, query] = path.split("?");
  const [, section, slug, extra] = pathname.split("/");
  const params = new URLSearchParams(query);
  const home = pathname === "/";
  const studio = !preview && pathname === "/configuracao";
  const selectedStay = stays.find((stay) => stay.slug === slug);
  const selectedPartner = partners.find((partner) => partner.slug === slug);
  const requestedPoint = mapPlaces.find((point) => point.slug === params.get("ponto"));
  const map = { mapState, updateMap };

  useHomeScroll(home, visibleBlocks);

  useLayoutEffect(() => {
    if (preview && location.hash === "#/") window.scrollTo({ top: 0, behavior: "instant" });
  }, [previewLayout]);

  useLayoutEffect(() => {
    if (!preview) applyTheme(document.documentElement, studio ? initialTheme : theme);
  }, [studio, theme]);

  useEffect(() => {
    const titles = { mapa: "Mapa do entorno", estadias: "Estadias", busca: "Consulte suas datas", parceiros: "Experiências", configuracao: "Laboratório de design" };
    const title = selectedStay?.name ?? selectedPartner?.name ?? titles[section];
    document.title = title ? `${title} · Costa dos Ingleses` : "Costa dos Ingleses · Florianópolis";
  }, [section, selectedStay, selectedPartner]);

  useEffect(() => {
    if (!requestedPoint || section !== "mapa") return;
    updateMap((state) => ({
      ...state, selected: requestedPoint.slug, layers: { ...state.layers, [requestedPoint.layer]: true },
    }));
  }, [requestedPoint, section]);

  function search(selected) {
    setSubmitted({ criteria, selectedStay: selected });
  }

  let page = <NotFound />;
  if (home) page = <Home map={map} blocks={visibleBlocks} cover={cover} previewCoverEditor={previewCoverEditor} />;
  else if (studio) page = <DesignStudio theme={theme} setTheme={setTheme} homeLayout={homeLayout} setHomeLayout={setHomeLayout}
    cover={cover} setCover={setCover} />;
  else if (preview && section === "amostras" && ["atomos", "moleculas"].includes(slug)) page = <Specimens type={slug} />;
  else if (!slug && section === "mapa") page = <MapPage {...map} />;
  else if (!slug && section === "busca") {
    page = <SearchPage criteria={criteria} updateCriteria={updateCriteria} submitted={submitted}
      onSearch={search} selectedStay={params.get("estadia")} />;
  } else if (section === "estadias" && !extra) {
    if (!slug) page = <StaysPage />;
    else if (selectedStay) page = <StayDetail key={slug} stay={selectedStay} />;
  } else if (section === "parceiros" && !extra) {
    if (!slug) page = <PartnersPage />;
    else if (selectedPartner) page = <PartnerDetail key={slug} partner={selectedPartner} />;
  }

  return (
    <SiteTemplate path={path} area={section} home={home} homeBlocks={visibleBlocks} preview={preview} onNavigate={handleLink}>{page}</SiteTemplate>
  );
}

const root = createRoot(document.getElementById("root"));
root.render(<App />);

if (preview) {
  let currentLayout = initialHomeLayout;
  let currentCover = initialCover;
  window.addEventListener("message", (event) => {
    if (event.origin !== location.origin || event.source !== window.parent || event.data?.type !== homeLayoutMessage) return;
    const { layout, copy, media } = event.data;
    const nextLayout = isHomeLayout(layout) && !sameHomeLayout(currentLayout, layout) ? layout : currentLayout;
    const nextCover = {
      ...currentCover,
      ...(validCoverCopy(copy) && copy),
      ...(validCoverMedia(media) && { media }),
    };
    if (nextLayout === currentLayout && sameCover(currentCover, nextCover)) return;
    currentLayout = nextLayout;
    currentCover = nextCover;
    root.render(<App previewLayout={currentLayout} previewCover={currentCover} />);
  });
}
