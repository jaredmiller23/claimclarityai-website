// Horizontal dimensions span both slopes, including the overhangs.
// Rise is measured in inches per 12 inches of horizontal run.
function gable(width, length, rise) {
  return width * length * Math.hypot(1, rise / 12)
}
