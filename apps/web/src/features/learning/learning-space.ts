export type LearningSpace = 'study' | 'practice';

export function spacePath(space: LearningSpace = 'study') {
  return space === 'practice' ? '/practice' : '/learn';
}

export function spaceQuery(space: LearningSpace = 'study') {
  return space === 'practice' ? '?space=practice' : '';
}

export function unitTone(space: LearningSpace, number: number) {
  if (space === 'practice') return number % 2 === 1 ? 'pink' : 'purple';
  return number % 2 === 1 ? 'purple' : 'blue';
}
