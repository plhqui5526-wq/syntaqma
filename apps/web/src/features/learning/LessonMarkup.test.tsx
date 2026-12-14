import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { LessonReading, LessonText } from './LessonMarkup';
import { readingDisclosure } from '../../../../api/src/learning/activity-presentation';

it('renders only the selected lesson formatting with Unicode text', () => {
  const { container } = render(
    <div>
      <LessonText version={1} text={'**Tiếng Việt** *êng* ***Việt*** ==Cần Thơ== {red:đỏ} {green:xanh lá} {blue:xanh dương}'} />
    </div>,
  );
  expect(container.querySelector('strong')?.textContent).toBe('Tiếng Việt');
  expect(container.querySelector('strong > em')?.textContent).toBe('Việt');
  expect(container.querySelector('em')?.textContent).toBe('êng');
  expect(container.querySelector('mark')?.textContent).toBe('Cần Thơ');
  expect(container.querySelector('[data-color="red"]')?.textContent).toBe('đỏ');
  expect(container.querySelector('[data-color="green"]')?.textContent).toBe('xanh lá');
  expect(container.querySelector('[data-color="blue"]')?.textContent).toBe('xanh dương');
});

it('keeps unversioned, escaped, incomplete and unsupported syntax literal', () => {
  const { container } = render(
    <section>
      <p><LessonText text={'**cũ** ==cũ== [cũ]'} /></p>
      <LessonReading text={'\\[giữ nguyên\\]\n\\*sao\\*\n**thiếu\n{purple:chữ}\n[tài liệu](javascript:alert(1))\n<img src=x onerror=alert(1)>\n\\---'} />
    </section>,
  );
  for (const text of ['**cũ** ==cũ== [cũ]', '[giữ nguyên]', '*sao*', '**thiếu', '{purple:chữ}',
    '[tài liệu](javascript:alert(1))', '<img src=x onerror=alert(1)>', '---']) {
    expect(screen.getByText(text)).toBeInTheDocument();
  }
  expect(container.querySelector('a,mark,strong,em,img,script,hr')).toBeNull();
});

it('displays cards and circles inside separated blocks without rendering the separator', () => {
  const long = 'Một cụm quá dài để đọc rõ trong một hình tròn nhỏ';
  const { blocks } = readingDisclosure('[**thẻ**]\n---\n{circle:A}\n{circle:' + long + '}\nDấu [ngoặc] trong dòng', 1);
  const { container } = render(<>{blocks.map((block) => <LessonReading key={block} text={block} />)}</>);
  expect(screen.getByText('thẻ').parentElement?.className).toContain('card');
  expect(screen.getByText('A').className).toContain('circle');
  expect(screen.getByText(long).className).toContain('card');
  expect(screen.getByText('Dấu [ngoặc] trong dòng')).toBeInTheDocument();
  expect(container.querySelector('hr')).toBeNull();
  expect(screen.queryByText('---')).not.toBeInTheDocument();
});
