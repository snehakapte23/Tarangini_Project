import { buildStory } from '../domain/story.js';

export default function Story({ result }) {
  const { summary, years } = buildStory(result);
  return (
    <section id="story">
      <h2>The story in a minute</h2>
      {years.length === 0 && <p>There is not enough usable data to tell a story. Check the data alerts.</p>}
      {summary.length > 0 && <p>{summary.join(' ')}</p>}
      <dl>{years.map(({ year, lines }) => (
        <div key={year} className="story-year">
          <dt>FY {year}</dt>
          <dd>{lines.length ? lines.map((line) => <p key={line}>{line}</p>) : <p>Nothing recorded.</p>}</dd>
        </div>))}
      </dl>
    </section>
  );
}
