const SAVED = "SAVED";

// Decides if a change also sets or clears the day the user applied.
// - The user typed a day, or emptied the field: that always wins.
// - A job leaves "Saved" without a day: we fill in today.
// - A job goes back to "Saved": we clear the day, but only if we filled it in ourselves.
export function getAppliedDateChange(current, change, today) {
  if (change.appliedAt !== undefined) {
    return { appliedAt: change.appliedAt, isAppliedAtAutomatic: false };
  }

  const wasSaved = current.status === SAVED;
  const isSaved = (change.status ?? current.status) === SAVED;
  if (wasSaved && !isSaved && !current.appliedAt) {
    return { appliedAt: today, isAppliedAtAutomatic: true };
  }
  if (!wasSaved && isSaved && current.isAppliedAtAutomatic) {
    return { appliedAt: null, isAppliedAtAutomatic: false };
  }
  return {};
}
