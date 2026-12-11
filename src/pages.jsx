import { categoryLabel, images, partners, stays } from "./content.js";
import { Action, Picture, RouteLink } from "./design-system/atoms.jsx";
import { PageIntro, PartnerCard, StayCard } from "./design-system/molecules.jsx";
import { PhotoGallery } from "./design-system/organisms.jsx";
import { DetailTemplate } from "./design-system/templates.jsx";
import { coverEditMessage, coverLink } from "./design-system/cover.js";
import { ExperiencesSection, MapSection, StaysSection } from "./discovery.jsx";

const placeExperiences = [
  {
    slug: "yoga-com-marina", title: "Yoga na orla", picture: images.shore,
    description: "Uma prática ao ar livre, com o som do mar ao fundo.",
  },
  {
    slug: "mesa-da-restinga", title: "Almoço perto da água", picture: images.table,
    description: "Ostras, limão e peixe da estação para dividir.",
  },
  {
    slug: "vela-da-costa", title: "A costa de veleiro", picture: images.sail,
    description: "Um passeio para ver as praias e os morros por outro ângulo.",
  },
];

function CoverBlock({ first, cover, previewCoverEditor }) {
  const Heading = first ? "h1" : "h2";
  const [firstLine, ...lines] = cover.title.trim().split("\n");
  const link = coverLink(cover.buttonHref);
  const external = link.startsWith("https:");
  const activeVideo = cover.media.kind === "video" && cover.media.src;
  const picture = cover.media.src && !activeVideo ? { src: cover.media.src, alt: "" } : images.coast;
  return (
  <section className="hero" data-home-area="inicio" aria-labelledby="hero-title">
    {activeVideo ? (
      <video key={cover.media.src} className="hero__image" src={cover.media.src} poster={images.coast.src}
        autoPlay={!matchMedia("(prefers-reduced-motion: reduce)").matches} muted loop playsInline aria-hidden="true" />
    ) : <Picture className="hero__image" picture={picture} eager fetchPriority="high" />}
    <div className="hero__veil"></div>
    {previewCoverEditor && <button className="hero__edit" type="button" onClick={() => {
      window.parent.postMessage({ type: coverEditMessage }, location.origin);
    }}>Editar capa</button>}
    <div className="section-width hero__content">
      <p className="eyebrow">Praia dos Ingleses · Norte da ilha</p>
      <Heading id="hero-title" className={firstLine ? undefined : "visually-hidden"} tabIndex={first ? -1 : undefined}
        data-route-heading={first ? "" : undefined}>
        {firstLine || "Costa dos Ingleses"}{lines.length > 0 && <><br /><em>{lines.join("\n")}</em></>}
      </Heading>
      {cover.subtitle.trim() && <p>{cover.subtitle}</p>}
      {cover.buttonLabel.trim() && link && (
        <a className="text-link" href={link} target={external ? "_blank" : undefined}
          rel={external ? "noreferrer" : undefined}>{cover.buttonLabel}</a>
      )}
    </div>
  </section>
  );
}

function PlaceBlock() {
  return (
  <section className="place-section section-width" id="o-lugar" data-home-area="lugar" aria-labelledby="place-title">
    <div className="place-section__photo"><Picture picture={images.dunes} /></div>
    <div className="place-section__copy">
      <p className="eyebrow">O lugar</p>
      <h2 id="place-title" tabIndex={-1}>Entre a restinga <br />e o mar.</h2>
      <p>Comece com uma caminhada entre as dunas. Da Praia dos Ingleses, siga a pé pela orla ou embarque para ver o norte da ilha a partir da água.</p>
      <RouteLink className="text-link" to="/parceiros">Descobrir as experiências</RouteLink>
      <ul className="place-examples" role="list" aria-label="O que fazer nos Ingleses">
        {placeExperiences.map(({ slug, title, description, picture }) => (
          <li key={slug}>
            <RouteLink to={`/parceiros/${slug}`}>
              <Picture picture={picture} alt="" />
              <span><strong>{title}</strong><span>{description}</span></span>
            </RouteLink>
          </li>
        ))}
      </ul>
    </div>
  </section>
  );
}

const blockComponents = {
  inicio: CoverBlock,
  lugar: PlaceBlock,
  estadias: StaysSection,
  parceiros: ExperiencesSection,
  mapa: MapSection,
};

export function Home({ map, blocks, cover, previewCoverEditor }) {
  return (
    <>
      {blocks[0] !== "inicio" && <h1 className="visually-hidden" tabIndex={-1} data-route-heading>Costa dos Ingleses</h1>}
      {blocks.map((id, index) => {
        const Block = blockComponents[id];
        return <Block key={id} map={map} first={index === 0}
          cover={cover} previewCoverEditor={previewCoverEditor} />;
      })}
    </>
  );
}

export function StayDetail({ stay }) {
  const nearby = stay.nearby.map((slug) => partners.find((partner) => partner.slug === slug)).filter(Boolean);
  return (
    <DetailTemplate eyebrow="Estadias nos Ingleses" title={stay.name} description={stay.description}
      galleryLabel="Sobre a estadia" gallery={<PhotoGallery key={stay.slug} photos={stay.photos} name={stay.name} />}
      related={{ eyebrow: "Parceiros locais", title: "O que fazer por perto." }}
      sidebar={<>
        <h2>Sobre a estadia</h2>
        <dl className="fact-list">
          <div><dt>Capacidade</dt><dd>Até {stay.guests} hóspedes</dd></div>
          <div><dt>Quartos</dt><dd>{stay.bedrooms} {stay.bedrooms === 1 ? "quarto" : "quartos"}</dd></div>
          <div><dt>Formato</dt><dd>{stay.entire ? "Espaço inteiro" : "Suíte em espaço compartilhado"}</dd></div>
          <div><dt>Localização</dt><dd>{stay.beachfront ? "Pé na areia" : "Região dos Ingleses"}</dd></div>
        </dl>
        <Action to={`/busca?estadia=${stay.slug}`}>Consultar datas desta estadia</Action>
      </>}>
      <div className="partner-grid partner-grid--pair">
        {nearby.map((partner) => <PartnerCard key={partner.slug} partner={partner} />)}
      </div>
    </DetailTemplate>
  );
}

export function PartnerDetail({ partner }) {
  const nearby = partner.homes.map((slug) => stays.find((stay) => stay.slug === slug)).filter(Boolean);
  return (
    <DetailTemplate eyebrow={categoryLabel(partner.category)} title={partner.name} description={partner.description}
      galleryLabel="Sobre a experiência" gallery={<PhotoGallery key={partner.slug} photos={partner.photos} name={partner.name} />}
      related={{ eyebrow: "Estadias nos Ingleses", title: "Onde ficar na região." }}
      sidebar={<>
        <h2>Antes de ir</h2>
        <dl className="fact-list">
          <div><dt>Onde encontrar</dt><dd>{partner.location}</dd></div>
          <div><dt>Informações da experiência</dt><dd>{partner.practical}</dd></div>
        </dl>
        <RouteLink className="text-link" to={partner.point ? `/mapa?ponto=${partner.slug}` : "/mapa"}>Explorar o entorno</RouteLink>
      </>}>
      <div className="listing-grid listing-grid--pair">
        {nearby.map((stay) => <StayCard key={stay.slug} stay={stay} />)}
      </div>
    </DetailTemplate>
  );
}

export function NotFound() {
  return (
    <div className="page-content">
      <PageIntro title="Página não encontrada." />
      <div className="section-width"><Action to="/">Ir para o início</Action></div>
    </div>
  );
}
