export const meta = (title: string, description: string) => [
  { title: `${title} | RIWAQ Al-Ahsa` },
  { name: "description", content: description },
  { property: "og:title", content: `${title} | RIWAQ Al-Ahsa` },
  { property: "og:description", content: description },
  { property: "og:type", content: "website" },
  { name: "twitter:card", content: "summary_large_image" },
];
