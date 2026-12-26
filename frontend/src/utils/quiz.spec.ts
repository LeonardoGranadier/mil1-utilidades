import { BRAZIL_STATES } from '../features/geography/brazilStates';
import { createQuiz, QUIZ_OPTIONS, QUIZ_ROUNDS } from './quiz';

const ufs = BRAZIL_STATES.map(({ uf }) => uf);

describe('createQuiz', () => {
  it('never repeats an answer and always offers 4 different options with the right one', () => {
    for (let game = 0; game < 200; game += 1) {
      const rounds = createQuiz(ufs);
      expect(new Set(rounds.map(({ answer }) => answer)).size).toBe(QUIZ_ROUNDS);
      for (const { answer, options } of rounds) {
        expect(new Set(options).size).toBe(QUIZ_OPTIONS);
        expect(options).toContain(answer);
      }
    }
  });

  it('does not favor a position for the right option', () => {
    const counts = [0, 0, 0, 0];
    for (let game = 0; game < 400; game += 1) {
      createQuiz(ufs).forEach(({ answer, options }) => (counts[options.indexOf(answer)] += 1));
    }
    // 4.000 rodadas: 1.000 por posição, com folga de mais de 7 desvios-padrão.
    counts.forEach((count) => expect(Math.abs(count - 1000)).toBeLessThan(200));
  });
});

describe('lookalikes', () => {
  it('never offers two nearly identical pictures in the same round', () => {
    const ids = ['TD', 'RO', 'A', 'B', 'C', 'D'];
    let together = 0;
    for (let game = 0; game < 300; game += 1) {
      for (const { answer, options } of createQuiz(ids, [['TD', 'RO']])) {
        expect(options).toHaveLength(QUIZ_OPTIONS);
        // As duas como opções erradas não atrapalham: nenhuma é a resposta.
        if ((answer === 'TD' || answer === 'RO') && options.includes('TD') && options.includes('RO')) together += 1;
      }
    }
    expect(together).toBe(0);
  });
});

describe('BRAZIL_STATES', () => {
  it('has the 26 states and the Federal District, each with a shape inside the map', () => {
    expect(new Set(ufs).size).toBe(27);
    expect(BRAZIL_STATES.map(({ capital }) => capital).every(Boolean)).toBe(true);
    for (const { box, path } of BRAZIL_STATES) {
      expect(path).toMatch(/^M[\d.]+ [\d.]+L.*Z$/);
      expect(box[0] + box[2]).toBeLessThanOrEqual(1000.1);
    }
  });
});
