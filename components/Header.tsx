export default function Header() {
  return (
    <header className="w-full border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:py-5">
        <h1 className="text-xl font-semibold tracking-tight">Garde-Copie</h1>
      </div>
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 pb-5">
        <p className="text-lg font-medium">Protégez vos copies de documents avant de les partager.</p>
        <p className="text-sm text-muted">
          Le filigrane s&apos;applique dans votre navigateur, vos fichiers ne sortent jamais de votre appareil.{" "}
          <svg aria-hidden="true" viewBox="-0.12 -0.12 3.24 2.24" className="ml-1 inline h-6 w-auto align-[-0.35em]">
            <defs>
              <clipPath id="drapeau-fr">
                <rect width="3" height="2" rx="0.2" />
              </clipPath>
            </defs>
            <rect x="-0.12" y="-0.12" width="3.24" height="2.24" rx="0.3" fill="#fff" />
            <g clipPath="url(#drapeau-fr)">
              <rect width="1" height="2" fill="#002395" />
              <rect x="1" width="1" height="2" fill="#fff" />
              <rect x="2" width="1" height="2" fill="#ED2939" />
            </g>
          </svg>
        </p>
      </div>
    </header>
  );
}
