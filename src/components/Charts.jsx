import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine, Label } from 'recharts';
import { money, percent, STATUS } from '../utils/format.js';

const REASON = {
  missing: 'No usable accounts for this year are in the file.',
  suspect: 'The filed value looks wrong, so it is not plotted.',
};

function Tip({ active, label, series, field, name }) {
  const row = series.find((r) => r.year === label);
  if (!active || !row) return null;
  const change = row[`${field}Change`];
  return (
    <div className="tip">
      <strong>FY {row.year}</strong>
      <div>{name}: {row[field] == null ? 'Not plotted' : money(row[field])}</div>
      {change && <div>Change: {money(change.amount)} {change.percent != null && `(${percent(change.percent)})`}</div>}
      <div>Filing ID: {row.filingId ?? 'none'}</div>
      <div>{REASON[row.status] ?? STATUS[row.status]}</div>
    </div>
  );
}

function YearTick({ x, y, payload, series }) {
  const row = series.find((r) => r.year === payload.value);
  return (
    <text x={x} y={y + 12} textAnchor="middle" fontSize="11" fill="#566073">
      <tspan x={x}>{payload.value}</tspan>
      <tspan x={x} dy="14">{row?.filingId ?? 'no filing'}{row?.status === 'corrected' ? '*' : ''}</tspan>
    </text>
  );
}

export default function Charts({ series }) {
  const parts = (field, name) => (
    <>
      <CartesianGrid stroke="#e6e9ef" vertical={false} />
      <XAxis dataKey="year" padding={{ left: 28, right: 28 }} interval={0} height={56} tickLine={false} tick={<YearTick series={series} />}>
        <Label value="Financial year and filing ID" position="insideBottom" fontSize={12} />
      </XAxis>
      <YAxis width={92} tick={{ fontSize: 11 }} tickFormatter={(v) => (v === 0 ? '0' : money(v))}>
        <Label value={`${name} (₹)`} angle={-90} position="insideLeft" fontSize={12} />
      </YAxis>
      <Tooltip content={<Tip series={series} field={field} name={name} />} />
    </>
  );
  const gaps = series.filter((r) => r.revenue == null);
  if (series.every((r) => r.revenue == null)) {
    return <section id="charts"><h2>Revenue and profit</h2><p>There are no usable figures to chart.</p></section>;
  }
  return (
    <section id="charts">
      <h2>Revenue and profit</h2>
      <p className="swipe muted">Swipe a chart sideways to see all years.</p>
      {gaps.length > 0 && (
        <ul className="muted">{gaps.map((r) => <li key={r.year}>FY {r.year} is a gap, not zero{r.filingId && ` (${r.filingId})`}: {REASON[r.status]}</li>)}</ul>
      )}
      {series.some((r) => r.status === 'corrected') && <p className="flag">* Assumed unit correction applied. Not filed data.</p>}
      <div className="charts">
        <figure><figcaption>Revenue by year</figcaption>
          <div className="scroll"><div className="plot">
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={series}>{parts('revenue', 'Revenue')}<Bar dataKey="revenue" fill="#16305c" isAnimationActive={false} /></BarChart>
            </ResponsiveContainer>
          </div></div>
        </figure>
        <figure><figcaption>Profit or loss by year</figcaption>
          <div className="scroll"><div className="plot">
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={series}>{parts('profit', 'Profit')}<ReferenceLine y={0} stroke="#8a93a5" />
                <Line dataKey="profit" stroke="#2f7a5a" strokeWidth={2} dot={{ r: 4 }} connectNulls={false} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div></div>
        </figure>
      </div>
    </section>
  );
}
