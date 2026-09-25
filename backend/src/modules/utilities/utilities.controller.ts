import { Controller, Get, Param, Query } from '@nestjs/common';
import { UtilitiesService } from './utilities.service.js';

@Controller('utilities')
export class UtilitiesController {
  constructor(private readonly utilitiesService: UtilitiesService) {}

  @Get('cep/:cep')
  getCep(@Param('cep') cep: string) {
    return this.utilitiesService.getCep(cep);
  }

  @Get('cnpj/:cnpj')
  getCnpj(@Param('cnpj') cnpj: string) {
    return this.utilitiesService.getCnpj(cnpj);
  }

  @Get('feriados/:ano')
  getFeriados(@Param('ano') ano: string) {
    return this.utilitiesService.getFeriados(ano);
  }

  @Get('fipe/marcas/:tipo')
  getFipeMarcas(@Param('tipo') tipo: string) {
    return this.utilitiesService.getFipeMarcas(tipo);
  }

  @Get('fipe/modelos/:tipo/:marcaId')
  getFipeModelos(@Param('tipo') tipo: string, @Param('marcaId') marcaId: string) {
    return this.utilitiesService.getFipeModelos(tipo, marcaId);
  }

  @Get('fipe/anos/:tipo/:marcaId/:modeloId')
  getFipeAnos(@Param('tipo') tipo: string, @Param('marcaId') marcaId: string, @Param('modeloId') modeloId: string) {
    return this.utilitiesService.getFipeAnos(tipo, marcaId, modeloId);
  }

  @Get('fipe/detalhes/:tipo/:marcaId/:modeloId/:anoId')
  getFipeDetalhes(
    @Param('tipo') tipo: string,
    @Param('marcaId') marcaId: string,
    @Param('modeloId') modeloId: string,
    @Param('anoId') anoId: string,
  ) {
    return this.utilitiesService.getFipeDetalhes(tipo, marcaId, modeloId, anoId);
  }

  @Get('cambio/:de/:para')
  getCurrencyConversion(@Param('de') de: string, @Param('para') para: string, @Query('valor') valor?: string) {
    return this.utilitiesService.getCurrencyConversion(de, para, valor ?? '1');
  }

  @Get('ip/:ip')
  getIpLocation(@Param('ip') ip: string) {
    return this.utilitiesService.getIpLocation(ip);
  }

  @Get('cotacao/:ticker')
  getStockQuote(@Param('ticker') ticker: string) {
    return this.utilitiesService.getStockQuote(ticker);
  }

  // Rota própria (não "cotacao/comparar") de propósito — evita colidir
  // com "cotacao/:ticker" acima, que casaria "comparar" como se fosse um
  // ticker (ordem de registro de rota importa no Express por baixo do Nest).
  @Get('cotacoes')
  getStockComparison(@Query('tickers') tickers?: string) {
    const list = (tickers ?? '').split(',').map((t) => t.trim()).filter(Boolean);
    return this.utilitiesService.getStockComparison(list);
  }

  @Get('ranking/:tipo')
  getStockRanking(@Param('tipo') tipo: string, @Query('limite') limite?: string) {
    return this.utilitiesService.getStockRanking(tipo, limite ? Number(limite) : 10);
  }
}
