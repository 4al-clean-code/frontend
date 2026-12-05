import { evaluate } from './Evaluation'
import { Measure } from './Measure'
import { Threshold } from './Threshold'

describe('Evaluation', () => {
  it('has no deviation when conform', () => {
    expect(evaluate(new Measure(8), new Threshold(10), 'AT_MOST')).toEqual({
      measuredValue: 8,
      threshold: 10,
      comparison: 'AT_MOST',
      deviationRate: 0,
      conformity: 'CONFORM',
    })
  })

  it('reports a minor deviation', () => {
    expect(evaluate(new Measure(12), new Threshold(10), 'AT_MOST')).toMatchObject({
      deviationRate: 0.2,
      conformity: 'MINOR_DEVIATION',
    })
  })

  it('reports a major deviation', () => {
    expect(evaluate(new Measure(56), new Threshold(80), 'AT_LEAST')).toMatchObject({
      deviationRate: 0.3,
      conformity: 'MAJOR_DEVIATION',
    })
  })
})
