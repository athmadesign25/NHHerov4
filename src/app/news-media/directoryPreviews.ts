import type { FacilityGallery, MediaStory } from "./media";
import { storyFormat } from "./storyFormat";

// These episodes share a filming setup, or cover the same event. A single
// preview represents each series in the directory; the archive carries every episode.
const previewSeries = [
  ["X2dxcBL1Ox0", "XLHfAxp4ksA", "wrImmJzEQAs", "Tda7s3jcaRM", "FpTuHuC-U3g"],
  ["ZA0N1jkqLQA", "uZ0wIDrTiFA"],
  ["pgqTchwyNfY", "b554qQdqH10"],
  ["iO7wEhLnXKY", "2MVGaCWdrRs"],
  ["t9W2PtZ-75c", "https://nss-nine.vercel.app/event-walkathon.html"],
];
const seriesKeys = new Map(previewSeries.flatMap(series => series.map(id => [id, series[0]] as const)));
function previewKey(story: MediaStory) {
  return seriesKeys.get(story.videoId || story.href || "") || story.image;
}

// Allocate one window per facility each round. Give locations with the fewest
// publications first choice when a clinician publishes at several practices.
export function directoryPreviews(units: FacilityGallery[]) {
  const rows = [...units].sort((a, b) => a.stories.length - b.stories.length);
  const selections = new Map<number, MediaStory[]>();
  const images = new Set<string>();
  const titles = new Set<string>();
  const destinations = new Set<string>();
  for (let slot = 0; slot < 3; slot++) {
    for (const unit of rows) {
      const selected = selections.get(unit.id) || [];
      const candidates = unit.stories.filter(story => story.href && !destinations.has(story.href)
        && !images.has(previewKey(story)) && !titles.has(story.title.trim().toLowerCase()));
      const formats = new Set(selected.map(item => storyFormat(item).group));
      const next = candidates.find(item => !formats.has(storyFormat(item).group)) || candidates[0];
      if (!next) continue;
      images.add(previewKey(next));
      titles.add(next.title.trim().toLowerCase());
      destinations.add(next.href!);
      selections.set(unit.id, [...selected, next]);
    }
  }
  return selections;
}
