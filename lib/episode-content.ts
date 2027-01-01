export type EpisodeContent = {
  title?: string;
  description?: string;
};

// Add confirmed episode-specific copy here as titles and summaries become available.
const episodeContent: Record<number, EpisodeContent> = {
  1: {title: "第1話「日常。」", description: "仕事に疲れ、ベランダで一服するご主人。趣味も恋人もない日常を思う夜から、物語が始まります。"},
  2: {title: "第2話「最後のやりたいこと」", description: "やりたいことリストに残っていた「オープンカーに乗る」。ご主人は中古車店で、一台のロードスターと出会います。"}
};

export function getEpisodeContent(number: number): Required<EpisodeContent> {
  const content = episodeContent[number] ?? {};

  return {
    title: content.title ?? `第${number}話`,
    description:
      content.description ??
      `中古車呪縛霊まりんちゃん 第${number}話の4コマ漫画。海夢とご主人の日常を描きます。`
  };
}
