import { render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';
import { RubricLevel } from './RubricLevel';

it('uses each rubric scale and leaves unknown or single-level scores neutral', () => {
  const levels = [
    { score: -2, label: 'Needs support' },
    { score: 5, label: 'Developing' },
    { score: 10, label: 'Strong' },
  ];
  render(<>
    <RubricLevel score={10} levels={levels} />
    <RubricLevel score={-2} levels={levels} />
    <RubricLevel score={5} levels={levels} />
    <RubricLevel score={4} levels={levels} />
    <RubricLevel score={3} levels={[{ score: 3, label: 'Single' }]} />
  </>);
  expect(screen.getByText('Mức 10 · Strong')).toHaveAttribute('data-tone', 'positive');
  expect(screen.getByText('Mức -2 · Needs support')).toHaveAttribute('data-tone', 'negative');
  expect(screen.getByText('Mức 5 · Developing')).not.toHaveAttribute('data-tone');
  expect(screen.getByText('Mức 4')).not.toHaveAttribute('data-tone');
  expect(screen.getByText('Mức 3 · Single')).not.toHaveAttribute('data-tone');
});
