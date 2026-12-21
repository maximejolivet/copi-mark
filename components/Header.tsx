export default function Header() {
  return (
    <header className="w-full border-b border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:py-5">
        <h1 className="text-xl font-semibold tracking-tight">Garde-Copie</h1>
        <p className="text-sm text-muted">Filigrane local, aucun envoi de fichier</p>
      </div>
    </header>
  );
}
