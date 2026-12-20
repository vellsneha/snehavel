import { Link } from "react-router-dom";
import PageLayout from "../components/PageLayout";
import { placeItems } from "../data/placeItems";
import "./PlacesPage.css";

export default function PlacesPage() {
  return (
    <PageLayout className="page page-places">
      <div className="places-page">
        <header className="places-header">
          <Link to="/" className="places-back">
            ← back
          </Link>
          <h1 className="places-title">places i&apos;ve been</h1>
        </header>

        <div className="places-list">
          {placeItems.map((place, index) => (
            <article
              key={place.id}
              className={[
                "places-entry",
                index % 2 === 1 ? "is-flip" : "",
                place.wide ? "is-wide" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              <figure className="places-figure">
                <img
                  src={place.image}
                  alt={place.alt}
                  width={place.width}
                  height={place.height}
                  style={{ aspectRatio: `${place.width} / ${place.height}` }}
                  loading={index < 2 ? "eager" : "lazy"}
                  decoding="async"
                />
              </figure>
              <div className="places-caption">
                <h2 className="places-name">{place.name}</h2>
                {place.where ? <p className="places-where">{place.where}</p> : null}
              </div>
            </article>
          ))}
        </div>
      </div>
    </PageLayout>
  );
}
