import { Reveal } from "@/components/reveal"
import type { ArchiveEntry } from "@/lib/archives"

export function MissionLog({ entries, onOpen }: { entries: ArchiveEntry[]; onOpen: (year: number) => void }) {
  return (
    <section className="log" id="previous-hackathons" aria-labelledby="log-heading">
      <div className="log-inner">
        <Reveal behavior="section">
          <header className="page-band-head">
            <h2 id="log-heading" className="page-band-title">
              Previous Hackathons
            </h2>
          </header>
        </Reveal>

        <ol className="log-list">
          {entries.map((entry, index) => {
            const body = (
              <>
                <span className="log-year" data-year={entry.year}>
                  {entry.year}
                </span>
                <span className="log-meta">
                  <span className="log-kind">{entry.kind === "snapshot" ? "Archived website" : "Devpost"}</span>
                  <span className="log-summary">{entry.summary}</span>
                </span>
                <span className="log-arrow" aria-hidden="true">
                  →
                </span>
              </>
            )

            return (
              <li key={entry.year}>
                <Reveal behavior="panel" delay={index * 90}>
                  {entry.kind === "snapshot" ? (
                    <button type="button" className="log-entry" onClick={() => onOpen(entry.year)}>
                      {body}
                    </button>
                  ) : (
                    <a className="log-entry" href={entry.href} target="_blank" rel="noreferrer">
                      {body}
                    </a>
                  )}
                </Reveal>
              </li>
            )
          })}
        </ol>
      </div>
    </section>
  )
}
