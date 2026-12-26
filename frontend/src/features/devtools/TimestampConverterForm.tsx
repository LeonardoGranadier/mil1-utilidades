import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import type { Language } from '../../utils/i18n';
import { dateToUnix, unixToDate, type TimestampUnit } from '../../utils/timestampConverter';
import { translateDevToolsMessage } from '../../utils/devToolsMessages';
import './devtools-shared.css';

const TEXT = {
  pt: {
    heading: 'Conversor de timestamp Unix',
    timestamp: 'Timestamp Unix',
    unit: 'Unidade',
    seconds: 'Segundos',
    milliseconds: 'Milissegundos',
    now: 'Usar agora',
    toDate: 'Converter para data',
    local: 'Horário do seu aparelho:',
    likelyMilliseconds: '⚠️ Esse número parece estar em milissegundos (um timestamp de hoje em segundos tem 10 dígitos). Troque a unidade para milissegundos.',
    date: 'Data (dd/mm/aaaa ou ISO; sem fuso, vale o horário do seu aparelho)',
    placeholder: '01/02/2024 14:30 ou 2024-02-01T14:30:00Z',
    toTimestamp: 'Converter para timestamp',
    read: 'Data lida:',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores.',
  },
  en: {
    heading: 'Timestamp converter',
    timestamp: 'Unix timestamp',
    unit: 'Unit',
    seconds: 'Seconds',
    milliseconds: 'Milliseconds',
    now: 'Use current time',
    toDate: 'Convert to date',
    local: "Your device's time:",
    likelyMilliseconds: '⚠️ This number looks like milliseconds (a current timestamp in seconds has 10 digits). Switch the unit to milliseconds.',
    date: "Date (mm/dd/yyyy or ISO; with no time zone, your device's time is used)",
    placeholder: '02/01/2024 14:30 or 2024-02-01T14:30:00Z',
    toTimestamp: 'Convert to timestamp',
    read: 'Date read:',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers.',
  },
};

export function TimestampConverterForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [unixInput, setUnixInput] = useState('');
  const [unit, setUnit] = useState<TimestampUnit>('seconds');
  const [dateInput, setDateInput] = useState('');
  // Guardam o pedido, não o resultado: as datas acompanham o idioma do site.
  const [unixRequest, setUnixRequest] = useState<{ value: string; unit: TimestampUnit } | null>(null);
  const [dateRequest, setDateRequest] = useState<{ value: string; language: Language } | null>(null);
  const dateOutput = unixRequest && unixToDate(unixRequest.value, unixRequest.unit, language);
  // A leitura da data fica com o idioma do pedido: 01/02 muda de sentido entre eles.
  const unixOutput = dateRequest && dateToUnix(dateRequest.value, dateRequest.language);

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <div className="devtools-row">
        <div>
          <label htmlFor="timestamp-unix-input">{t.timestamp}</label>
          <input
            id="timestamp-unix-input"
            type="text"
            inputMode="numeric"
            placeholder="1516239022"
            value={unixInput}
            onChange={(event) => {
          setUnixInput(event.target.value);
          setUnixRequest(null);
        }}
          />
        </div>
        <div>
          <label htmlFor="timestamp-unit">{t.unit}</label>
          <select id="timestamp-unit" value={unit} onChange={(event) => {
            setUnit(event.target.value as TimestampUnit);
            setUnixRequest(null);
          }}>
            <option value="seconds">{t.seconds}</option>
            <option value="milliseconds">{t.milliseconds}</option>
          </select>
        </div>
      </div>

      <div className="devtools-actions">
        <button type="button" onClick={() => {
            setUnixInput(String(unit === 'seconds' ? Math.floor(Date.now() / 1000) : Date.now()));
            setUnixRequest(null);
          }}>
          {t.now}
        </button>
        <button type="button" onClick={() => setUnixRequest({ value: unixInput, unit })} disabled={!unixInput.trim()}>
          {t.toDate}
        </button>
      </div>

      {dateOutput && !dateOutput.ok && <p className="error">{translateDevToolsMessage(language, dateOutput.error)}</p>}
      {dateOutput?.ok && (
        <div className="result">
          <p>
            <strong>UTC (ISO):</strong> {dateOutput.iso}
          </p>
          <p>
            <strong>{t.local}</strong> {dateOutput.local}
          </p>
          {dateOutput.likelyMilliseconds && (
            <p className="devtools-warning">
              {t.likelyMilliseconds}
            </p>
          )}
        </div>
      )}

      <hr />

      <label htmlFor="timestamp-date-input">{t.date}</label>
      <input
        id="timestamp-date-input"
        type="text"
        placeholder={t.placeholder}
        value={dateInput}
        onChange={(event) => {
          setDateInput(event.target.value);
          setDateRequest(null);
        }}
      />

      <div className="devtools-actions">
        <button type="button" onClick={() => setDateRequest({ value: dateInput, language })} disabled={!dateInput.trim()}>
          {t.toTimestamp}
        </button>
      </div>

      {unixOutput && !unixOutput.ok && <p className="error">{translateDevToolsMessage(language, unixOutput.error)}</p>}
      {unixOutput?.ok && (
        <div className="result">
          <p>
            <strong>{t.read}</strong> {unixOutput.read}
          </p>
          <p>
            <strong>{t.seconds}:</strong> {unixOutput.seconds}
          </p>
          <p>
            <strong>{t.milliseconds}:</strong> {unixOutput.milliseconds}
          </p>
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
