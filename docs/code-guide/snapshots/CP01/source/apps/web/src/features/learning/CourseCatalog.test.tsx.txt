import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountProvider } from '../account/AccountProvider';
import { accountApi, anonymousSession } from '../account/api';
import { CatalogPage } from './CatalogPage';
import { learningApi } from './api';
import type { Catalog } from './api';

const task = {
  id: 'unit-1-writing',
  title: 'Introduce yourself',
  prompt: 'Write a paragraph about yourself.',
  requirements: ['Use full sentences.', 'Give your name.'],
  minSentences: 5,
  maxSentences: 6,
  access: 'locked' as const,
};
const unit = {
  id: 'unit-1',
  title: 'Giới thiệu',
  number: 1,
  centralText: {
    title: 'Meet Bao',
    sentences: [{ number: 1, text: 'My name is Bao.' }],
    notes: [],
  },
  writingTask: task,
  lessons: [
    {
      id: 'one',
      number: '1.1',
      title: 'Tên và tuổi',
      estimatedMinutes: 10,
      status: 'completed' as const,
      access: 'completed' as const,
    },
    {
      id: 'two',
      number: '1.2',
      title: 'Quê quán',
      estimatedMinutes: 12,
      status: 'new' as const,
      access: 'available' as const,
    },
  ],
};
const catalog: Catalog = {
  courses: [
    {
      id: 'writing-1',
      title: 'Writing 1',
      availability: 'available',
      units: [unit],
    },
    {
      id: 'writing-2',
      title: 'Writing 2',
      availability: 'coming-soon',
      units: [],
    },
    {
      id: 'writing-3',
      title: 'Writing 3',
      availability: 'coming-soon',
      units: [],
    },
  ],
};
afterEach(() => vi.restoreAllMocks());
beforeEach(() => {
  vi.spyOn(accountApi, 'session').mockResolvedValue(anonymousSession);
});

describe('course selection and writing brief', () => {
  it('uses Practice content, colors and lesson links in the shared catalog', async () => {
    const practice = structuredClone(catalog);
    practice.courses[0].id = 'practice-writing-1';
    practice.courses[0].units[0].number = 2;
    vi.spyOn(learningApi, 'catalog').mockResolvedValue(practice);
    render(
      <MemoryRouter initialEntries={['/practice?course=practice-writing-1']}>
        <AccountProvider>
          <CatalogPage space="practice" />
        </AccountProvider>
      </MemoryRouter>,
    );
    expect(
      await screen.findByRole('heading', { name: 'Không gian Practice' }),
    ).toBeInTheDocument();
    const trail = await screen.findByRole('list', {
      name: /Lộ trình bài học Unit 2/,
    });
    expect(trail).toHaveAttribute('data-tone', 'purple');
    expect(learningApi.catalog).toHaveBeenCalledWith('practice');
    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: /Bài 1.2/ }));
    expect(screen.getByRole('link', { name: 'Bắt đầu học' })).toHaveAttribute(
      'href',
      '/practice/lessons/two',
    );
  });

  it('selects one course, opens its path and collapses the previous selection', async () => {
    vi.spyOn(learningApi, 'catalog').mockResolvedValue(catalog);
    render(
      <MemoryRouter>
        <AccountProvider>
          <CatalogPage />
        </AccountProvider>
      </MemoryRouter>,
    );
    const user = userEvent.setup();
    const writingOne = await screen.findByRole('button', { name: /Writing 1/ });
    expect(
      screen.queryByRole('list', { name: /Lộ trình bài học/ }),
    ).not.toBeInTheDocument();
    await user.click(writingOne);
    expect(writingOne).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByRole('button', { name: /Nhiệm vụ viết Unit 1/ }),
    ).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Writing 2/ }));
    expect(writingOne).toHaveAttribute('aria-expanded', 'false');
    expect(
      screen.queryByRole('list', { name: /Lộ trình bài học/ }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Writing 2');
    await user.click(screen.getByRole('button', { name: /Writing 2/ }));
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('places the writing stone last and links it to its own page when unlocked', async () => {
    const ready = structuredClone(catalog);
    ready.courses[0].units[0].writingTask!.access = 'available';
    ready.courses[0].units[0].lessons[1].access = 'completed';
    ready.courses[0].units[0].lessons[1].status = 'completed';
    vi.spyOn(learningApi, 'catalog').mockResolvedValue(ready);
    render(
      <MemoryRouter initialEntries={['/learn?course=writing-1']}>
        <AccountProvider>
          <CatalogPage />
        </AccountProvider>
      </MemoryRouter>,
    );
    const writing = await screen.findByRole('button', {
      name: /Nhiệm vụ viết Unit 1/,
    });
    const trail = screen.getByRole('list', { name: /Lộ trình bài học Unit 1/ });
    expect(trail.lastElementChild).toContainElement(writing);
    await userEvent.setup().click(writing);
    expect(screen.getByRole('link', { name: /Mở bài viết/ })).toHaveAttribute(
      'href',
      '/learn/writing/unit-1-writing',
    );
  });
});
