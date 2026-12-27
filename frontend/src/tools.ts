import { lazyTool, type ToolComponent } from './utils/lazyTool';

// Cada ferramenta é um arquivo à parte, baixado só quando alguém a abre
// (ADR-135). `scripts/prerender-seo.mjs` lê estas linhas para saber qual
// arquivo adiantar em cada página: manter uma por linha, neste formato.
const ConvertAudioForm = lazyTool(() => import('./features/audio/ConvertAudioForm').then((module) => module.ConvertAudioForm));
const NormalizeAudioForm = lazyTool(() => import('./features/audio/NormalizeAudioForm').then((module) => module.NormalizeAudioForm));
const SubtitleForm = lazyTool(() => import('./features/audio/SubtitleForm').then((module) => module.SubtitleForm));
const TranscribeAudioForm = lazyTool(() => import('./features/audio/TranscribeAudioForm').then((module) => module.TranscribeAudioForm));
const DeputiesForm = lazyTool(() => import('./features/congress/CongressForm').then((module) => module.DeputiesForm));
const SenatorsForm = lazyTool(() => import('./features/congress/CongressForm').then((module) => module.SenatorsForm));
const BankCodesForm = lazyTool(() => import('./features/curiosities/BankCodesForm').then((module) => module.BankCodesForm));
const BooksForm = lazyTool(() => import('./features/curiosities/BooksForm').then((module) => module.BooksForm));
const DictionaryForm = lazyTool(() => import('./features/curiosities/DictionaryForm').then((module) => module.DictionaryForm));
const NamePopularityForm = lazyTool(() => import('./features/curiosities/NamePopularityForm').then((module) => module.NamePopularityForm));
const NutritionForm = lazyTool(() => import('./features/curiosities/NutritionForm').then((module) => module.NutritionForm));
const OnThisDayForm = lazyTool(() => import('./features/curiosities/OnThisDayForm').then((module) => module.OnThisDayForm));
const SpeciesForm = lazyTool(() => import('./features/curiosities/SpeciesForm').then((module) => module.SpeciesForm));
const Base64Form = lazyTool(() => import('./features/devtools/Base64Form').then((module) => module.Base64Form));
const CaseConverterForm = lazyTool(() => import('./features/devtools/CaseConverterForm').then((module) => module.CaseConverterForm));
const ColorConverterForm = lazyTool(() => import('./features/devtools/ColorConverterForm').then((module) => module.ColorConverterForm));
const CompareLibrariesForm = lazyTool(() => import('./features/devtools/CompareLibrariesForm').then((module) => module.CompareLibrariesForm));
const CronToTextForm = lazyTool(() => import('./features/devtools/CronToTextForm').then((module) => module.CronToTextForm));
const CssFormatterForm = lazyTool(() => import('./features/devtools/CssFormatterForm').then((module) => module.CssFormatterForm));
const DiffTextForm = lazyTool(() => import('./features/devtools/DiffTextForm').then((module) => module.DiffTextForm));
const DnsForm = lazyTool(() => import('./features/devtools/DnsForm').then((module) => module.DnsForm));
const DomainForm = lazyTool(() => import('./features/devtools/DomainForm').then((module) => module.DomainForm));
const GithubProfileForm = lazyTool(() => import('./features/devtools/GithubProfileForm').then((module) => module.GithubProfileForm));
const HashGeneratorForm = lazyTool(() => import('./features/devtools/HashGeneratorForm').then((module) => module.HashGeneratorForm));
const HtmlFormatterForm = lazyTool(() => import('./features/devtools/HtmlFormatterForm').then((module) => module.HtmlFormatterForm));
const JsFormatterForm = lazyTool(() => import('./features/devtools/JsFormatterForm').then((module) => module.JsFormatterForm));
const JsonCsvForm = lazyTool(() => import('./features/devtools/JsonCsvForm').then((module) => module.JsonCsvForm));
const JsonFormatterForm = lazyTool(() => import('./features/devtools/JsonFormatterForm').then((module) => module.JsonFormatterForm));
const JsonToJavaForm = lazyTool(() => import('./features/devtools/JsonToJavaForm').then((module) => module.JsonToJavaForm));
const JsonToTypeScriptForm = lazyTool(() => import('./features/devtools/JsonToTypeScriptForm').then((module) => module.JsonToTypeScriptForm));
const JwtDecoderForm = lazyTool(() => import('./features/devtools/JwtDecoderForm').then((module) => module.JwtDecoderForm));
const LibraryFlawsForm = lazyTool(() => import('./features/devtools/LibraryFlawsForm').then((module) => module.LibraryFlawsForm));
const MarkdownToHtmlForm = lazyTool(() => import('./features/devtools/MarkdownToHtmlForm').then((module) => module.MarkdownToHtmlForm));
const NpmPackageForm = lazyTool(() => import('./features/devtools/NpmPackageForm').then((module) => module.NpmPackageForm));
const NumberBasesForm = lazyTool(() => import('./features/devtools/NumberBasesForm').then((module) => module.NumberBasesForm));
const PythonPackageForm = lazyTool(() => import('./features/devtools/PythonPackageForm').then((module) => module.PythonPackageForm));
const RegexTesterForm = lazyTool(() => import('./features/devtools/RegexTesterForm').then((module) => module.RegexTesterForm));
const SqlFormatterForm = lazyTool(() => import('./features/devtools/SqlFormatterForm').then((module) => module.SqlFormatterForm));
const SubnetForm = lazyTool(() => import('./features/devtools/SubnetForm').then((module) => module.SubnetForm));
const TimestampConverterForm = lazyTool(() => import('./features/devtools/TimestampConverterForm').then((module) => module.TimestampConverterForm));
const UrlEncodeForm = lazyTool(() => import('./features/devtools/UrlEncodeForm').then((module) => module.UrlEncodeForm));
const UuidGeneratorForm = lazyTool(() => import('./features/devtools/UuidGeneratorForm').then((module) => module.UuidGeneratorForm));
const XmlJsonForm = lazyTool(() => import('./features/devtools/XmlJsonForm').then((module) => module.XmlJsonForm));
const YamlJsonForm = lazyTool(() => import('./features/devtools/YamlJsonForm').then((module) => module.YamlJsonForm));
const AirQualityForm = lazyTool(() => import('./features/geography/AirQualityForm').then((module) => module.AirQualityForm));
const AreaCodeForm = lazyTool(() => import('./features/geography/AreaCodeForm').then((module) => module.AreaCodeForm));
const AsteroidsForm = lazyTool(() => import('./features/geography/AsteroidsForm').then((module) => module.AsteroidsForm));
const BrazilMapForm = lazyTool(() => import('./features/geography/BrazilMapForm').then((module) => module.BrazilMapForm));
const CapitalQuizForm = lazyTool(() => import('./features/geography/CapitalQuizForm').then((module) => module.CapitalQuizForm));
const CityProfileForm = lazyTool(() => import('./features/geography/CityProfileForm').then((module) => module.CityProfileForm));
const CompareClimateForm = lazyTool(() => import('./features/geography/CompareClimateForm').then((module) => module.CompareClimateForm));
const ComparePlacesForm = lazyTool(() => import('./features/geography/ComparePlacesForm').then((module) => module.ComparePlacesForm));
const CoordinatesForm = lazyTool(() => import('./features/geography/CoordinatesForm').then((module) => module.CoordinatesForm));
const CountryFactsForm = lazyTool(() => import('./features/geography/CountryFactsForm').then((module) => module.CountryFactsForm));
const EarthquakesForm = lazyTool(() => import('./features/geography/EarthquakesForm').then((module) => module.EarthquakesForm));
const ElevationForm = lazyTool(() => import('./features/geography/ElevationForm').then((module) => module.ElevationForm));
const FlagQuizForm = lazyTool(() => import('./features/geography/FlagQuizForm').then((module) => module.FlagQuizForm));
const MoonForm = lazyTool(() => import('./features/geography/MoonForm').then((module) => module.MoonForm));
const NearbyForm = lazyTool(() => import('./features/geography/NearbyForm').then((module) => module.NearbyForm));
const PastWeatherForm = lazyTool(() => import('./features/geography/PastWeatherForm').then((module) => module.PastWeatherForm));
const SolarEnergyForm = lazyTool(() => import('./features/geography/SolarEnergyForm').then((module) => module.SolarEnergyForm));
const SpaceStationForm = lazyTool(() => import('./features/geography/SpaceStationForm').then((module) => module.SpaceStationForm));
const StateQuizForm = lazyTool(() => import('./features/geography/StateQuizForm').then((module) => module.StateQuizForm));
const SunTimesForm = lazyTool(() => import('./features/geography/SunTimesForm').then((module) => module.SunTimesForm));
const TimeZonesForm = lazyTool(() => import('./features/geography/TimeZonesForm').then((module) => module.TimeZonesForm));
const TripForm = lazyTool(() => import('./features/geography/TripForm').then((module) => module.TripForm));
const WeatherForm = lazyTool(() => import('./features/geography/WeatherForm').then((module) => module.WeatherForm));
const WorldHolidaysForm = lazyTool(() => import('./features/geography/WorldHolidaysForm').then((module) => module.WorldHolidaysForm));
const ColorPaletteForm = lazyTool(() => import('./features/images/ColorPaletteForm').then((module) => module.ColorPaletteForm));
const ConvertCompressImageForm = lazyTool(() => import('./features/images/ConvertCompressImageForm').then((module) => module.ConvertCompressImageForm));
const CropImageForm = lazyTool(() => import('./features/images/CropImageForm').then((module) => module.CropImageForm));
const HeicToImageForm = lazyTool(() => import('./features/images/HeicToImageForm').then((module) => module.HeicToImageForm));
const IdPhotoForm = lazyTool(() => import('./features/images/IdPhotoForm').then((module) => module.IdPhotoForm));
const ImageWatermarkForm = lazyTool(() => import('./features/images/ImageWatermarkForm').then((module) => module.ImageWatermarkForm));
const OcrForm = lazyTool(() => import('./features/images/OcrForm').then((module) => module.OcrForm));
const RemoveBackgroundForm = lazyTool(() => import('./features/images/RemoveBackgroundForm').then((module) => module.RemoveBackgroundForm));
const RemoveMetadataForm = lazyTool(() => import('./features/images/RemoveMetadataForm').then((module) => module.RemoveMetadataForm));
const ResizeImageForm = lazyTool(() => import('./features/images/ResizeImageForm').then((module) => module.ResizeImageForm));
const RotateFlipImageForm = lazyTool(() => import('./features/images/RotateFlipImageForm').then((module) => module.RotateFlipImageForm));
const StickerForm = lazyTool(() => import('./features/images/StickerForm').then((module) => module.StickerForm));
const InvestorOverview = lazyTool(() => import('./features/investor/InvestorOverview').then((module) => module.InvestorOverview));
const StockComparisonForm = lazyTool(() => import('./features/investor/StockComparisonForm').then((module) => module.StockComparisonForm));
const StockQuoteForm = lazyTool(() => import('./features/investor/StockQuoteForm').then((module) => module.StockQuoteForm));
const StockRankingForm = lazyTool(() => import('./features/investor/StockRankingForm').then((module) => module.StockRankingForm));
const LinkShortenerForm = lazyTool(() => import('./features/links/LinkShortenerForm').then((module) => module.LinkShortenerForm));
const WhatsappLinkForm = lazyTool(() => import('./features/links/WhatsappLinkForm').then((module) => module.WhatsappLinkForm));
const AverageForm = lazyTool(() => import('./features/mathfinance/AverageForm').then((module) => module.AverageForm));
const CompoundInterestForm = lazyTool(() => import('./features/mathfinance/CompoundInterestForm').then((module) => module.CompoundInterestForm));
const DiscountForm = lazyTool(() => import('./features/mathfinance/DiscountForm').then((module) => module.DiscountForm));
const FuelComparisonForm = lazyTool(() => import('./features/mathfinance/FuelComparisonForm').then((module) => module.FuelComparisonForm));
const InflationForm = lazyTool(() => import('./features/mathfinance/InflationForm').then((module) => module.InflationForm));
const LoanAmortizationForm = lazyTool(() => import('./features/mathfinance/LoanAmortizationForm').then((module) => module.LoanAmortizationForm));
const PercentageForm = lazyTool(() => import('./features/mathfinance/PercentageForm').then((module) => module.PercentageForm));
const ProfitMarginForm = lazyTool(() => import('./features/mathfinance/ProfitMarginForm').then((module) => module.ProfitMarginForm));
const RateHistoryForm = lazyTool(() => import('./features/mathfinance/RateHistoryForm').then((module) => module.RateHistoryForm));
const RatesForm = lazyTool(() => import('./features/mathfinance/RatesForm').then((module) => module.RatesForm));
const RuleOfThreeForm = lazyTool(() => import('./features/mathfinance/RuleOfThreeForm').then((module) => module.RuleOfThreeForm));
const SavingsForm = lazyTool(() => import('./features/mathfinance/SavingsForm').then((module) => module.SavingsForm));
const ScientificCalculatorForm = lazyTool(() => import('./features/mathfinance/ScientificCalculatorForm').then((module) => module.ScientificCalculatorForm));
const SimpleInterestForm = lazyTool(() => import('./features/mathfinance/SimpleInterestForm').then((module) => module.SimpleInterestForm));
const SplitBillForm = lazyTool(() => import('./features/mathfinance/SplitBillForm').then((module) => module.SplitBillForm));
const ImageToPdfForm = lazyTool(() => import('./features/pdf/ImageToPdfForm').then((module) => module.ImageToPdfForm));
const PresentationToPdfForm = lazyTool(() => import('./features/pdf/OfficeToPdfForm').then((module) => module.PresentationToPdfForm));
const SpreadsheetToPdfForm = lazyTool(() => import('./features/pdf/OfficeToPdfForm').then((module) => module.SpreadsheetToPdfForm));
const WordToPdfForm = lazyTool(() => import('./features/pdf/OfficeToPdfForm').then((module) => module.WordToPdfForm));
const PdfCompressForm = lazyTool(() => import('./features/pdf/PdfCompressForm').then((module) => module.PdfCompressForm));
const PdfMergeForm = lazyTool(() => import('./features/pdf/PdfMergeForm').then((module) => module.PdfMergeForm));
const PdfPageNumbersForm = lazyTool(() => import('./features/pdf/PdfPageNumbersForm').then((module) => module.PdfPageNumbersForm));
const PdfProtectForm = lazyTool(() => import('./features/pdf/PdfProtectForm').then((module) => module.PdfProtectForm));
const PdfRotateForm = lazyTool(() => import('./features/pdf/PdfRotateForm').then((module) => module.PdfRotateForm));
const PdfSelectPagesForm = lazyTool(() => import('./features/pdf/PdfSelectPagesForm').then((module) => module.PdfSelectPagesForm));
const PdfSplitForm = lazyTool(() => import('./features/pdf/PdfSplitForm').then((module) => module.PdfSplitForm));
const PdfToImageForm = lazyTool(() => import('./features/pdf/PdfToImageForm').then((module) => module.PdfToImageForm));
const PdfToWordForm = lazyTool(() => import('./features/pdf/PdfToWordForm').then((module) => module.PdfToWordForm));
const PdfUnlockForm = lazyTool(() => import('./features/pdf/PdfUnlockForm').then((module) => module.PdfUnlockForm));
const PdfWatermarkForm = lazyTool(() => import('./features/pdf/PdfWatermarkForm').then((module) => module.PdfWatermarkForm));
const SignPdfForm = lazyTool(() => import('./features/pdf/SignPdfForm').then((module) => module.SignPdfForm));
const AgeCalculatorForm = lazyTool(() => import('./features/productivity/AgeCalculatorForm').then((module) => module.AgeCalculatorForm));
const BusinessDaysForm = lazyTool(() => import('./features/productivity/BusinessDaysForm').then((module) => module.BusinessDaysForm));
const CalendarForm = lazyTool(() => import('./features/productivity/CalendarForm').then((module) => module.CalendarForm));
const CountdownForm = lazyTool(() => import('./features/productivity/CountdownForm').then((module) => module.CountdownForm));
const DateDifferenceForm = lazyTool(() => import('./features/productivity/DateDifferenceForm').then((module) => module.DateDifferenceForm));
const PomodoroForm = lazyTool(() => import('./features/productivity/PomodoroForm').then((module) => module.PomodoroForm));
const StopwatchForm = lazyTool(() => import('./features/productivity/StopwatchForm').then((module) => module.StopwatchForm));
const StorageUnitsForm = lazyTool(() => import('./features/productivity/StorageUnitsForm').then((module) => module.StorageUnitsForm));
const UnitConverterForm = lazyTool(() => import('./features/productivity/UnitConverterForm').then((module) => module.UnitConverterForm));
const BarcodeGeneratorForm = lazyTool(() => import('./features/utils/BarcodeGeneratorForm').then((module) => module.BarcodeGeneratorForm));
const CepLookupForm = lazyTool(() => import('./features/utils/CepLookupForm').then((module) => module.CepLookupForm));
const CnpjLookupForm = lazyTool(() => import('./features/utils/CnpjLookupForm').then((module) => module.CnpjLookupForm));
const ColorPaletteGeneratorForm = lazyTool(() => import('./features/utils/ColorPaletteGeneratorForm').then((module) => module.ColorPaletteGeneratorForm));
const CpfCnpjValidatorForm = lazyTool(() => import('./features/utils/CpfCnpjValidatorForm').then((module) => module.CpfCnpjValidatorForm));
const CurrencyConverterForm = lazyTool(() => import('./features/utils/CurrencyConverterForm').then((module) => module.CurrencyConverterForm));
const EmailValidatorForm = lazyTool(() => import('./features/utils/EmailValidatorForm').then((module) => module.EmailValidatorForm));
const FeriadosForm = lazyTool(() => import('./features/utils/FeriadosForm').then((module) => module.FeriadosForm));
const FipeLookupForm = lazyTool(() => import('./features/utils/FipeLookupForm').then((module) => module.FipeLookupForm));
const GeneratePersonForm = lazyTool(() => import('./features/utils/GeneratePersonForm').then((module) => module.GeneratePersonForm));
const GradientGeneratorForm = lazyTool(() => import('./features/utils/GradientGeneratorForm').then((module) => module.GradientGeneratorForm));
const IpLookupForm = lazyTool(() => import('./features/utils/IpLookupForm').then((module) => module.IpLookupForm));
const LeakedPasswordForm = lazyTool(() => import('./features/utils/LeakedPasswordForm').then((module) => module.LeakedPasswordForm));
const LoremIpsumForm = lazyTool(() => import('./features/utils/LoremIpsumForm').then((module) => module.LoremIpsumForm));
const LotteryForm = lazyTool(() => import('./features/utils/LotteryForm').then((module) => module.LotteryForm));
const NameDrawForm = lazyTool(() => import('./features/utils/NameDrawForm').then((module) => module.NameDrawForm));
const NumberToWordsForm = lazyTool(() => import('./features/utils/NumberToWordsForm').then((module) => module.NumberToWordsForm));
const PasswordGeneratorForm = lazyTool(() => import('./features/utils/PasswordGeneratorForm').then((module) => module.PasswordGeneratorForm));
const PixGeneratorForm = lazyTool(() => import('./features/utils/PixGeneratorForm').then((module) => module.PixGeneratorForm));
const QrCodeGeneratorForm = lazyTool(() => import('./features/utils/QrCodeGeneratorForm').then((module) => module.QrCodeGeneratorForm));
const QrCodeReaderForm = lazyTool(() => import('./features/utils/QrCodeReaderForm').then((module) => module.QrCodeReaderForm));
const RandomNumberForm = lazyTool(() => import('./features/utils/RandomNumberForm').then((module) => module.RandomNumberForm));
const ReceiptForm = lazyTool(() => import('./features/utils/ReceiptForm').then((module) => module.ReceiptForm));
const TextCounterForm = lazyTool(() => import('./features/utils/TextCounterForm').then((module) => module.TextCounterForm));
const ConvertVideoForm = lazyTool(() => import('./features/video/ConvertVideoForm').then((module) => module.ConvertVideoForm));
const DownloadFromUrlForm = lazyTool(() => import('./features/video/DownloadFromUrlForm').then((module) => module.DownloadFromUrlForm));
const ExtractAudioForm = lazyTool(() => import('./features/video/ExtractAudioForm').then((module) => module.ExtractAudioForm));
const ExtractFrameForm = lazyTool(() => import('./features/video/ExtractFrameForm').then((module) => module.ExtractFrameForm));
const MergeMediaForm = lazyTool(() => import('./features/video/MergeMediaForm').then((module) => module.MergeMediaForm));
const MuteVideoForm = lazyTool(() => import('./features/video/MuteVideoForm').then((module) => module.MuteVideoForm));
const SoundStickerForm = lazyTool(() => import('./features/video/SoundStickerForm').then((module) => module.SoundStickerForm));
const SpeedMediaForm = lazyTool(() => import('./features/video/SpeedMediaForm').then((module) => module.SpeedMediaForm));
const TrimMediaForm = lazyTool(() => import('./features/video/TrimMediaForm').then((module) => module.TrimMediaForm));
const VideoToGifForm = lazyTool(() => import('./features/video/VideoToGifForm').then((module) => module.VideoToGifForm));

