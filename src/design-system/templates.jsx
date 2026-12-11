import { Footer, SiteHeader } from "./organisms.jsx";
import { PageIntro, SectionHeading } from "./molecules.jsx";

export function SiteTemplate({ children, path, area, home, homeBlocks, preview, onNavigate }) {
  return (
    <div className="site" onClick={onNavigate}>
      <a className="skip-link" href="#conteudo">Ir para o conteúdo</a>
      <SiteHeader route={path} home={home} homeBlocks={homeBlocks} area={area} booking={area !== "busca"} />
      <main id="conteudo" tabIndex={-1}>{children}</main>
      <Footer preview={preview} />
    </div>
  );
}

export function DetailTemplate({ eyebrow, title, description, gallery, sidebar, galleryLabel, related, children }) {
  return (
    <>
      <PageIntro eyebrow={eyebrow} title={title}>{description}</PageIntro>
      <section className="section-width page-content detail-layout" aria-label={galleryLabel}>
        {gallery}
        <aside className="detail-aside">{sidebar}</aside>
      </section>
      <section className="section-width page-content detail-related">
        <SectionHeading eyebrow={related.eyebrow} title={related.title} />
        {children}
      </section>
    </>
  );
}
