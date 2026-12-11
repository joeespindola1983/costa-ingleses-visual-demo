import { stays, partners } from "../content.js";
import { Action, Eyebrow } from "./atoms.jsx";
import { PageIntro, PartnerCard, StayCard } from "./molecules.jsx";

export function Specimens({ type }) {
  return (
    <>
      <PageIntro title={type === "atomos" ? "Átomos" : "Moléculas"} />
      <section className="section-width page-content" aria-label="Amostras de componentes">
        {type === "atomos" ? (
          <div className="studio-specimens">
            <div>
              <Eyebrow>Tipografia</Eyebrow>
              <h2>Entre a restinga e o mar.</h2>
              <p>Estadias e experiências no norte de Florianópolis.</p>
            </div>
            <div className="studio-specimens__actions">
              <Action to="/busca">Consultar datas</Action>
              <Action variant="outline" to="/mapa">Explorar o mapa</Action>
              <label className="field">Hóspedes
                <select defaultValue="2"><option value="1">1 hóspede</option><option value="2">2 hóspedes</option></select>
              </label>
            </div>
          </div>
        ) : (
          <div className="listing-grid listing-grid--pair">
            <StayCard stay={stays[0]} />
            <PartnerCard partner={partners[0]} />
          </div>
        )}
      </section>
    </>
  );
}
