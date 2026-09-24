import { identity, contact, policies } from '../../data/profile';
import { scrollToTop } from './scroll';

export function Footer() {
  return (
    <footer className="border-t border-line py-16">
      <div className="shell">
        <div className="readable flex flex-col gap-10 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-display-m font-medium text-bone">Let’s build something.</p>
            <a
              href={`mailto:${contact.email}`}
              className="link-underline mt-4 inline-block break-all font-mono text-label uppercase text-amber"
            >
              {contact.email}
            </a>
          </div>

          <nav aria-label="Elsewhere" className="flex gap-7 font-mono text-label uppercase">
            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline py-2.5 text-ash transition-colors duration-micro hover:text-bone"
            >
              GitHub
            </a>
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="link-underline py-2.5 text-ash transition-colors duration-micro hover:text-bone"
            >
              LinkedIn
            </a>
            {contact.resume && (
              <a
                href={contact.resume}
                download
                className="link-underline py-2.5 text-ash transition-colors duration-micro hover:text-bone"
              >
                Résumé
              </a>
            )}
            <button
              onClick={scrollToTop}
              className="link-underline py-2.5 text-ash transition-colors duration-micro hover:text-bone"
            >
              Top ↑
            </button>
          </nav>
        </div>

        <div className="readable mt-14 grid gap-5 border-t border-line pt-6 font-mono text-label uppercase text-ash sm:grid-cols-[1fr_auto] sm:items-end">
          <span>
            © {new Date().getFullYear()} {identity.name}
          </span>
          <nav
            aria-label="Repository policies"
            className="flex flex-wrap gap-x-6 gap-y-2 sm:justify-end"
          >
            <a
              href={policies.standards}
              className="link-underline py-2.5 transition-colors duration-micro hover:text-bone"
            >
              Engineering standards
            </a>
            <a
              href={policies.license}
              className="link-underline py-2.5 transition-colors duration-micro hover:text-bone"
            >
              Code: MIT
            </a>
          </nav>
          <span className="sm:col-span-2 sm:text-right">{identity.location}</span>
        </div>
      </div>
    </footer>
  );
}
