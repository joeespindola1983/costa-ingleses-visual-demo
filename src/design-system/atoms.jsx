export function RouteLink({ to, back, children, ...props }) {
  return <a href={`#${to}`} data-back={back ? "" : undefined} {...props}>{children}</a>;
}

export function Picture({ picture, eager = false, ...props }) {
  return <img src={picture.src} alt={picture.alt} loading={eager ? "eager" : "lazy"} draggable="false" {...props} />;
}

export function Action({ to, variant, className = "", children, ...props }) {
  const appearance = ["button", variant && `button--${variant}`, className].filter(Boolean).join(" ");
  if (to) return <RouteLink to={to} className={appearance} {...props}>{children}</RouteLink>;
  return <button type="button" className={appearance} {...props}>{children}</button>;
}

export function Eyebrow({ children }) {
  return <p className="eyebrow">{children}</p>;
}
