import { siteConfig } from '../../data/siteConfig';

/** Styled in-app 404, used when the host serves index.html with __NOT_FOUND__ set. */
export function NotFound() {
  const n = siteConfig.notFound;
  return (
    <main className="notfound" id="main">
      <div className="shell notfound__inner">
        <span className="mono-label">Error — {n.code}</span>
        <p className="notfound__code display" aria-hidden="true">
          {n.code}
        </p>
        <h1 className="notfound__title display">{n.heading}</h1>
        <p className="notfound__body">{n.body}</p>
        <a className="btn btn--signal" href="./" data-cursor="HOME">
          {n.cta}
          <span className="btn__arrow" aria-hidden="true">
            ←
          </span>
        </a>
      </div>
    </main>
  );
}
