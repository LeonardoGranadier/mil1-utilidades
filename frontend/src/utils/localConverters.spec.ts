import { jsonToJava } from './jsonToJava';
import { formatInBase, groupDigits, parseInBase } from './numberBases';
import { convertStorage } from './storageUnits';
import { describeSubnet, parseCidr, splitSubnet } from './subnet';
import { jsonToXml, xmlToJson } from './xmlJson';

describe('number bases', () => {
  it('converts without rounding, with prefixes, signs and spaces', () => {
    expect(formatInBase(parseInBase('0xFFFF_FFFF_FFFF_FFFF', 16)!, 10)).toBe('18446744073709551615');
    expect(formatInBase(parseInBase('-1111 1111', 2)!, 16)).toBe('-FF');
    expect(parseInBase('0', 10)).toBe(0n);
    // Em hexadecimal, "0b1" é um número, e não um prefixo.
    expect(parseInBase('0b1', 16)).toBe(177n);
    expect([parseInBase('12', 2), parseInBase('9', 8), parseInBase('1.5', 10), parseInBase('0x', 16), parseInBase('', 10), parseInBase('1'.repeat(1001), 2)]).toEqual(Array(6).fill(null));
    expect(groupDigits('-11111', 2)).toBe('-0001 1111');
    expect(groupDigits('1234', 10)).toBe('1234');
  });
});

describe('subnet', () => {
  const describeText = (text: string) => {
    const { ip, prefix } = parseCidr(text)!;
    return describeSubnet(ip, prefix);
  };
  it('describes common and extreme networks', () => {
    expect(describeText('192.168.0.10/24')).toEqual({
      prefix: 24, mask: '255.255.255.0', wildcard: '0.0.0.255', network: '192.168.0.0', broadcast: '192.168.0.255',
      firstHost: '192.168.0.1', lastHost: '192.168.0.254', hosts: 254, kind: 'private',
    });
    expect(describeText('200.1.2.3 255.255.255.240')).toMatchObject({ prefix: 28, network: '200.1.2.0', hosts: 14, kind: 'public' });
    expect(describeText('255.255.255.255/0')).toMatchObject({ mask: '0.0.0.0', network: '0.0.0.0', broadcast: '255.255.255.255', hosts: 4294967294 });
    expect(describeText('10.0.0.1/31')).toMatchObject({ firstHost: '10.0.0.0', lastHost: '10.0.0.1', hosts: 2 });
    expect(describeText('8.8.8.8/32')).toMatchObject({ firstHost: '8.8.8.8', lastHost: '8.8.8.8', hosts: 1 });
    expect(['172.31.0.1/16', '172.32.0.1/16', '100.127.0.1/10', '127.0.0.1/8'].map((text) => describeText(text).kind)).toEqual(['private', 'public', 'carrier', 'loopback']);
  });
  it('refuses what is not an address', () => {
    for (const text of ['', '192.168.0.1', '192.168.0.256/24', '192.168.0/24', '1.1.1.1/33', '1.1.1.1 255.0.255.0', '010.0.0.1/8']) expect(parseCidr(text), text).toBeNull();
  });
  it('splits, showing only the first ones', () => {
    const { ip } = parseCidr('10.1.0.0/16')!;
    const { total, subnets } = splitSubnet(ip, 16, 24, 3);
    expect(total).toBe(256);
    expect(subnets.map(({ network }) => network)).toEqual(['10.1.0.0', '10.1.1.0', '10.1.2.0']);
  });
});

it('storage: tells 1000 from 1024, and bytes from bits', () => {
  expect(convertStorage(1, 'TB', 'GiB')).toBeCloseTo(931.32, 2);
  expect(convertStorage(500, 'Mbit', 'MB')).toBe(62.5);
  expect(convertStorage(1, 'KiB', 'B')).toBe(1024);
});

describe('XML and JSON', () => {
  const toJson = (xml: string) => {
    const result = xmlToJson(xml);
    return result.ok ? (JSON.parse(result.output) as unknown) : result.error;
  };
  it('keeps attributes, lists, text and leading zeros', () => {
    expect(toJson('<a x="1">\n  <cep>01310</cep><cep/>\n  <b c="2">oi</b><![CDATA[<z>]]>\n</a>')).toEqual({
      a: { '@x': '1', cep: ['01310', ''], b: { '@c': '2', '#text': 'oi' }, '#text': '<z>' },
    });
    expect(toJson('<a><b></a>')).toBe('invalidXml');
    expect(toJson('<!DOCTYPE a [<!ENTITY x "y">]><a>&x;</a>')).toBe('entity');
  });
  it('writes XML back, escaping and keeping every digit', () => {
    const xml = (json: string) => {
      const result = jsonToXml(json);
      return result.ok ? result.output.split('\n').slice(1).join('\n') : result.error;
    };
    expect(xml('{"a":{"@x":"\\"&","n":12345678901234567890,"t":["1 < 2",null]}}')).toBe(
      '<a x="&quot;&amp;">\n  <n>12345678901234567890</n>\n  <t>1 &lt; 2</t>\n  <t/>\n</a>',
    );
    expect(xml('[1,2]')).toBe('<root>\n  <item>1</item>\n  <item>2</item>\n</root>');
    expect(xml('{"a b":1}')).toEqual({ badName: 'a b' });
    expect(xml('{x}')).toBe('invalidJson');
    const json = '{"pedido":{"@id":"7","item":[{"nome":"a"},{"nome":"b"}]}}';
    const back = jsonToXml(json);
    expect(back.ok && toJson(back.output)).toEqual(JSON.parse(json));
  });
});

describe('JSON to Java', () => {
  const java = (json: string, style: 'record' | 'class' = 'record') => {
    const result = jsonToJava(json, 'pedido', style);
    return result.ok ? result.output : result;
  };
  it('picks types by the value, and renames what Java does not accept', () => {
    expect(java('{"id":1,"total":3000000000,"huge":12345678901234567890,"price":1.5,"ok":true,"class":"x","string":{"a":null}}')).toBe(
      `import com.fasterxml.jackson.annotation.JsonProperty;
import java.math.BigInteger;

record Pedido(
    int id,
    long total,
    BigInteger huge,
    double price,
    boolean ok,
    @JsonProperty("class") String classValue,
    String2 string
) {}

record String2(
    Object a
) {}`,
    );
  });
  it('merges the items of a list: missing or null is not a primitive', () => {
    expect(java('{"itens":[{"a":1,"b":1},{"a":3000000000,"b":null},{"a":2,"c":[true]}]}')).toContain(
      'record Item(\n    long a,\n    Integer b,\n    List<Boolean> c\n) {}',
    );
  });
  it('writes classes, and tells where the JSON is wrong', () => {
    expect(java('{"ok":true}', 'class')).toBe(
      'class Pedido {\n    private boolean ok;\n\n    public boolean isOk() {\n        return ok;\n    }\n\n    public void setOk(boolean ok) {\n        this.ok = ok;\n    }\n}',
    );
    expect(java('{\n"a":}')).toEqual({ ok: false, line: 2, column: 5 });
  });
});
