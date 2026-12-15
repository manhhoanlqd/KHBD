import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  ShadingType,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
  convertMillimetersToTwip,
} from "docx";

const FONT_NAME = "Times New Roman";
const BODY_SIZE = 26; // 13pt (Chuẩn văn bản hành chính Việt Nam theo NĐ 30/2020)

interface InlineSegment {
  text: string;
  bold?: boolean;
  italic?: boolean;
  code?: boolean;
}

/**
 * Parse inline markdown formatting (***bold italic***, **bold**, *italic*, `code`) into clean Word TextRuns.
 */
function parseInlineRuns(line: string, baseBold = false, baseItalic = false): TextRun[] {
  const segments: InlineSegment[] = [];
  const regex = /(\*\*\*[^*]+\*\*\*|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(line)) !== null) {
    if (match.index > lastIndex) {
      segments.push({ text: line.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith("***") && token.endsWith("***")) {
      segments.push({ text: token.slice(3, -3), bold: true, italic: true });
    } else if (token.startsWith("**") && token.endsWith("**")) {
      segments.push({ text: token.slice(2, -2), bold: true });
    } else if (token.startsWith("*") && token.endsWith("*")) {
      segments.push({ text: token.slice(1, -1), italic: true });
    } else if (token.startsWith("`") && token.endsWith("`")) {
      segments.push({ text: token.slice(1, -1), code: true, bold: true });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < line.length) {
    segments.push({ text: line.slice(lastIndex) });
  }

  if (segments.length === 0) {
    return [
      new TextRun({
        text: line,
        font: FONT_NAME,
        size: BODY_SIZE,
        bold: baseBold,
        italics: baseItalic,
      }),
    ];
  }

  return segments.map((seg) => {
    const isNlsTag = /\[NLS[^\]]*\]/.test(seg.text);
    const isAtmTag = /\[ATM[^\]]*\]/.test(seg.text);
    const isAiTag = /\[NL\s*AI[^\]]*\]/i.test(seg.text);
    return new TextRun({
      text: seg.text,
      font: FONT_NAME,
      size: BODY_SIZE,
      bold: baseBold || Boolean(seg.bold) || isNlsTag || isAtmTag || isAiTag,
      italics: baseItalic || Boolean(seg.italic),
      color: isNlsTag
        ? "0C726A"
        : isAtmTag
        ? "B45309"
        : isAiTag
        ? "1D4ED8"
        : "111827",
    });
  });
}

function parseLineWithBreaks(
  line: string,
  baseBold = false,
  baseItalic = false
): TextRun[] {
  const parts = line.split(/<br\s*\/?>/i);
  const runs: TextRun[] = [];
  parts.forEach((part, idx) => {
    if (idx > 0) {
      runs.push(new TextRun({ break: 1 }));
    }
    runs.push(...parseInlineRuns(part.trim(), baseBold, baseItalic));
  });
  return runs;
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  return /^\|?(\s*:?-+:?\s*\|)+\s*:?-+:?\s*\|?$/.test(trimmed);
}

function splitTableCells(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").map((cell) => cell.trim());
}

