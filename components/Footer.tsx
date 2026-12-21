"use server";
export default async function Footer() {
  return (
    <footer className="mt-8 text-center text-sm text-gray-600">
      Garde-Copie par Maxime Jolivet - fork de{" "}
      <a
        href="https://github.com/cyberclarence/filigraneur"
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline"
      >
        Filigraneur
      </a>{" "}
      par CyberClarence - licence{" "}
      <a
        href="https://github.com/maximejolivet/garde-copie/blob/main/LICENSE"
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-600 hover:underline"
      >
        AGPL-3.0
      </a>
    </footer>
  );
}
