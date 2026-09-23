import { useState } from 'react';
import { dateToUnix, unixToDate, type TimestampUnit } from '../../utils/timestampConverter';
import './devtools-shared.css';

export function TimestampConverterForm() {
  const [unixInput, setUnixInput] = useState('');
  const [unit, setUnit] = useState<TimestampUnit>('seconds');
  const [dateOutput, setDateOutput] = useState<{ iso: string; local: string } | null>(null);
  const [unixError, setUnixError] = useState('');

  const [dateInput, setDateInput] = useState('');
  const [unixOutput, setUnixOutput] = useState<{ seconds: number; milliseconds: number } | null>(null);
  const [dateError, setDateError] = useState('');

  function handleUnixToDate() {
    const result = unixToDate(unixInput, unit);
    if (result.ok) {
      setDateOutput({ iso: result.iso, local: result.local });
      setUnixError('');
    } else {
      setDateOutput(null);
      setUnixError(result.error);
    }
  }

  function handleDateToUnix() {
    const result = dateToUnix(dateInput);
    if (result.ok) {
      setUnixOutput({ seconds: result.seconds, milliseconds: result.milliseconds });
      setDateError('');
    } else {
      setUnixOutput(null);
      setDateError(result.error);
    }
  }

  return (
    <section className="devtools-form">
      <h3>Conversor de timestamp Unix</h3>

      <div className="devtools-row">
        <div>
          <label htmlFor="timestamp-unix-input">Timestamp Unix</label>
          <input
            id="timestamp-unix-input"
            type="text"
            inputMode="numeric"
            placeholder="1516239022"
            value={unixInput}
            onChange={(event) => setUnixInput(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="timestamp-unit">Unidade</label>
          <select id="timestamp-unit" value={unit} onChange={(event) => setUnit(event.target.value as TimestampUnit)}>
            <option value="seconds">Segundos</option>
            <option value="milliseconds">Milissegundos</option>
          </select>
        </div>
      </div>

      <div className="devtools-actions">
        <button type="button" onClick={() => setUnixInput(String(Math.floor(Date.now() / 1000)))}>
          Usar agora
        </button>
        <button type="button" onClick={handleUnixToDate} disabled={!unixInput.trim()}>
          Converter para data
        </button>
      </div>

      {unixError && <p className="error">{unixError}</p>}
      {dateOutput && (
        <div className="result">
          <p>
            <strong>UTC (ISO):</strong> {dateOutput.iso}
          </p>
          <p>
            <strong>Local:</strong> {dateOutput.local}
          </p>
        </div>
      )}

      <hr />

      <label htmlFor="timestamp-date-input">Data (aceita ISO, ex.: 2024-01-01T12:00:00Z)</label>
      <input
        id="timestamp-date-input"
        type="text"
        placeholder="2024-01-01T12:00:00Z"
        value={dateInput}
        onChange={(event) => setDateInput(event.target.value)}
      />

      <div className="devtools-actions">
        <button type="button" onClick={handleDateToUnix} disabled={!dateInput.trim()}>
          Converter para timestamp
        </button>
      </div>

      {dateError && <p className="error">{dateError}</p>}
      {unixOutput && (
        <div className="result">
          <p>
            <strong>Segundos:</strong> {unixOutput.seconds}
          </p>
          <p>
            <strong>Milissegundos:</strong> {unixOutput.milliseconds}
          </p>
        </div>
      )}

      <p className="hint">Roda inteiro no seu navegador — nada é enviado para nossos servidores.</p>
    </section>
  );
}