export type Tool = {
  id: string;
  label: string;
  icon: string;
  subtitle: string;
  Component: ToolComponent;
};

export type ToolGroup = {
  label: string;
  toolIds: string[];
};

export type Category = {
  id: string;
  label: string;
  icon: string;
  tools: Tool[];
  /** Opcional — organiza o menu da categoria em colunas rotuladas (estilo
   * iLovePDF) em vez de uma lista simples. Só faz diferença visual quando a
   * categoria tem ferramentas o bastante pra precisar de organização (hoje,
   * só PDF). Toda ferramenta da categoria precisa aparecer em algum grupo. */
  groups?: ToolGroup[];
};

export const CATEGORIES: Category[] = [
  {
    id: 'links',
    label: 'Links',
    icon: '🔗',
    tools: [
      {
        id: 'encurtar',
        label: 'Encurtar link',
        icon: '🔗',
        subtitle: 'Crie um link curto e fácil de compartilhar.',
        Component: LinkShortenerForm,
      },
      {
        id: 'link-whatsapp',
        label: 'Link para WhatsApp',
        icon: '💬',
        subtitle: 'Crie um link que abre a conversa direto, com mensagem pronta.',
        Component: WhatsappLinkForm,
      },
    ],
  },
  {
    id: 'imagens',
    label: 'Imagens',
    icon: '🖼️',
    groups: [
      { label: 'Converter', toolIds: ['heic-para-imagem', 'converter-comprimir-imagem', 'figurinha-whatsapp'] },
      {
        label: 'Editar',
        toolIds: ['redimensionar-imagem', 'girar-espelhar-imagem', 'cortar-imagem', 'marca-dagua-imagem', 'remover-fundo', 'foto-3x4', 'remover-dados-ocultos'],
      },
      { label: 'Extrair', toolIds: ['ocr', 'paleta-de-cores'] },
    ],
    tools: [
      {
        id: 'ocr',
        label: 'Imagem para texto (OCR)',
        icon: '🖼️',
        subtitle: 'Extraia o texto de uma imagem automaticamente.',
        Component: OcrForm,
      },
      {
        id: 'heic-para-imagem',
        label: 'HEIC → JPEG/PNG',
        icon: '📱',
        subtitle: 'Converta fotos de iPhone (HEIC) para JPEG ou PNG.',
        Component: HeicToImageForm,
      },
      {
        id: 'redimensionar-imagem',
        label: 'Redimensionar imagem',
        icon: '📐',
        subtitle: 'Mude a largura e altura de uma imagem.',
        Component: ResizeImageForm,
      },
      {
        id: 'girar-espelhar-imagem',
        label: 'Girar/espelhar imagem',
        icon: '🔄',
        subtitle: 'Gire ou espelhe uma imagem.',
        Component: RotateFlipImageForm,
      },
      {
        id: 'cortar-imagem',
        label: 'Cortar imagem',
        icon: '✂️',
        subtitle: 'Recorte uma área específica de uma imagem.',
        Component: CropImageForm,
      },
      {
        id: 'marca-dagua-imagem',
        label: "Marca d'água em imagem",
        icon: '💧',
        subtitle: "Adicione uma marca d'água de texto numa imagem.",
        Component: ImageWatermarkForm,
      },
      {
        id: 'paleta-de-cores',
        label: 'Paleta de cores',
        icon: '🎨',
        subtitle: 'Extraia as cores predominantes de uma imagem.',
        Component: ColorPaletteForm,
      },
      {
        id: 'remover-fundo',
        label: 'Remover fundo de imagem',
        icon: '🪄',
        subtitle: 'Remova o fundo de uma foto de pessoa/retrato, direto no navegador.',
        Component: RemoveBackgroundForm,
      },
      {
        id: 'converter-comprimir-imagem',
        label: 'Converter/comprimir imagem',
        icon: '🗜️',
        subtitle: 'Troque o formato (JPEG/PNG/WebP) e reduza o tamanho do arquivo.',
        Component: ConvertCompressImageForm,
      },
      {
        id: 'foto-3x4',
        label: 'Foto 3x4 para imprimir',
        icon: '🪪',
        subtitle: 'Recorte sua foto e monte a folha com várias cópias no tamanho certo.',
        Component: IdPhotoForm,
      },
      {
        id: 'remover-dados-ocultos',
        label: 'Remover dados ocultos da foto',
        icon: '🕵️',
        subtitle: 'Tire localização, aparelho e data antes de compartilhar, sem perder qualidade.',
        Component: RemoveMetadataForm,
      },
      {
        id: 'figurinha-whatsapp',
        label: 'Figurinha para WhatsApp',
        icon: '😜',
        subtitle: 'Transforme uma imagem em figurinha no formato e tamanho certos.',
        Component: StickerForm,
      },
    ],
  },
  {
    id: 'pdf',
    label: 'PDF',
    icon: '📄',
    groups: [
      { label: 'Juntar/dividir', toolIds: ['juntar', 'paginas', 'separar'] },
      { label: 'Converter', toolIds: ['word-para-pdf', 'pdf-para-word', 'excel-para-pdf', 'powerpoint-para-pdf', 'imagem-para-pdf', 'pdf-para-imagem'] },
      { label: 'Editar', toolIds: ['marca-dagua', 'numeracao', 'girar', 'assinar', 'proteger', 'desbloquear'] },
      { label: 'Comprimir', toolIds: ['comprimir'] },
    ],
    tools: [
      {
        id: 'juntar',
        label: 'Juntar PDFs',
        icon: '📎',
        subtitle: 'Combine vários PDFs em um único arquivo.',
        Component: PdfMergeForm,
      },
      {
        id: 'paginas',
        label: 'Selecionar páginas',
        icon: '📑',
        subtitle: 'Gere um novo PDF só com as páginas escolhidas.',
        Component: PdfSelectPagesForm,
      },
      {
        id: 'separar',
        label: 'Separar PDF',
        icon: '✂️',
        subtitle: 'Divida um PDF em vários arquivos menores.',
        Component: PdfSplitForm,
      },
      {
        id: 'word-para-pdf',
        label: 'Word → PDF',
        icon: '📝',
        subtitle: 'Converta um documento do Word (.docx, .doc) ou .odt em PDF.',
        Component: WordToPdfForm,
      },
      {
        id: 'pdf-para-word',
        label: 'PDF → Word',
        icon: '📃',
        subtitle: 'Transforme um PDF num documento do Word (.docx) para editar.',
        Component: PdfToWordForm,
      },
      {
        id: 'excel-para-pdf',
        label: 'Excel → PDF',
        icon: '📊',
        subtitle: 'Converta uma planilha do Excel (.xlsx, .xls) ou .ods em PDF.',
        Component: SpreadsheetToPdfForm,
      },
      {
        id: 'powerpoint-para-pdf',
        label: 'PowerPoint → PDF',
        icon: '📽️',
        subtitle: 'Converta uma apresentação do PowerPoint (.pptx, .ppt) ou .odp em PDF.',
        Component: PresentationToPdfForm,
      },
      {
        id: 'imagem-para-pdf',
        label: 'Imagem → PDF',
        icon: '🖼️',
        subtitle: 'Transforme uma imagem JPEG ou PNG em PDF.',
        Component: ImageToPdfForm,
      },
      {
        id: 'pdf-para-imagem',
        label: 'PDF → Imagem',
        icon: '🖨️',
        subtitle: 'Converta uma página do PDF em imagem.',
        Component: PdfToImageForm,
      },
      {
        id: 'comprimir',
        label: 'Comprimir PDF',
        icon: '🗜️',
        subtitle: 'Reduza o tamanho do arquivo PDF.',
        Component: PdfCompressForm,
      },
      {
        id: 'marca-dagua',
        label: "Marca d'água",
        icon: '💧',
        subtitle: "Adicione uma marca d'água de texto em todas as páginas.",
        Component: PdfWatermarkForm,
      },
      {
        id: 'numeracao',
        label: 'Numeração de páginas',
        icon: '🔢',
        subtitle: 'Numere as páginas do PDF automaticamente.',
        Component: PdfPageNumbersForm,
      },
      {
        id: 'girar',
        label: 'Girar páginas',
        icon: '🔄',
        subtitle: 'Gire todas as páginas do PDF.',
        Component: PdfRotateForm,
      },
      {
        id: 'proteger',
        label: 'Proteger PDF',
        icon: '🔒',
        subtitle: 'Adicione uma senha para abrir o PDF.',
        Component: PdfProtectForm,
      },
      {
        id: 'desbloquear',
        label: 'Desbloquear PDF',
        icon: '🔓',
        subtitle: 'Remova a senha de um PDF protegido (você precisa saber a senha atual).',
        Component: PdfUnlockForm,
      },
      {
        id: 'assinar',
        label: 'Assinar PDF',
        icon: '✍️',
        subtitle: 'Desenhe sua assinatura e coloque na página, sem enviar o arquivo.',
        Component: SignPdfForm,
      },
    ],
  },
  {
    id: 'audio-video',
    label: 'Áudio e vídeo',
    icon: '🎬',
    groups: [
      { label: 'Converter', toolIds: ['extrair-audio', 'converter-video', 'converter-audio', 'video-para-gif', 'figurinha-com-som'] },
      { label: 'Editar', toolIds: ['cortar-media', 'juntar-media', 'remover-audio', 'velocidade-media', 'extrair-frame'] },
      { label: 'Texto', toolIds: ['transcrever', 'gerar-legenda'] },
      { label: 'Áudio', toolIds: ['normalizar-audio'] },
      { label: 'Baixar', toolIds: ['baixar-por-link'] },
    ],
    tools: [
      {
        id: 'extrair-audio',
        label: 'Extrair áudio',
        icon: '🎵',
        subtitle: 'Extraia só o áudio de um vídeo.',
        Component: ExtractAudioForm,
      },
      {
        id: 'converter-video',
        label: 'Converter vídeo',
        icon: '🎬',
        subtitle: 'Converta o vídeo pra outro formato e qualidade.',
        Component: ConvertVideoForm,
      },
      {
        id: 'converter-audio',
        label: 'Converter áudio',
        icon: '🎧',
        subtitle: 'Converta o áudio pra outro formato.',
        Component: ConvertAudioForm,
      },
      {
        id: 'video-para-gif',
        label: 'Vídeo para GIF',
        icon: '🖼️',
        subtitle: 'Transforme um vídeo em GIF animado.',
        Component: VideoToGifForm,
      },
      {
        id: 'figurinha-com-som',
        label: 'Figurinha com som',
        icon: '🔊',
        subtitle: 'Junte imagem e áudio em um vídeo curto para criar a figurinha no WhatsApp.',
        Component: SoundStickerForm,
      },
      {
        id: 'cortar-media',
        label: 'Cortar áudio/vídeo',
        icon: '✂️',
        subtitle: 'Corte um trecho de um áudio ou vídeo.',
        Component: TrimMediaForm,
      },
      {
        id: 'juntar-media',
        label: 'Juntar áudios/vídeos',
        icon: '📎',
        subtitle: 'Junte 2 ou mais áudios ou vídeos em um só arquivo.',
        Component: MergeMediaForm,
      },
      {
        id: 'remover-audio',
        label: 'Remover áudio do vídeo',
        icon: '🔇',
        subtitle: 'Deixe um vídeo mudo, sem faixa de áudio.',
        Component: MuteVideoForm,
      },
      {
        id: 'velocidade-media',
        label: 'Velocidade de áudio/vídeo',
        icon: '⏩',
        subtitle: 'Acelere ou desacelere um áudio ou vídeo.',
        Component: SpeedMediaForm,
      },
      {
        id: 'extrair-frame',
        label: 'Extrair frame do vídeo',
        icon: '🖼️',
        subtitle: 'Salve um momento específico do vídeo como imagem.',
        Component: ExtractFrameForm,
      },
      {
        id: 'transcrever',
        label: 'Transcrever áudio',
        icon: '📝',
        subtitle: 'Transforme um áudio em texto.',
        Component: TranscribeAudioForm,
      },
      {
        id: 'gerar-legenda',
        label: 'Gerar legenda (.srt)',
        icon: '💬',
        subtitle: 'Gere um arquivo de legenda a partir de um áudio.',
        Component: SubtitleForm,
      },
      {
        id: 'normalizar-audio',
        label: 'Normalizar volume do áudio',
        icon: '🔊',
        subtitle: 'Ajuste o volume de um áudio para um nível padrão.',
        Component: NormalizeAudioForm,
      },
      {
        id: 'baixar-por-link',
        label: 'Baixar vídeo por link',
        icon: '⬇️',
        subtitle: 'Baixe vídeo ou áudio a partir de um link, na resolução que você escolher.',
        Component: DownloadFromUrlForm,
      },
    ],
  },
  {
    id: 'dev-tools',
    label: 'Dev Tools',
    icon: '👨‍💻',
    groups: [
      { label: 'Dados', toolIds: ['json-formatter', 'json-csv', 'json-typescript', 'json-java', 'yaml-json', 'xml-json', 'base64', 'url-encode', 'jwt-decoder'] },
      { label: 'Geradores', toolIds: ['uuid-generator', 'hash-generator'] },
      { label: 'Números e redes', toolIds: ['bases-numericas', 'sub-rede-ipv4'] },
      { label: 'Consultas na internet', toolIds: ['consulta-dns', 'dados-dominio', 'perfil-github'] },
      { label: 'Bibliotecas', toolIds: ['falhas-bibliotecas', 'comparar-bibliotecas', 'pacote-npm', 'pacote-python'] },
      {
        label: 'Texto e tempo',
        toolIds: ['regex-tester', 'timestamp-converter', 'color-converter', 'case-converter', 'cron-to-text', 'diff-texto'],
      },
      {
        label: 'Formatadores',
        toolIds: ['html-formatter', 'css-formatter', 'js-formatter', 'sql-formatter', 'markdown-to-html'],
      },
    ],
    tools: [
      {
        id: 'consulta-dns',
        label: 'Consulta de DNS',
        icon: '🛰️',
        subtitle: 'Registros A, MX, TXT e outros de um domínio, e a proteção de e-mail.',
        Component: DnsForm,
      },
      {
        id: 'dados-dominio',
        label: 'Dados de um domínio',
        icon: '🏷️',
        subtitle: 'Quando foi criado, quando vence e quem registra, ou se está livre.',
        Component: DomainForm,
      },
      {
        id: 'pacote-npm',
        label: 'Pacote do npm',
        icon: '📦',
        subtitle: 'Versão, downloads e falhas de segurança conhecidas de um pacote.',
        Component: NpmPackageForm,
      },
      {
        id: 'falhas-bibliotecas',
        label: 'Falhas em bibliotecas',
        icon: '🛡️',
        subtitle: 'Cole o pom.xml, o package.json ou uma lista e veja as falhas de segurança conhecidas.',
        Component: LibraryFlawsForm,
      },
      {
        id: 'comparar-bibliotecas',
        label: 'Comparar bibliotecas',
        icon: '⚖️',
        subtitle: 'De 2 a 4 bibliotecas lado a lado: versão, licença, popularidade e falhas.',
        Component: CompareLibrariesForm,
      },
      {
        id: 'pacote-python',
        label: 'Pacote Python (PyPI)',
        icon: '🐍',
        subtitle: 'Versão, licença, dependências e falhas de segurança conhecidas de um pacote.',
        Component: PythonPackageForm,
      },
      {
        id: 'perfil-github',
        label: 'Perfil do GitHub',
        icon: '🐙',
        subtitle: 'Linguagens e repositórios mais populares de um usuário ou organização.',
        Component: GithubProfileForm,
      },
      {
        id: 'json-formatter',
        label: 'Formatar/validar JSON',
        icon: '{ }',
        subtitle: 'Formate, valide ou minifique um JSON.',
        Component: JsonFormatterForm,
      },
      {
        id: 'json-csv',
        label: 'JSON ↔ CSV',
        icon: '📊',
        subtitle: 'Converta entre JSON (array de objetos) e CSV.',
        Component: JsonCsvForm,
      },
      {
        id: 'json-typescript',
        label: 'JSON → TypeScript',
        icon: '🧩',
        subtitle: 'Gere interfaces TypeScript a partir de um exemplo de JSON.',
        Component: JsonToTypeScriptForm,
      },
      {
        id: 'xml-json',
        label: 'XML ↔ JSON',
        icon: '🔀',
        subtitle: 'Converta XML em JSON e JSON em XML, com atributos e listas.',
        Component: XmlJsonForm,
      },
      {
        id: 'json-java',
        label: 'JSON → Java',
        icon: '☕',
        subtitle: 'Gere records ou classes Java a partir de um exemplo de JSON.',
        Component: JsonToJavaForm,
      },
      {
        id: 'sub-rede-ipv4',
        label: 'Calculadora de sub-rede IPv4',
        icon: '🕸️',
        subtitle: 'Rede, máscara, faixa de endereços e divisão em redes menores.',
        Component: SubnetForm,
      },
      {
        id: 'bases-numericas',
        label: 'Conversor de bases numéricas',
        icon: '🔢',
        subtitle: 'Binário, octal, decimal e hexadecimal, sem arredondar números grandes.',
        Component: NumberBasesForm,
      },
      {
        id: 'yaml-json',
        label: 'YAML ↔ JSON',
        icon: '📄',
        subtitle: 'Converta entre YAML e JSON.',
        Component: YamlJsonForm,
      },
      {
        id: 'base64',
        label: 'Base64',
        icon: '🔤',
        subtitle: 'Codifique ou decodifique texto em Base64.',
        Component: Base64Form,
      },
      {
        id: 'url-encode',
        label: 'Codificar/decodificar URL',
        icon: '🔗',
        subtitle: 'Codifique ou decodifique texto para uso em URLs.',
        Component: UrlEncodeForm,
      },
      {
        id: 'jwt-decoder',
        label: 'Decodificador de JWT',
        icon: '🔑',
        subtitle: 'Veja o header e o payload de um token JWT.',
        Component: JwtDecoderForm,
      },
      {
        id: 'uuid-generator',
        label: 'Gerador de UUID',
        icon: '🆔',
        subtitle: 'Gere 1 ou mais UUIDs (v4) aleatórios.',
        Component: UuidGeneratorForm,
      },
      {
        id: 'hash-generator',
        label: 'Gerador de hash',
        icon: '#️⃣',
        subtitle: 'Gere o hash SHA-1/256/384/512 de um texto.',
        Component: HashGeneratorForm,
      },
      {
        id: 'regex-tester',
        label: 'Testador de regex',
        icon: '🔍',
        subtitle: 'Teste uma expressão regular contra um texto.',
        Component: RegexTesterForm,
      },
      {
        id: 'timestamp-converter',
        label: 'Conversor de timestamp',
        icon: '⏱️',
        subtitle: 'Converta entre timestamp Unix e data legível.',
        Component: TimestampConverterForm,
      },
      {
        id: 'color-converter',
        label: 'Conversor de cores',
        icon: '🎨',
        subtitle: 'Converta uma cor entre HEX, RGB e HSL.',
        Component: ColorConverterForm,
      },
      {
        id: 'case-converter',
        label: 'Conversor de case',
        icon: '🔡',
        subtitle: 'Converta um texto entre camelCase, snake_case, kebab-case e mais.',
        Component: CaseConverterForm,
      },
      {
        id: 'cron-to-text',
        label: 'Cron → texto legível',
        icon: '🕒',
        subtitle: 'Explique em português o que uma expressão cron significa.',
        Component: CronToTextForm,
      },
      {
        id: 'diff-texto',
        label: 'Diff de texto',
        icon: '🔀',
        subtitle: 'Compare dois textos e veja o que foi adicionado, removido ou mantido.',
        Component: DiffTextForm,
      },
      {
        id: 'html-formatter',
        label: 'Formatador de HTML',
        icon: '📐',
        subtitle: 'Indente e organize um trecho de HTML.',
        Component: HtmlFormatterForm,
      },
      {
        id: 'css-formatter',
        label: 'Formatador de CSS',
        icon: '📐',
        subtitle: 'Indente e organize um trecho de CSS.',
        Component: CssFormatterForm,
      },
      {
        id: 'js-formatter',
        label: 'Formatador de JavaScript',
        icon: '📐',
        subtitle: 'Indente e organize um trecho de JavaScript.',
        Component: JsFormatterForm,
      },
      {
        id: 'sql-formatter',
        label: 'Formatador de SQL',
        icon: '📐',
        subtitle: 'Indente e organize uma consulta SQL.',
        Component: SqlFormatterForm,
      },
      {
        id: 'markdown-to-html',
        label: 'Markdown → HTML',
        icon: '📝',
        subtitle: 'Converta texto em Markdown para HTML.',
        Component: MarkdownToHtmlForm,
      },
    ],
  },
  {
    id: 'matematica-financas',
    label: 'Matemática e Finanças',
    icon: '🧮',
    groups: [
      { label: 'Matemática', toolIds: ['porcentagem', 'regra-de-tres', 'media', 'calculadora-cientifica'] },
      { label: 'Preços', toolIds: ['desconto', 'margem-markup', 'alcool-gasolina', 'dividir-conta'] },
      { label: 'Juros e financiamento', toolIds: ['juros-simples', 'juros-compostos', 'financiamento', 'correcao-inflacao'] },
      { label: 'Taxas e rendimento', toolIds: ['taxas-do-dia', 'poupanca-ou-cdb'] },
    ],
    tools: [
      {
        id: 'porcentagem',
        label: 'Calculadora de porcentagem',
        icon: '%',
        subtitle: 'Quanto é X% de Y, que % X é de Y, ou aumente/diminua um valor em X%.',
        Component: PercentageForm,
      },
      {
        id: 'regra-de-tres',
        label: 'Regra de três',
        icon: '➗',
        subtitle: 'Resolva uma proporção direta ou inversa.',
        Component: RuleOfThreeForm,
      },
      {
        id: 'media',
        label: 'Calculadora de média',
        icon: '📐',
        subtitle: 'Calcule a média simples ou ponderada de uma lista de números.',
        Component: AverageForm,
      },
      {
        id: 'calculadora-cientifica',
        label: 'Calculadora científica',
        icon: '🧮',
        subtitle: 'Operações básicas, trigonometria, log, raiz e potência.',
        Component: ScientificCalculatorForm,
      },
      {
        id: 'desconto',
        label: 'Calculadora de desconto',
        icon: '🏷️',
        subtitle: 'Calcule o preço final com desconto, ou a % de desconto aplicada.',
        Component: DiscountForm,
      },
      {
        id: 'margem-markup',
        label: 'Margem de lucro e markup',
        icon: '💹',
        subtitle: 'Calcule margem/markup a partir do custo e preço, ou o preço a partir de uma meta.',
        Component: ProfitMarginForm,
      },
      {
        id: 'juros-simples',
        label: 'Juros simples',
        icon: '💰',
        subtitle: 'Calcule juros simples sobre um valor inicial.',
        Component: SimpleInterestForm,
      },
      {
        id: 'juros-compostos',
        label: 'Juros compostos',
        icon: '📈',
        subtitle: 'Quanto um valor rende ao longo do tempo, com ou sem depósitos todo mês.',
        Component: CompoundInterestForm,
      },
      {
        id: 'correcao-inflacao',
        label: 'Correção pela inflação',
        icon: '💸',
        subtitle: 'Descubra quanto um valor antigo vale hoje, pelo IPCA ou pelo IGP-M.',
        Component: InflationForm,
      },
      {
        id: 'taxas-do-dia',
        label: 'Selic, CDI e dólar hoje',
        icon: '🏦',
        subtitle: 'Selic, CDI, poupança, inflação e dólar oficial, com a previsão do mercado.',
        Component: RatesForm,
      },
      {
        id: 'poupanca-ou-cdb',
        label: 'Poupança ou CDB',
        icon: '🐷',
        subtitle: 'Quanto seu dinheiro rende em cada um, já com o imposto descontado.',
        Component: SavingsForm,
      },
      {
        id: 'financiamento',
        label: 'Financiamento/empréstimo',
        icon: '🏦',
        subtitle: 'Simule parcelas fixas (Tabela Price) de um financiamento ou empréstimo.',
        Component: LoanAmortizationForm,
      },
      {
        id: 'alcool-gasolina',
        label: 'Álcool ou gasolina',
        icon: '⛽',
        subtitle: 'Descubra qual combustível compensa pelo preço e pelo consumo do seu carro.',
        Component: FuelComparisonForm,
      },
      {
        id: 'dividir-conta',
        label: 'Dividir a conta',
        icon: '🍻',
        subtitle: 'Divida a conta do bar com os 10% e cobre menos de quem não bebeu.',
        Component: SplitBillForm,
      },
    ],
  },
  {
    id: 'produtividade',
    label: 'Produtividade',
    icon: '⏱️',
    groups: [
      { label: 'Temporizadores', toolIds: ['pomodoro', 'cronometro', 'contagem-regressiva'] },
      { label: 'Datas', toolIds: ['diferenca-datas', 'calculadora-idade', 'dias-uteis', 'calendario'] },
      { label: 'Conversões', toolIds: ['conversor-unidades', 'conversor-armazenamento'] },
    ],
    tools: [
      {
        id: 'pomodoro',
        label: 'Pomodoro',
        icon: '🍅',
        subtitle: 'Alterne ciclos de foco e pausa com a técnica Pomodoro.',
        Component: PomodoroForm,
      },
      {
        id: 'cronometro',
        label: 'Cronômetro',
        icon: '⏱️',
        subtitle: 'Conte o tempo decorrido, com pausar e zerar.',
        Component: StopwatchForm,
      },
      {
        id: 'contagem-regressiva',
        label: 'Contagem regressiva',
        icon: '⏳',
        subtitle: 'Defina um tempo e acompanhe a contagem até zero.',
        Component: CountdownForm,
      },
      {
        id: 'diferenca-datas',
        label: 'Diferença entre datas',
        icon: '📅',
        subtitle: 'Calcule quantos anos, meses e dias há entre duas datas.',
        Component: DateDifferenceForm,
      },
      {
        id: 'calculadora-idade',
        label: 'Calculadora de idade',
        icon: '🎂',
        subtitle: 'Calcule a idade exata a partir da data de nascimento.',
        Component: AgeCalculatorForm,
      },
      {
        id: 'dias-uteis',
        label: 'Dias úteis',
        icon: '🗓️',
        subtitle: 'Conte os dias úteis (não considera feriados) entre duas datas.',
        Component: BusinessDaysForm,
      },
      {
        id: 'calendario',
        label: 'Calendário',
        icon: '📅',
        subtitle: 'Veja um mês em formato de calendário, navegue entre meses.',
        Component: CalendarForm,
      },
      {
        id: 'conversor-unidades',
        label: 'Conversor de unidades',
        icon: '📏',
        subtitle: 'Converta comprimento, peso, volume ou temperatura.',
        Component: UnitConverterForm,
      },
      {
        id: 'conversor-armazenamento',
        label: 'Conversor de armazenamento',
        icon: '💾',
        subtitle: 'MB, GB, TB e bits, e por que o HD de 1 TB aparece com 931 GB.',
        Component: StorageUnitsForm,
      },
    ],
  },
  {
    id: 'utilitarios',
    label: 'Utilitários',
    icon: '🛠️',
    groups: [
      { label: 'Validadores', toolIds: ['validar-cpf-cnpj', 'validar-email', 'senha-vazada'] },
      {
        label: 'Geradores',
        toolIds: [
          'numero-por-extenso',
          'gerador-pix',
          'recibo',
          'codigo-de-barras',
          'qr-code',
          'leitor-qr-code',
          'gerador-senha',
          'lorem-ipsum',
          'numeros-aleatorios',
          'sorteio-nomes',
          'paleta-de-cores-gerador',
          'gradiente-css',
        ],
      },
      { label: 'Texto', toolIds: ['contador-caracteres'] },
      { label: 'Consultas', toolIds: ['consultar-cep', 'consultar-ddd', 'codigos-bancos', 'consultar-cnpj', 'feriados', 'tabela-fipe', 'loterias', 'consulta-nutricional'] },
      { label: 'Câmbio e rede', toolIds: ['conversor-moedas', 'historico-cambio', 'localizador-ip'] },
      { label: 'Congresso Nacional', toolIds: ['deputados-federais', 'senadores'] },
      { label: 'Dados fictícios', toolIds: ['gerador-pessoas'] },
      { label: 'Curiosidades', toolIds: ['popularidade-nomes', 'neste-dia', 'livros', 'animais-plantas'] },
      { label: 'Idiomas', toolIds: ['dicionario-ingles'] },
    ],
    tools: [
      {
        id: 'validar-cpf-cnpj',
        label: 'Validador de CPF e CNPJ',
        icon: '✅',
        subtitle: 'Confira se um CPF ou CNPJ é válido pelo dígito verificador.',
        Component: CpfCnpjValidatorForm,
      },
      {
        id: 'numero-por-extenso',
        label: 'Número por extenso',
        icon: '🔤',
        subtitle: 'Converta um número ou valor em reais para texto por extenso.',
        Component: NumberToWordsForm,
      },
      {
        id: 'validar-email',
        label: 'Validador de e-mail',
        icon: '📧',
        subtitle: 'Confira se um endereço de e-mail está no formato certo.',
        Component: EmailValidatorForm,
      },
      {
        id: 'codigo-de-barras',
        label: 'Gerador de código de barras',
        icon: '🏷️',
        subtitle: 'Gere um código de barras a partir de um texto ou número.',
        Component: BarcodeGeneratorForm,
      },
      {
        id: 'qr-code',
        label: 'Gerador de QR Code',
        icon: '🔳',
        subtitle: 'Gere um QR Code a partir de um texto ou link.',
        Component: QrCodeGeneratorForm,
      },
      {
        id: 'gerador-pix',
        label: 'Gerador de Pix',
        icon: '💸',
        subtitle: 'Crie um QR Code Pix e o código copia e cola, com ou sem valor.',
        Component: PixGeneratorForm,
      },
      {
        id: 'recibo',
        label: 'Gerador de recibo',
        icon: '🧾',
        subtitle: 'Preencha os dados e baixe um recibo em PDF, com o valor por extenso.',
        Component: ReceiptForm,
      },
      {
        id: 'leitor-qr-code',
        label: 'Leitor de QR e código de barras',
        icon: '📷',
        subtitle: 'Leia QR Code, código de barras ou boleto pela câmera ou por uma imagem.',
        Component: QrCodeReaderForm,
      },
      {
        id: 'senha-vazada',
        label: 'Minha senha já vazou?',
        icon: '🕵️',
        subtitle: 'Confira se uma senha aparece em vazamentos conhecidos, sem enviá-la a ninguém.',
        Component: LeakedPasswordForm,
      },
      {
        id: 'gerador-senha',
        label: 'Gerador de senha',
        icon: '🔐',
        subtitle: 'Gere uma senha aleatória segura, com os critérios que você escolher.',
        Component: PasswordGeneratorForm,
      },
      {
        id: 'lorem-ipsum',
        label: 'Gerador de Lorem Ipsum',
        icon: '📄',
        subtitle: 'Gere texto placeholder em palavras, frases ou parágrafos.',
        Component: LoremIpsumForm,
      },
      {
        id: 'numeros-aleatorios',
        label: 'Gerador de números aleatórios',
        icon: '🎲',
        subtitle: 'Sorteie números num intervalo, com ou sem repetição.',
        Component: RandomNumberForm,
      },
      {
        id: 'sorteio-nomes',
        label: 'Sorteio de nomes',
        icon: '🎉',
        subtitle: 'Cole a lista de participantes e sorteie um ou mais ganhadores.',
        Component: NameDrawForm,
      },
      {
        id: 'contador-caracteres',
        label: 'Contador de caracteres',
        icon: '🔢',
        subtitle: 'Conte caracteres, palavras, frases e parágrafos enquanto digita.',
        Component: TextCounterForm,
      },
      {
        id: 'paleta-de-cores-gerador',
        label: 'Gerador de paleta de cores',
        icon: '🎨',
        subtitle: 'Gere uma paleta harmônica (complementar, análoga, tríade...) a partir de uma cor.',
        Component: ColorPaletteGeneratorForm,
      },
      {
        id: 'gradiente-css',
        label: 'Gerador de gradiente CSS',
        icon: '🌈',
        subtitle: 'Monte um gradiente linear ou radial e copie o CSS pronto.',
        Component: GradientGeneratorForm,
      },
      {
        id: 'consultar-cep',
        label: 'Consulta de CEP',
        icon: '📮',
        subtitle: 'Veja o endereço correspondente a um CEP.',
        Component: CepLookupForm,
      },
      {
        id: 'consultar-ddd',
        label: 'Consulta de DDD',
        icon: '☎️',
        subtitle: 'Descubra de onde é um DDD ou telefone, ou qual é o DDD de uma cidade.',
        Component: AreaCodeForm,
      },
      {
        id: 'codigos-bancos',
        label: 'Códigos de bancos',
        icon: '🏛️',
        subtitle: 'Ache o número de um banco pelo nome, ou o banco pelo número.',
        Component: BankCodesForm,
      },
      {
        id: 'consultar-cnpj',
        label: 'Consulta de CNPJ',
        icon: '🏢',
        subtitle: 'Veja os dados públicos de uma empresa pelo CNPJ.',
        Component: CnpjLookupForm,
      },
      {
        id: 'historico-cambio',
        label: 'Histórico de câmbio',
        icon: '💹',
        subtitle: 'Gráfico do dólar, do euro e de outras moedas, de 1 mês a 10 anos.',
        Component: RateHistoryForm,
      },
      {
        id: 'consulta-nutricional',
        label: 'Consulta nutricional',
        icon: '🥫',
        subtitle: 'Calorias, açúcar, sódio e mais, pelo código de barras do produto.',
        Component: NutritionForm,
      },
      {
        id: 'deputados-federais',
        label: 'Deputados federais',
        icon: '🏛️',
        subtitle: 'Partido, gastos da cota e como votou cada deputado, com dados oficiais.',
        Component: DeputiesForm,
      },
      {
        id: 'senadores',
        label: 'Senadores',
        icon: '📜',
        subtitle: 'Partido, gastos e como votou cada senador, com dados oficiais.',
        Component: SenatorsForm,
      },
      {
        id: 'popularidade-nomes',
        label: 'Popularidade de nomes',
        icon: '👶',
        subtitle: 'Quantas pessoas têm o seu nome no Brasil, e em que época ele esteve na moda.',
        Component: NamePopularityForm,
      },
      {
        id: 'neste-dia',
        label: 'Neste dia na história',
        icon: '📅',
        subtitle: 'O que aconteceu, quem nasceu e quem morreu em qualquer dia do ano.',
        Component: OnThisDayForm,
      },
      {
        id: 'animais-plantas',
        label: 'Enciclopédia de animais e plantas',
        icon: '🐾',
        subtitle: 'Fotos, classificação, onde vive e risco de extinção de qualquer espécie.',
        Component: SpeciesForm,
      },
      {
        id: 'livros',
        label: 'Livros e ISBN',
        icon: '📚',
        subtitle: 'Procure um livro pelo título, autor ou ISBN e veja editora, ano e edições.',
        Component: BooksForm,
      },
      {
        id: 'dicionario-ingles',
        label: 'Dicionário de inglês',
        icon: '📖',
        subtitle: 'Significado, exemplos, sinônimos e pronúncia de palavras em inglês.',
        Component: DictionaryForm,
      },
      {
        id: 'feriados',
        label: 'Feriados nacionais',
        icon: '📅',
        subtitle: 'Veja os feriados nacionais de um ano.',
        Component: FeriadosForm,
      },
      {
        id: 'loterias',
        label: 'Resultado das loterias',
        icon: '🍀',
        subtitle: 'Veja o resultado da Mega-Sena, Lotofácil, Quina e outras, e confira sua aposta.',
        Component: LotteryForm,
      },
      {
        id: 'tabela-fipe',
        label: 'Tabela FIPE',
        icon: '🚗',
        subtitle: 'Consulte o preço médio de um veículo pela tabela FIPE.',
        Component: FipeLookupForm,
      },
      {
        id: 'conversor-moedas',
        label: 'Conversor de moedas',
        icon: '💱',
        subtitle: 'Converta valores entre moedas com a cotação do dia.',
        Component: CurrencyConverterForm,
      },
      {
        id: 'localizador-ip',
        label: 'Localizador de IP',
        icon: '🌐',
        subtitle: 'Veja a localização aproximada de um endereço IP.',
        Component: IpLookupForm,
      },
      {
        id: 'gerador-pessoas',
        label: 'Gerador de pessoas',
        icon: '🧑',
        subtitle: 'Gere dados fictícios de uma pessoa para teste (nome, CPF, endereço etc.).',
        Component: GeneratePersonForm,
      },
    ],
  },
  {
    id: 'geografia',
    label: 'Geografia',
    icon: '🌎',
    tools: [
      {
        id: 'mapa-do-brasil',
        label: 'Mapa do Brasil interativo',
        icon: '🗺️',
        subtitle: 'Toque em um estado e veja capital, população, área, PIB e todas as cidades.',
        Component: BrazilMapForm,
      },
      {
        id: 'raio-x-municipio',
        label: 'Raio-x do município',
        icon: '🏙️',
        subtitle: 'População, PIB, salário, educação, saneamento e saúde de qualquer cidade do Brasil.',
        Component: CityProfileForm,
      },
      {
        id: 'quiz-estados',
        label: 'Que estado é esse?',
        icon: '🧩',
        subtitle: 'Adivinhe o estado do Brasil só pelo contorno, em 10 rodadas.',
        Component: StateQuizForm,
      },
      {
        id: 'paises',
        label: 'Raio-x dos países',
        icon: '🌐',
        subtitle: 'Escolha no mapa ou na lista: bandeira, capital, idioma, moeda, população e PIB dos 193 países da ONU.',
        Component: CountryFactsForm,
      },
      {
        id: 'quiz-bandeiras',
        label: 'Quiz de bandeiras',
        icon: '🏁',
        subtitle: 'Adivinhe o país pela bandeira, do mundo todo ou de um continente.',
        Component: FlagQuizForm,
      },
      {
        id: 'quiz-capitais',
        label: 'Quiz de capitais',
        icon: '🎯',
        subtitle: 'Acerte a capital de países do mundo ou dos estados do Brasil.',
        Component: CapitalQuizForm,
      },
      {
        id: 'comparador',
        label: 'Comparador de lugares',
        icon: '⚖️',
        subtitle: 'De 2 a 4 países, estados ou cidades do Brasil lado a lado: população, área, PIB e mais.',
        Component: ComparePlacesForm,
      },
      {
        id: 'previsao-do-tempo',
        label: 'Previsão do tempo',
        icon: '🌦️',
        subtitle: 'Tempo agora, nas próximas horas e em 7 dias, em qualquer cidade do Brasil.',
        Component: WeatherForm,
      },
      {
        id: 'qualidade-do-ar',
        label: 'Qualidade do ar',
        icon: '🌫️',
        subtitle: 'Como está o ar em qualquer cidade do Brasil, e a previsão para amanhã.',
        Component: AirQualityForm,
      },
      {
        id: 'fases-da-lua',
        label: 'Fases da Lua',
        icon: '🌙',
        subtitle: 'A Lua de hoje ou de qualquer data, e quando são as próximas fases.',
        Component: MoonForm,
      },
      {
        id: 'fusos-horarios',
        label: 'Fusos horários',
        icon: '🕐',
        subtitle: 'Que horas são em outras cidades do mundo, agora ou em qualquer data.',
        Component: TimeZonesForm,
      },
      {
        id: 'coordenadas',
        label: 'Conversor de coordenadas',
        icon: '🧭',
        subtitle: 'Converta latitude e longitude entre decimal, graus, minutos e segundos, e UTM.',
        Component: CoordinatesForm,
      },
      {
        id: 'distancia-viagem',
        label: 'Distância e custo de viagem',
        icon: '🚗',
        subtitle: 'Distância entre cidades do Brasil, tempo, combustível, pedágio e quanto fica para cada um.',
        Component: TripForm,
      },
      {
        id: 'perto-de-mim',
        label: 'O que tem perto de mim',
        icon: '📍',
        subtitle: 'Lugares com artigo na Wikipédia em volta de você ou de uma cidade do Brasil.',
        Component: NearbyForm,
      },
      {
        id: 'nascer-por-do-sol',
        label: 'Nascer e pôr do sol',
        icon: '🌅',
        subtitle: 'A que horas o sol nasce e se põe em qualquer cidade do Brasil, e quanto dura o dia.',
        Component: SunTimesForm,
      },
      {
        id: 'terremotos',
        label: 'Terremotos no mundo',
        icon: '🌋',
        subtitle: 'Onde a terra tremeu nas últimas 24 horas ou na semana, no mapa-múndi.',
        Component: EarthquakesForm,
      },
      {
        id: 'clima-passado',
        label: 'Tempo em um dia do passado',
        icon: '🕰️',
        subtitle: 'Como estava o tempo em uma cidade em qualquer dia desde 1940, como o do seu nascimento.',
        Component: PastWeatherForm,
      },
      {
        id: 'comparar-clima',
        label: 'Comparar o clima de cidades',
        icon: '🌡️',
        subtitle: 'Temperatura e chuva de duas cidades, mês a mês, na média de 10 anos.',
        Component: CompareClimateForm,
      },
      {
        id: 'altitude',
        label: 'Altitude de um lugar',
        icon: '⛰️',
        subtitle: 'A altitude de uma cidade ou coordenada, com a pressão do ar e a fervura da água.',
        Component: ElevationForm,
      },
      {
        id: 'feriados-mundo',
        label: 'Feriados pelo mundo',
        icon: '🎌',
        subtitle: 'Os feriados de cerca de 200 países, até 50 anos para trás ou para a frente.',
        Component: WorldHolidaysForm,
      },
      {
        id: 'asteroides',
        label: 'Asteroides perto da Terra',
        icon: '☄️',
        subtitle: 'Quais passam perto da Terra nos próximos 30 dias, a que distância e de que tamanho.',
        Component: AsteroidsForm,
      },
      {
        id: 'energia-solar',
        label: 'Energia solar',
        icon: '☀️',
        subtitle: 'Quantas placas solares cobrem o seu consumo e quanto elas geram na sua cidade.',
        Component: SolarEnergyForm,
      },
      {
        id: 'estacao-espacial',
        label: 'Onde está a Estação Espacial',
        icon: '🛰️',
        subtitle: 'A posição ao vivo da Estação Espacial Internacional e a próxima volta na Terra.',
        Component: SpaceStationForm,
      },
    ],
  },
  {
    id: 'investidor',
    label: 'Investidor',
    icon: '📈',
    tools: [
      {
        id: 'visao-geral',
        label: 'Visão geral',
        icon: '📊',
        subtitle: 'Ferramentas de consulta para ações e FIIs da B3.',
        Component: InvestorOverview,
      },
      {
        id: 'cotacao-b3',
        label: 'Cotação de ações e FIIs',
        icon: '📈',
        subtitle: 'Consulte o preço e a variação de um ativo da B3 pelo ticker.',
        Component: StockQuoteForm,
      },
      {
        id: 'comparador-b3',
        label: 'Comparador de ações e FIIs',
        icon: '⚖️',
        subtitle: 'Compare preço, variação e P/L de até 5 ativos da B3 lado a lado.',
        Component: StockComparisonForm,
      },
      {
        id: 'ranking-b3',
        label: 'Ranking do dia — ações da B3',
        icon: '🏆',
        subtitle: 'Maiores altas, maiores baixas ou mais negociadas do dia.',
        Component: StockRankingForm,
      },
    ],
  },
];