function buildWordTable(lines: string[]): Table {
  const dataLines = lines.filter((l) => !isTableSeparator(l));
  const parsedRows = dataLines.map((rowLine) => splitTableCells(rowLine));
  const maxCols = Math.max(1, ...parsedRows.map((r) => r.length));

  const rows = parsedRows.map((rawCells, rowIndex) => {
    const cells: string[] =
      rawCells.length < maxCols
        ? [...rawCells, ...Array<string>(maxCols - rawCells.length).fill("")]
        : rawCells.slice(0, maxCols);
    const isHeader = rowIndex === 0;

    return new TableRow({
      tableHeader: isHeader,
      children: cells.map((cellText) => {
        const subLines = cellText.split(/<br\s*\/?>/i);
        return new TableCell({
          shading: isHeader
            ? {
                type: ShadingType.CLEAR,
                color: "auto",
                fill: "E6F2F4",
              }
            : undefined,
          margins: {
            top: 90,
            bottom: 90,
            left: 120,
            right: 120,
          },
          children: subLines.map(
            (sub) =>
              new Paragraph({
                spacing: { before: 40, after: 40, line: 276 },
                children: parseInlineRuns(sub.trim(), isHeader, false),
              })
          ),
        });
      }),
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 6, color: "64748B" },
      bottom: { style: BorderStyle.SINGLE, size: 6, color: "64748B" },
      left: { style: BorderStyle.SINGLE, size: 6, color: "64748B" },
      right: { style: BorderStyle.SINGLE, size: 6, color: "64748B" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" },
      insideVertical: { style: BorderStyle.SINGLE, size: 4, color: "94A3B8" },
    },
    rows,
  });
}

function markdownToDocxChildren(markdown: string): Array<Paragraph | Table> {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const children: Array<Paragraph | Table> = [];
  let i = 0;

  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      children.push(
        new Paragraph({
          spacing: { before: 120, after: 120 },
          border: {
            bottom: { style: BorderStyle.SINGLE, size: 6, color: "CBD5E1" },
          },
        })
      );
      i++;
      continue;
    }

    // Markdown table block
    if (
      line.includes("|") &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const tableLines: string[] = [lines[i], lines[i + 1]];
      i += 2;
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        tableLines.push(lines[i]);
        i++;
      }
      children.push(buildWordTable(tableLines));
      children.push(new Paragraph({ spacing: { before: 60, after: 60 } }));
      continue;
    }

    // Headings
    if (line.startsWith("# ")) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          alignment: AlignmentType.CENTER,
          spacing: { before: 160, after: 120, line: 276 },
          children: [
            new TextRun({
              text: line.slice(2).replace(/\*\*/g, "").trim(),
              font: FONT_NAME,
              size: 30, // 15pt
              bold: true,
              color: "123249",
            }),
          ],
        })
      );
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_2,
          spacing: { before: 200, after: 90, line: 276 },
          children: [
            new TextRun({
              text: line.slice(3).replace(/\*\*/g, "").trim(),
              font: FONT_NAME,
              size: 28, // 14pt
              bold: true,
              color: "123249",
            }),
          ],
        })
      );
      i++;
      continue;
    }

    if (line.startsWith("### ")) {
      children.push(
        new Paragraph({
          heading: HeadingLevel.HEADING_3,
          spacing: { before: 150, after: 70, line: 276 },
          children: parseInlineRuns(line.slice(4).trim(), true, false),
        })
      );
      i++;
      continue;
    }

    if (line.startsWith("#### ")) {
      children.push(
        new Paragraph({
          spacing: { before: 110, after: 50, line: 276 },
          children: parseInlineRuns(line.slice(5).trim(), true, true),
        })
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith("> ")) {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 80, line: 276 },
          indent: { left: 280, right: 180 },
          shading: {
            type: ShadingType.CLEAR,
            color: "auto",
            fill: "F1F8F7",
          },
          children: parseLineWithBreaks(line.slice(2).trim()),
        })
      );
      i++;
      continue;
    }

    // Bullet item (- or * or +)
    const bulletMatch = rawLine.match(/^(\s*)[-*+]\s+(.*)$/);
    if (bulletMatch) {
      const indentSpaces = bulletMatch[1].length;
      const level = Math.min(Math.floor(indentSpaces / 2), 2);
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 50, line: 276 },
          indent: { left: 360 + level * 260, hanging: 220 },
          children: [
            new TextRun({
              text: level === 0 ? "- " : "+ ",
              font: FONT_NAME,
              size: BODY_SIZE,
            }),
            ...parseLineWithBreaks(bulletMatch[2].trim()),
          ],
        })
      );
      i++;
      continue;
    }

    // Ordered list item
    const orderedMatch = rawLine.match(/^(\s*)(\d+\.)\s+(.*)$/);
    if (orderedMatch) {
      const indentSpaces = orderedMatch[1].length;
      const level = Math.min(Math.floor(indentSpaces / 2), 2);
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 50, line: 276 },
          indent: { left: 360 + level * 260, hanging: 260 },
          children: [
            new TextRun({
              text: `${orderedMatch[2]} `,
              font: FONT_NAME,
              size: BODY_SIZE,
              bold: true,
            }),
            ...parseLineWithBreaks(orderedMatch[3].trim()),
          ],
        })
      );
      i++;
      continue;
    }

    // Standard paragraph
    children.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        spacing: { before: 40, after: 80, line: 276 },
        children: parseLineWithBreaks(line),
      })
    );
    i++;
  }

  if (children.length === 0) {
    children.push(new Paragraph({ children: [] }));
  }

  return children;
}

function sanitizeFileName(name: string): string {
  const cleaned = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .replace(/[^a-zA-Z0-9_-]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 80);
  return cleaned || "Ke_hoach_bai_day_CV5512";
}

/**
 * Xuất Kế hoạch bài dạy ra file Word (.docx) chuẩn khổ A4 hành chính Việt Nam (Times New Roman 13pt).
 */
export async function exportLessonPlanToDocx(
  markdownContent: string,
  fileTitle: string
): Promise<void> {
  const children = markdownToDocxChildren(markdownContent);

  const doc = new Document({
    creator: "Trợ lý giáo án Tin học THCS",
    title: fileTitle || "Ke_hoach_bai_day_CV5512",
    description:
      "Kế hoạch bài dạy Tin học THCS theo CV 5512, tích hợp NLS (TT 02/2025), ATM (QĐ 830) và NL AI (QĐ 2422)",
    sections: [
      {
        properties: {
          page: {
            size: {
              width: convertMillimetersToTwip(210),
              height: convertMillimetersToTwip(297),
            },
            margin: {
              top: convertMillimetersToTwip(20),
              bottom: convertMillimetersToTwip(20),
              left: convertMillimetersToTwip(25),
              right: convertMillimetersToTwip(15),
            },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${sanitizeFileName(fileTitle)}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
