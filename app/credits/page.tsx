import { getI18n } from "../../lib/server.ts";
import { ALL_PHOTOS, licenseUrl } from "../../lib/photos.ts";

export default async function Credits() {
  const { t } = await getI18n();
  return (
    <>
      <h1>{t.credits}</h1>
      <p>{t.cropped}</p>
      <ul className="credits">
        {ALL_PHOTOS.map((p) => {
          const terms = licenseUrl(p.license);
          const title = p.file.replace(/\.jpe?g$/i, "");
          return (
            <li key={p.src}>
              <img src={p.src} alt="" width={320} height={160} loading="lazy" />
              <div>
                <h2 translate="no">{title}</h2>
                <dl>
                  <dt>{t.author}</dt><dd translate="no">{p.author}</dd>
                  <dt>{t.license}</dt><dd>{terms ? <a href={terms} rel="license">{p.license}</a> : p.license}</dd>
                </dl>
                <a href={p.source}>{t.source}</a>
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
