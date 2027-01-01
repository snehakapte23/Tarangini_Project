import { useMemo, useState } from 'react';
import { buildDashboard } from '../domain/buildDashboard.js';
import { DISCLAIMER } from '../utils/format.js';
import Overview from './Overview.jsx';
import Summary from './Summary.jsx';
import Story from './Story.jsx';
import Suspects from './Suspects.jsx';
import Charts from './Charts.jsx';
import { Timeline, Alerts, Filings } from './Records.jsx';

const SECTIONS = [['overview', 'Overview'], ['story', 'Story'], ['financials', 'Financials'], ['suspect', 'Suspect values'], ['charts', 'Charts'],
  ['timeline', 'Timeline'], ['alerts', 'Data alerts'], ['filings', 'Filings']];

export default function Dashboard({ data }) {
  const [corrected, setCorrected] = useState(false);
  const result = useMemo(() => buildDashboard(data, { applyCorrections: corrected }), [data, corrected]);
  const [menu, setMenu] = useState(false);
  const canCorrect = result.issues.some((i) => i.code === 'SUSPECT_VALUE');

  if (data.filings.length === 0) {
    return <p className="state">The data file has no filings, so there is nothing to show yet.</p>;
  }

  return (
    <div className="shell">
      <nav className="sidebar" aria-label="Sections">
        <strong className="brand">Filings review</strong>
        <button className="menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>{menu ? 'Close' : 'Menu'}</button>
        <ul className={menu ? 'open' : ''} onClick={() => setMenu(false)}>{SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}</ul>
      </nav>
      <main>
        <Overview result={result} />
        <Story result={result} />
        <Summary result={result} />
        <Suspects suspects={result.suspects}>
        {canCorrect && (
          <label className="toggle">
            <input type="checkbox" checked={corrected} onChange={(e) => setCorrected(e.target.checked)} />
            Apply suggested unit corrections (an assumption, not filed data)
          </label>
        )}
        </Suspects>
        <Charts series={result.series} />
        <Timeline records={result.records} issues={result.issues} />
        <Alerts issues={result.issues} />
        <Filings filings={data.filings} issues={result.issues} />
        <footer className="disclaimer">{DISCLAIMER}</footer>
      </main>
    </div>
  );
}
