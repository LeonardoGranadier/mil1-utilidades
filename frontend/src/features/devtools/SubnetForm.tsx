import { useState } from 'react';
import { useLanguage } from '../../context/useLanguage';
import { describeSubnet, parseCidr, splitSubnet, type AddressKind } from '../../utils/subnet';
import { Facts } from './LookupForm';
import '../mathfinance/mathfinance-shared.css';
import './devtools-shared.css';
import './LookupForm.css';

const SHOWN = 64;

const TEXT = {
  pt: {
    locale: 'pt-BR',
    heading: 'Calculadora de sub-rede IPv4',
    address: 'Endereço com prefixo ou máscara',
    invalid: 'Use um endereço com prefixo, como 192.168.0.10/24, ou com máscara, como 192.168.0.10 255.255.255.0.',
    network: 'Rede',
    range: 'Endereços para aparelhos',
    hosts: 'Quantidade',
    broadcast: 'Broadcast',
    mask: 'Máscara',
    wildcard: 'Máscara curinga (ACL)',
    kind: 'Tipo do endereço',
    kinds: {
      private: 'Rede interna (privado)',
      loopback: 'O próprio aparelho (loopback)',
      linkLocal: 'Automático, sem DHCP (link-local)',
      carrier: 'Interno da operadora (CGNAT)',
      multicast: 'Multicast',
      reserved: 'Reservado',
      documentation: 'Exemplos em documentação',
      public: 'Internet (público)',
    } satisfies Record<AddressKind, string>,
    split: 'Dividir em redes menores',
    noSplit: 'Não dividir',
    splitTitle: (count: string, prefix: number) => `${count} redes /${prefix}`,
    shown: (count: number) => `Mostrando as primeiras ${count}.`,
    to: 'a',
    hint: 'Roda inteiro no seu navegador — nada é enviado para nossos servidores. Em /31 e /32, todos os endereços contam, sem reservar rede e broadcast.',
  },
  en: {
    locale: 'en-US',
    heading: 'IPv4 subnet calculator',
    address: 'Address with a prefix or mask',
    invalid: 'Use an address with a prefix, such as 192.168.0.10/24, or with a mask, such as 192.168.0.10 255.255.255.0.',
    network: 'Network',
    range: 'Usable addresses',
    hosts: 'How many',
    broadcast: 'Broadcast',
    mask: 'Mask',
    wildcard: 'Wildcard mask (ACL)',
    kind: 'Address type',
    kinds: {
      private: 'Internal network (private)',
      loopback: 'The device itself (loopback)',
      linkLocal: 'Automatic, no DHCP (link-local)',
      carrier: 'Internal to the carrier (CGNAT)',
      multicast: 'Multicast',
      reserved: 'Reserved',
      documentation: 'Documentation examples',
      public: 'Internet (public)',
    } satisfies Record<AddressKind, string>,
    split: 'Split into smaller networks',
    noSplit: 'Do not split',
    splitTitle: (count: string, prefix: number) => `${count} /${prefix} networks`,
    shown: (count: number) => `Showing the first ${count}.`,
    to: 'to',
    hint: 'Runs entirely in your browser. Nothing is sent to our servers. In /31 and /32 every address counts, with none set aside for network and broadcast.',
  },
};

export function SubnetForm() {
  const { language } = useLanguage();
  const t = TEXT[language];
  const [text, setText] = useState('');
  const [newPrefix, setNewPrefix] = useState(0);
  const parsed = parseCidr(text);
  const subnet = parsed && describeSubnet(parsed.ip, parsed.prefix);
  const number = (value: number) => value.toLocaleString(t.locale);
  // A divisão escolhida pode não caber em um endereço digitado depois.
  const split = parsed && newPrefix > parsed.prefix ? splitSubnet(parsed.ip, parsed.prefix, newPrefix, SHOWN) : null;

  return (
    <section className="devtools-form">
      <h3>{t.heading}</h3>

      <label htmlFor="subnet-address">{t.address}</label>
      <input
        id="subnet-address"
        type="text"
        autoComplete="off"
        placeholder="192.168.0.10/24"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />

      {text.trim() !== '' && !subnet && <p className="error">{t.invalid}</p>}
      {parsed && subnet && (
        <div className="result lookup-result">
          <Facts
            items={[
              [t.network, `${subnet.network}/${subnet.prefix}`],
              [t.range, subnet.hosts === 1 ? subnet.firstHost : `${subnet.firstHost} ${t.to} ${subnet.lastHost}`],
              [t.hosts, number(subnet.hosts)],
              [t.broadcast, parsed.prefix >= 31 ? null : subnet.broadcast],
              [t.mask, subnet.mask],
              [t.wildcard, subnet.wildcard],
              [t.kind, t.kinds[subnet.kind]],
            ]}
          />

          {parsed.prefix < 32 && (
            <>
              <label htmlFor="subnet-split">{t.split}</label>
              <select id="subnet-split" value={split ? newPrefix : 0} onChange={(event) => setNewPrefix(Number(event.target.value))}>
                <option value={0}>{t.noSplit}</option>
                {Array.from({ length: 32 - parsed.prefix }, (_, index) => parsed.prefix + index + 1).map((prefix) => (
                  <option key={prefix} value={prefix}>
                    {t.splitTitle(number(2 ** (prefix - parsed.prefix)), prefix)}
                  </option>
                ))}
              </select>
            </>
          )}
          {split && (
            <>
              <h5>{t.splitTitle(number(split.total), newPrefix)}</h5>
              <ul className="lookup-list">
                {split.subnets.map((item) => (
                  <li key={item.network}>
                    {item.network}/{item.prefix}
                    <small>{item.hosts === 1 ? item.firstHost : `${item.firstHost} ${t.to} ${item.lastHost}`}</small>
                  </li>
                ))}
              </ul>
              {split.total > SHOWN && <p>{t.shown(SHOWN)}</p>}
            </>
          )}
        </div>
      )}

      <p className="hint">{t.hint}</p>
    </section>
  );
}
