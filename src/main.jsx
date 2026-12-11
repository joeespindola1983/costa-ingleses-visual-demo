import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { initialSearch, mapPlaces, partners, stays } from "./content.js";
import { Footer, SiteHeader } from "./components.jsx";
import { MapPage, PartnersPage, SearchPage, StaysPage } from "./discovery.jsx";
import { Home, NotFound, PartnerDetail, StayDetail } from "./pages.jsx";
import { useHomeScroll } from "./home-scroll.js";
import { useNavigation } from "./navigation.js";
import "./styles.css";

function App() {
  const { path, handleLink } = useNavigation();
  const [criteria, updateCriteria] = useState(initialSearch);
  const [submitted, setSubmitted] = useState(null);
  const [mapState, updateMap] = useState({ layers: { estadias: true, parceiros: true }, selected: "" });
  const [pathname, query] = path.split("?");
  const [, section, slug, extra] = pathname.split("/");
  const params = new URLSearchParams(query);
  const home = pathname === "/";
  const selectedStay = stays.find((stay) => stay.slug === slug);
  const selectedPartner = partners.find((partner) => partner.slug === slug);
  const requestedPoint = mapPlaces.find((point) => point.slug === params.get("ponto"));
  const map = { mapState, updateMap };

  useHomeScroll(home);

  useEffect(() => {
    const titles = { mapa: "Mapa do entorno", estadias: "Estadias", busca: "Consulte suas datas", parceiros: "Experiências" };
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
  if (home) page = <Home map={map} />;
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
    <div className="site" onClick={handleLink}>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <SiteHeader route={path} home={home} area={section} booking={section !== "busca"} />
      <main id="conteudo" tabIndex={-1}>{page}</main>
      <Footer />
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
