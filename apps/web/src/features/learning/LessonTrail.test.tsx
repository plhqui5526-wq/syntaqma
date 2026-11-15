import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { LessonTrail } from './LessonTrail';
import { StartOrb } from '../home/components/StartOrb';
import type { CatalogLesson } from './api';

const lessons: CatalogLesson[] = [
  {
    id: 'one',
    number: '1.1',
    title: 'Giới thiệu',
    estimatedMinutes: 10,
    status: 'completed',
    access: 'completed',
  },
  {
    id: 'two',
    number: '1.2',
    title: 'Tên và tuổi',
    estimatedMinutes: 12,
    status: 'started',
    access: 'available',
  },
  {
    id: 'three',
    number: '1.3',
    title: 'Quê quán',
    estimatedMinutes: 10,
    status: 'new',
    access: 'locked',
  },
];

describe('lesson trail', () => {
  it('makes only accessible stones interactive and preserves the three states', async () => {
    render(
      <MemoryRouter>
        <LessonTrail
          lessons={lessons}
          unitNumber={1}
        />
      </MemoryRouter>,
    );
    const user = userEvent.setup();
    expect(screen.getByRole('button', { name: /Bài 1.3/ })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Bài 1.2/ })).toHaveAttribute(
      'aria-current',
      'step',
    );
    await user.click(screen.getByRole('button', { name: /Bài 1.3/ }));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Bài 1.2/ }));
    expect(screen.getByRole('link', { name: /Tiếp tục học/ })).toHaveAttribute(
      'href',
      '/learn/lessons/two',
    );
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Bài 1.2/ })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: /Bài 1.1/ }));
    expect(screen.getByRole('link', { name: /Xem lại bài/ })).toHaveAttribute(
      'href',
      '/learn/lessons/one',
    );
  });

  it('uses three shared rings per lesson and alternates Unit colors without changing the home orb', () => {
    const { container } = render(
      <MemoryRouter>
        <StartOrb
          isOpen={false}
          onToggle={() => {}}
          buttonRef={null}
        />
        <LessonTrail
          lessons={lessons}
          unitNumber={1}
        />
        <LessonTrail
          lessons={[{ ...lessons[1], number: '2.1' }]}
          unitNumber={2}
        />
      </MemoryRouter>,
    );
    expect(
      container.querySelector('[data-ring-count="2"]')?.children,
    ).toHaveLength(2);
    const rings = container.querySelectorAll('[data-ring-count="3"]');
    expect(rings).toHaveLength(4);
    rings.forEach((ring) => expect(ring.children).toHaveLength(3));
    expect(
      screen.getByRole('list', { name: 'Lộ trình bài học Unit 1' }),
    ).toHaveAttribute('data-tone', 'purple');
    expect(
      screen.getByRole('list', { name: 'Lộ trình bài học Unit 2' }),
    ).toHaveAttribute('data-tone', 'blue');
  });
});
