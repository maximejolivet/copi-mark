export default function Footer() {
  return (
    <footer className="w-full border-t border-line">
      <p className="mx-auto max-w-6xl px-5 py-5 text-sm text-muted">
        Garde-Copie par{" "}
        <a
          href="https://www.maxime.bzh"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-fg"
        >
          Maxime Jolivet
        </a>
        , fork de{" "}
        <a
          href="https://github.com/cyberclarence/filigraneur"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-fg"
        >
          Filigraneur
        </a>{" "}
        par CyberClarence. Licence{" "}
        <a
          href="https://github.com/maximejolivet/garde-copie/blob/main/LICENSE"
          target="_blank"
          rel="noopener noreferrer"
          className="underline underline-offset-2 hover:text-fg"
        >
          AGPL-3.0
        </a>
        .
      </p>
    </footer>
  );
}
