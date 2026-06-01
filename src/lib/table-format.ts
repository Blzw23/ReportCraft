const escapeCell = (value: string): string =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");

export function tableTextToHtml(input: string): string {
  const rows = input
    .trim()
    .split(/\r?\n/)
    .map((row) => row.split("|").map((cell) => escapeCell(cell.trim())));

  if (rows.length === 0) {
    return "<table></table>";
  }

  const [header, ...body] = rows;
  const headHtml = `<thead><tr>${header
    .map((cell) => `<th>${cell}</th>`)
    .join("")}</tr></thead>`;
  const bodyHtml = `<tbody>${body
    .map(
      (row) =>
        `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`
    )
    .join("")}</tbody>`;

  return `<table>${headHtml}${bodyHtml}</table>`;
}
