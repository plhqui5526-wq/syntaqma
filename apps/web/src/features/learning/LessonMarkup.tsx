import { memo } from 'react';
import type { ReactNode } from 'react';
import styles from './LessonMarkup.module.css';

// Delimiters must touch non-space content. A single escape yields literal text.
const inlinePattern = /\\(?<escaped>[\\*=[\]{}-])|(?<!\*)(?<weight>\*{1,3})(?![\s*])(?<emphasis>(?:\\.|[^\\*\n])*?[^\s\\*]|\\[^\n])\k<weight>(?!\*)|(?<![=])==(?<highlight>(?:\\.|[^\\=\n])+)==(?![=])|\{(?<color>red|green|blue):(?<colored>(?:\\.|[^\\{}\n])+)\}/gu;

function unescapeMarkup(value: string) {
  return value.replace(/\\([\\*=[\]{}-])/gu, '$1');
}

export function LessonText({
  text,
  version,
}: {
  text: string;
  version?: 1;
}) {
  if (version !== 1) return text;
  const nodes: ReactNode[] = [];
  let end = 0;
  for (const match of text.matchAll(inlinePattern)) {
    const { escaped, weight, emphasis, highlight, color, colored } = match.groups!;
    const index = match.index;
    nodes.push(text.slice(end, index));
    if (escaped) nodes.push(escaped);
    else if (weight === '*') nodes.push(<em key={index}>{unescapeMarkup(emphasis)}</em>);
    else if (weight === '**') nodes.push(<strong key={index}>{unescapeMarkup(emphasis)}</strong>);
    else if (weight === '***') nodes.push(<strong key={index}><em>{unescapeMarkup(emphasis)}</em></strong>);
    else if (highlight?.trim()) nodes.push(<mark key={index} className={styles.highlight}>{unescapeMarkup(highlight)}</mark>);
    else if (colored?.trim()) nodes.push(<span key={index} className={styles.color} data-color={color}>{unescapeMarkup(colored)}</span>);
    else nodes.push(match[0]);
    end = index + match[0].length;
  }
  nodes.push(text.slice(end));
  return nodes;
}

export const LessonReading = memo(function LessonReading({ text }: { text: string }) {
  return (
    <div className={styles.reading}>
      {text.split(/\r?\n/u).map((line, index) => {
        const trimmed = line.trim();
        const card = /^\[((?:\\.|[^\\[\]])+)\]$/u.exec(trimmed)?.[1];
        const circle = /^\{circle:((?:\\.|[^\\{}])+)\}$/u.exec(trimmed)?.[1];
        const content = card ?? circle;
        if (content?.trim()) {
          const shape = circle && [...unescapeMarkup(circle)].length <= 24 ? styles.circle : styles.card;
          return <div key={index} className={shape}><LessonText text={content} version={1} /></div>;
        }
        return <div key={index}><LessonText text={line} version={1} /></div>;
      })}
    </div>
  );
});
