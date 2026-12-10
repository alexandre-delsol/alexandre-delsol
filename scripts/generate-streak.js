const fs = require("fs");

const USERNAME = process.env.GH_USERNAME || "alexandre-delsol";
const TOKEN = process.env.GITHUB_TOKEN;

async function generateStreak() {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const response = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${TOKEN}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      query,
      variables: { login: USERNAME }
    })
  });

  const result = await response.json();

  if (!response.ok || result.errors || !result.data?.user) {
    throw new Error(JSON.stringify(result.errors || result));
  }

  const calendar = result.data.user.contributionsCollection.contributionCalendar;
  const days = calendar.weeks
    .flatMap(week => week.contributionDays)
    .sort((a, b) => a.date.localeCompare(b.date));

  const activeDays = days.filter(day => day.contributionCount > 0);

  const longestStreak = (() => {
    let longest = 0;
    let current = 0;

    for (const day of days) {
      if (day.contributionCount > 0) {
        current++;
        longest = Math.max(longest, current);
      } else {
        current = 0;
      }
    }

    return longest;
  })();

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86400000)
    .toISOString().slice(0, 10);

  let currentStreak = 0;
  let index = days.length - 1;

  if (days[index]?.date === today && days[index].contributionCount === 0) {
    index--;
  }

  if (days[index]?.date === today || days[index]?.date === yesterday) {
    while (index >= 0 && days[index].contributionCount > 0) {
      currentStreak++;
      index--;
    }
  }

  const total = calendar.totalContributions;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg"
       width="500" height="180" viewBox="0 0 500 180">
    <rect width="500" height="180" rx="14"
      fill="#1a1b27" stroke="#414868"/>

    <text x="25" y="35" fill="#7aa2f7"
      font-size="17" font-weight="bold">GITHUB STREAK</text>

    <text x="25" y="85" fill="#c0caf5"
      font-size="35" font-weight="bold">${currentStreak}</text>
    <text x="25" y="108" fill="#a9b1d6"
      font-size="12">CURRENT STREAK (DAYS)</text>

    <line x1="180" y1="55" x2="180" y2="125"
      stroke="#414868"/>

    <text x="205" y="85" fill="#9ece6a"
      font-size="35" font-weight="bold">${longestStreak}</text>
    <text x="205" y="108" fill="#a9b1d6"
      font-size="12">LONGEST STREAK (DAYS)</text>

    <line x1="360" y1="55" x2="360" y2="125"
      stroke="#414868"/>

    <text x="385" y="85" fill="#bb9af7"
      font-size="25" font-weight="bold">${total.toLocaleString("en-US")}</text>
    <text x="385" y="108" fill="#a9b1d6"
      font-size="12">CONTRIBUTIONS</text>

    <text x="475" y="155" fill="#565f89"
      font-size="10" text-anchor="end">
      ${USERNAME} • Updated daily
    </text>
  </svg>`;

  fs.mkdirSync("assets", { recursive: true });
  fs.writeFileSync("assets/github-streak.svg", svg);

  console.log("GitHub streak generated successfully!");
}

generateStreak().catch(error => {
  console.error(error);
  process.exit(1);
});
