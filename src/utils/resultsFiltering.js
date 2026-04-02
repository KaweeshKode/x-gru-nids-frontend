const severityOrder = { attack: 0, suspicious: 1, normal: 2 };

export function filterAndSortResults({
  results,
  labelFilter,
  searchText,
  minAlertScore,
  sortMode,
}) {
  let working = [...results];

  if (labelFilter === "suspicious_attack") {
    working = working.filter((row) => row.predicted_label_name !== "normal");
  } else if (labelFilter !== "all") {
    working = working.filter((row) => row.predicted_label_name === labelFilter);
  }

  if (searchText.trim()) {
    const term = searchText.trim().toLowerCase();
    working = working.filter(
      (row) =>
        String(row.window_id).includes(term) ||
        String(row.last_row_id).includes(term) ||
        String(row.predicted_label_name).toLowerCase().includes(term),
    );
  }

  working = working.filter((row) => row.alert_score >= minAlertScore);

  working.sort((a, b) => {
    if (sortMode === "attack_prob") {
      return b.probability_attack - a.probability_attack;
    }
    if (sortMode === "alert_score") {
      return b.alert_score - a.alert_score;
    }

    const severityDiff =
      severityOrder[a.predicted_label_name] - severityOrder[b.predicted_label_name];
    if (severityDiff !== 0) {
      return severityDiff;
    }
    return b.alert_score - a.alert_score;
  });

  return working;
}
