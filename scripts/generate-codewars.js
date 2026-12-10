const fs = require("fs");

const USERNAME = "alexandre-delsol";
const API_URL = `https://www.codewars.com/api/v1/users/${USERNAME}`;

async function generateCard() {
  const response = await fetch(API_URL);

  if (!response.ok) {
    throw new Error(`Codewars API error: ${response.status}`);
  }

  const user = await response.json();

  const rank = user.ranks.overall;
  const languages = Object.entries(user.ranks.languages || {})
    .sort((a, b) => b[1].score - a[1].score);

  const visibleLanguages = languages.slice(0, 5);

  const escapeXml = (value) =>
    String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&apos;"
    })[char]);

  const languageRows = visibleLanguages.map(([name, data], i) => {
    const y = 330 + i * 42;
    const label = escapeXml(name.toUpperCase());
    const rankName = escapeXml(data.name);
    const barWidth = Math.max(4, Math.min(300, data.score / 10));

    return `
      <text x="40" y="${y}" fill="#c9d1d9"
        font-size="13" font-weight="600">${label}</text>
      <rect x="160" y="${y - 13}" width="300" height="9"
        rx="4" fill="#30363d"/>
      <rect x="160" y="${y - 13}" width="${barWidth}" height="9"
        rx="4" fill="#e53935"/>
      <text x="490" y="${y}" fill="#e6edf3"
        font-size="13" text-anchor="end">${rankName}</text>
    `;
  }).join("");

  // Hauteur calculée selon le nombre de langages affichés
  const cardHeight = 350 + visibleLanguages.length * 42;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg"
       width="550" height="${cardHeight}"
       viewBox="0 0 550 ${cardHeight}">
    <rect width="550" height="100%" rx="16"
      fill="#0d1117" stroke="#30363d"/>

    <text x="30" y="40" fill="#e53935"
      font-size="20" font-weight="bold">CODEWARS</text>
    <text x="520" y="40" fill="#8b949e"
      font-size="12" text-anchor="end">PROFILE STATISTICS</text>

    <text x="30" y="80" fill="#f0f6fc"
      font-size="18" font-weight="bold">${escapeXml(user.username)}</text>

    <line x1="30" y1="105" x2="520" y2="105" stroke="#30363d"/>

    <g>
      <text x="40" y="145" fill="#8b949e" font-size="12">OVERALL RANK</text>
      <text x="40" y="180" fill="#e53935"
        font-size="27" font-weight="bold">${escapeXml(rank.name)}</text>

      <text x="300" y="145" fill="#8b949e" font-size="12">HONOR POINTS</text>
      <text x="300" y="180" fill="#f0f6fc"
        font-size="27" font-weight="bold">${user.honor.toLocaleString("en-US")}</text>

      <text x="40" y="225" fill="#8b949e" font-size="12">COMPLETED KATAS</text>
      <text x="40" y="260" fill="#f0f6fc"
        font-size="23" font-weight="bold">${user.codeChallenges.totalCompleted}</text>

      <text x="300" y="225" fill="#8b949e" font-size="12">LEADERBOARD</text>
      <text x="300" y="260" fill="#f0f6fc"
        font-size="23" font-weight="bold">#${user.leaderboardPosition.toLocaleString("en-US")}</text>
    </g>

    <line x1="30" y1="285" x2="520" y2="285" stroke="#30363d"/>

    <text x="40" y="310" fill="#e53935"
      font-size="13" font-weight="bold">LANGUAGE RANKS</text>

    ${languageRows}

    <text x="520" y="${cardHeight - 12}"
      fill="#8b949e" font-size="10" text-anchor="end">
      Updated automatically with GitHub Actions
    </text>
  </svg>`;

  fs.mkdirSync("assets", { recursive: true });
  fs.writeFileSync("assets/codewars.svg", svg);

  console.log("Codewars card generated successfully!");
}

generateCard().catch((error) => {
  console.error(error);
  process.exit(1);
});
