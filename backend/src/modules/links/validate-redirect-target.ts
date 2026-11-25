import { isIP } from 'node:net';

/**
 * Bloqueia encurtar links para alvos internos/privados (docs/SECURITY.md,
 * seção "URLs": SSRF, destinos internos perigosos, metadata services).
 *
 * O encurtador não busca a URL no próprio servidor (só redireciona via
 * 302) — o risco é indireto: outro sistema que segue o link de dentro de
 * uma rede confiável (scanner, bot de preview, proxy corporativo) vira
 * vítima de SSRF através do redirect. Ex.: um link curto para
 * "http://169.254.169.254/latest/meta-data/" redirecionaria esse sistema
 * para o serviço de metadata da nuvem dele.
 *
 * Checa só IPs literais (v4/v6) e "localhost" — sem resolução de DNS aqui
 * de propósito: adicionar uma chamada de rede síncrona ao criar um link
 * introduziria exatamente a "ausência de timeout" que docs/SECURITY.md
 * também pede evitar, e nomes de domínio internos arbitrários (VPN, rede
 * corporativa) não têm como ser enumerados de forma confiável. Residual:
 * um domínio público que resolve para um IP interno (DNS rebinding) não é
 * pego por esta checagem — mitigação completa exigiria resolver e checar
 * o IP no momento do uso (fora do escopo desta correção; ver ADR-018).
 */
export function isBlockedRedirectTarget(url: string): boolean {
  let hostname: string;
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return true;
  }

  // `localhost` e qualquer subdomínio `.localhost` (ADR-095). Pela RFC 6761,
  // o nome `localhost` e todos os seus subdomínios são reservados para o
  // loopback — `admin.localhost` resolve para 127.0.0.1/::1 na maioria dos
  // sistemas. Um teste automatizado contra o backend local criou um link
  // curto para `http://admin.localhost/` porque a checagem antiga só cobria o
  // nome exato `localhost`. Sufixo (não um Set), para pegar qualquer rótulo.
  if (hostname === 'localhost' || hostname.endsWith('.localhost')) {
    return true;
  }

  const bracketless = hostname.replace(/^\[|\]$/g, '');
  const ipVersion = isIP(bracketless);

  if (ipVersion === 4) {
    return isBlockedIpv4(bracketless);
  }
  if (ipVersion === 6) {
    return isBlockedIpv6(bracketless);
  }

  // Não é um IP literal (é um hostname/domínio) — sem resolução de DNS aqui.
  return false;
}

function isBlockedIpv4(ip: string): boolean {
  const octets = ip.split('.').map(Number);
  const [a, b] = octets;

  if (a === 127) return true; // loopback (127.0.0.0/8)
  if (a === 10) return true; // privado (10.0.0.0/8)
  if (a === 172 && b >= 16 && b <= 31) return true; // privado (172.16.0.0/12)
  if (a === 192 && b === 168) return true; // privado (192.168.0.0/16)
  if (a === 169 && b === 254) return true; // link-local (169.254.0.0/16) — inclui metadata de cloud
  if (a === 0) return true; // "esta rede" (0.0.0.0/8)

  return false;
}

// IPv4 embutido num IPv6 (::ffff:127.0.0.1, que o URL normaliza para
// ::ffff:7f00:1): o navegador conecta no IPv4 de dentro — sem isso, era
// um jeito de passar pelo bloqueio de 127.0.0.1/192.168.x (ADR-091).
const IPV4_MAPPED_HEX = /^::ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/;
const IPV4_MAPPED_DOTTED = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/;

function embeddedIpv4(ip: string): string | null {
  const dotted = IPV4_MAPPED_DOTTED.exec(ip);
  if (dotted) return dotted[1];

  const hex = IPV4_MAPPED_HEX.exec(ip);
  if (!hex) return null;
  const high = parseInt(hex[1], 16);
  const low = parseInt(hex[2], 16);
  return [high >> 8, high & 0xff, low >> 8, low & 0xff].join('.');
}

function isBlockedIpv6(ip: string): boolean {
  if (ip === '::1') return true; // loopback
  if (ip === '::') return true; // unspecified

  const normalized = ip.toLowerCase();
  const ipv4 = embeddedIpv4(normalized);
  if (ipv4 !== null) {
    return isBlockedIpv4(ipv4);
  }

  if (normalized.startsWith('fe8') || normalized.startsWith('fe9') || normalized.startsWith('fea') || normalized.startsWith('feb')) {
    return true; // link-local (fe80::/10)
  }
  if (normalized.startsWith('fc') || normalized.startsWith('fd')) {
    return true; // unique local address (fc00::/7)
  }

  return false;
}
