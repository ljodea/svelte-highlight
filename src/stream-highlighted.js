/**
 * Append-only buffer for completed (line-finalized) stream HTML.
 *
 * Building `highlighted = sealed + tail` from scratch every animation frame
 * copies the sealed prefix each time, which is O(n) per frame and O(n²) over
 * a stream of length n. Appending only newly completed line HTML is O(n)
 * total for the whole stream.
 */

/**
 * @returns {{
 *   appendLines: (lines: string[]) => void,
 *   reset: () => void,
 *   toString: () => string,
 *   lineCount: number,
 * }}
 */
export function createCompletedHtmlBuffer() {
  let html = "";
  let lineCount = 0;
  return {
    /** @param {string[]} lines */
    appendLines(lines) {
      for (let i = 0; i < lines.length; i++) {
        if (lineCount > 0) html += "\n";
        html += lines[i];
        lineCount++;
      }
    },
    reset() {
      html = "";
      lineCount = 0;
    },
    toString() {
      return html;
    },
    get lineCount() {
      return lineCount;
    },
  };
}

/**
 * Whether a streaming repaint should re-materialize the full `highlighted`
 * string for the `highlight` event.
 *
 * While mounted and not done, only completed-line changes need a new full
 * string: the live preview is already painted via split line rendering, and
 * re-joining the sealed prefix on every pending-character frame is the O(n²)
 * cost. SSR (`!mounted`) and the final `done` pass still need a full string.
 *
 * @param {{
 *   mounted: boolean,
 *   done: boolean,
 *   completedLinesChanged: boolean,
 * }} state
 */
export function shouldRematerializeHighlighted({
  mounted,
  done,
  completedLinesChanged,
}) {
  if (done || !mounted) return true;
  return completedLinesChanged;
}
