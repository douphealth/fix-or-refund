/**
 * What official national pages say about the legal guarantee and the repair extension.
 *
 * These are reading notes with a link and a reading date, not a legal review: nobody qualified has
 * certified them, and `evaluate()` in rules.ts does not use them. The homepage checker (src/home)
 * and the coverage page show them next to the EU minimum, always with the official link.
 *
 * To update a country: open `url`, read the page, change the fields and set `NATIONAL_READ_DATE`
 * (or the record's own `read`). Leave a field `null` when the page does not say it.
 */
export const NATIONAL_READ_DATE = "2026-12-31";

/** Commission decision of September 2026: letters of formal notice for incomplete transposition of (EU) 2024/1799. */
export const TRANSPOSITION_NOTICE = {
  reference: "INF/26/1834",
  url: "https://ec.europa.eu/commission/presscorner/detail/en/inf_26_1834",
  month: "2026-09",
} as const;

export const YOUR_EUROPE_GUARANTEES =
  "https://europa.eu/youreurope/citizens/consumers/shopping/guarantees/index_en.htm";

type Text = { en: string; el: string };
export type NationalRecord = {
  code: string;
  /** Official page the facts were read on, or null when none could be read. */
  url: string | null;
  source: string | null;
  /** Years the official page gives for new movable goods. `null` = not read or no fixed period. */
  years: number | null;
  /** The longer period applies to contracts from this date. */
  yearsFrom?: string;
  /** The page says there is no fixed period. */
  open?: boolean;
  /** Months in which a defect is presumed to have existed at delivery. */
  proof: number | null;
  proofUsed?: number;
  /** Commission letter of formal notice (September 2026) for incomplete transposition. */
  notice: boolean;
  /** National text on the repair extension, where it was read. */
  repair?: Text & { from?: string; url?: string; source?: string };
  note?: Text;
};

export const NATIONAL: readonly NationalRecord[] = [
  {
    code: "AT",
    url: "https://www.oesterreich.gv.at/en/themen/gesetze_und_recht/verbraucherschutz/Gew%C3%A4hrleistung-und-Verbraucherschutz",
    source: "oesterreich.gv.at",
    years: 2,
    proof: 12,
    notice: false,
    repair: {
      en: "If you choose repair, the period is extended once by one year. This applies to contracts concluded after 30 September 2026.",
      el: "Αν επιλέξετε επισκευή, η περίοδος παρατείνεται μία φορά κατά ένα έτος. Ισχύει για συμβάσεις που συνάφθηκαν μετά τις 30 Σεπτεμβρίου 2026.",
      from: "2026-10-01",
      url: "https://www.oesterreich.gv.at/en/themen/gesetze_und_recht/verbraucherschutz/Recht-auf-Reparatur-von-Waren",
      source: "oesterreich.gv.at",
    },
    note: {
      en: "Second-hand goods: one year only if it was negotiated individually.",
      el: "Μεταχειρισμένα: ένα έτος μόνο αν το συμφωνήσατε ειδικά με τον πωλητή.",
    },
  },
  {
    code: "BE",
    url: "https://economie.fgov.be/en/themes/consumer-protection/guarantee-your-rights-consumer",
    source: "economie.fgov.be",
    years: 2,
    proof: 24,
    notice: true,
    note: {
      en: "Second-hand goods: the contract may shorten the period, but never below one year.",
      el: "Μεταχειρισμένα: η σύμβαση μπορεί να μειώσει την περίοδο, ποτέ όμως κάτω από ένα έτος.",
    },
  },
  {
    code: "BG",
    url: "https://egov.bg/wps/portal/egov/en/your%20europe/consumer-rights/consumer-rights-and-guarantees",
    source: "egov.bg",
    years: 2,
    proof: null,
    notice: true,
  },
  {
    code: "HR",
    url: "https://www.szp.hr/sve-potrosacke-teme-na-jednom-mjestu/prava-potrosaca-uslijed-kupnje-proizvoda-i-kako-rijesiti-spor/sale-of-products-and-how-to-resolve-a-dispute-with-the-trader/760",
    source: "szp.hr",
    years: null,
    proof: null,
    notice: true,
  },
  { code: "CY", url: null, source: null, years: null, proof: null, notice: true },
  {
    code: "CZ",
    url: "https://coi.gov.cz/en/for-consumers/consumer-rights-advice-and-information/complaints-about-goods-and-services/",
    source: "coi.gov.cz",
    years: null,
    proof: null,
    notice: true,
  },
  {
    code: "DK",
    url: "https://lifeindenmark.borger.dk/rights/product-warranties/two-year-legal-warranty",
    source: "lifeindenmark.borger.dk",
    years: 2,
    proof: 12,
    notice: false,
    note: {
      en: "Second-hand goods: also two years. A shorter period cannot be agreed.",
      el: "Μεταχειρισμένα: επίσης δύο έτη. Δεν επιτρέπεται συμφωνία για μικρότερη περίοδο.",
    },
  },
  {
    code: "EE",
    url: "https://www.eesti.ee/eraisik/en/artikkel/consumer-protection/consuming/warranty",
    source: "eesti.ee",
    years: null,
    proof: null,
    notice: true,
  },
  { code: "FI", url: null, source: null, years: null, proof: null, notice: false },
  {
    code: "FR",
    url: "https://www.service-public.gouv.fr/particuliers/vosdroits/F11094?lang=en",
    source: "service-public.gouv.fr",
    years: 2,
    proof: 24,
    proofUsed: 12,
    notice: true,
    repair: {
      en: "If you choose repair, the guarantee is extended by 12 months.",
      el: "Αν επιλέξετε επισκευή, η εγγύηση παρατείνεται κατά 12 μήνες.",
    },
    note: {
      en: "The presumption lasts 24 months for new and refurbished goods, 12 months for used goods.",
      el: "Το τεκμήριο διαρκεί 24 μήνες για καινούργια και ανακατασκευασμένα, 12 μήνες για μεταχειρισμένα.",
    },
  },
  {
    code: "DE",
    url: "https://verwaltung.bund.de/leistungsverzeichnis/en/rechte-und-pflichten/102837961",
    source: "verwaltung.bund.de",
    years: 2,
    proof: 12,
    notice: false,
    note: {
      en: "The one-year presumption is in section 477 of the Civil Code (BGB). Second-hand goods: one year can be agreed.",
      el: "Το τεκμήριο του ενός έτους προβλέπεται στο άρθρο 477 του Αστικού Κώδικα (BGB). Μεταχειρισμένα: μπορεί να συμφωνηθεί ένα έτος.",
    },
  },
  {
    code: "GR",
    url: "https://www.gov.gr/el/sdg/consumer-rights/consumer-rights-and-guarantees/general/statutory-warranty",
    source: "gov.gr",
    years: 2,
    proof: 12,
    notice: false,
    repair: {
      en: "If repair is the chosen remedy, claims for movable goods lapse after three years instead of two (Law 5317/2026, art. 102). This applies to sales contracts concluded from 31 July 2026 (art. 143).",
      el: "Αν ως τρόπος αποκατάστασης επιλεγεί η επισκευή, τα δικαιώματα για κινητά παραγράφονται μετά από τρία έτη αντί για δύο (ν. 5317/2026, άρθρο 102). Ισχύει για συμβάσεις πώλησης από τις 31 Ιουλίου 2026 (άρθρο 143).",
      from: "2026-07-31",
      url: "https://ia37rg02wpsa01.blob.core.windows.net/fek/01/2026/20260100108.pdf",
      source: "ΦΕΚ Α΄ 108/10.7.2026",
    },
  },
  { code: "HU", url: null, source: null, years: null, proof: null, notice: false },
  {
    code: "IE",
    url: "https://www.ccpc.ie/consumer-advice/faulty-products-and-goods",
    source: "ccpc.ie",
    years: 6,
    proof: 12,
    notice: false,
    note: {
      en: "Rights last up to six years, depending on how long the product can reasonably be expected to last.",
      el: "Τα δικαιώματα διαρκούν έως έξι έτη, ανάλογα με το πόσο αναμένεται εύλογα να αντέξει το προϊόν.",
    },
  },
  {
    code: "IT",
    url: "https://www.mimit.gov.it/en/single-digital-market/legal-guarantee",
    source: "mimit.gov.it",
    years: 2,
    proof: 12,
    notice: true,
    note: {
      en: "The claim itself lapses 26 months after delivery. Second-hand goods: at least one year can be agreed.",
      el: "Η αξίωση παραγράφεται 26 μήνες μετά την παράδοση. Μεταχειρισμένα: μπορεί να συμφωνηθεί τουλάχιστον ένα έτος.",
    },
  },
  { code: "LV", url: null, source: null, years: null, proof: null, notice: true },
  { code: "LT", url: null, source: null, years: null, proof: null, notice: false },
  {
    code: "LU",
    url: "https://guichet.public.lu/en/citoyens/justice/protection-consommateur/garantie-conformite/garantie-conformite-application.html",
    source: "guichet.public.lu",
    years: 2,
    proof: 12,
    notice: true,
    note: {
      en: "Second-hand goods: between one and two years, if agreed in writing beforehand.",
      el: "Μεταχειρισμένα: από ένα έως δύο έτη, αν συμφωνηθεί γραπτώς από πριν.",
    },
  },
  {
    code: "MT",
    url: "https://eccnetmalta.gov.mt/guarantees/",
    source: "eccnetmalta.gov.mt",
    years: 2,
    proof: 12,
    notice: true,
  },
  {
    code: "NL",
    url: "https://consument.acm.nl/garantie-reparatie-geld-terug/garantie-maar-2-jaar-vaak-niet-waar",
    source: "consument.acm.nl",
    years: null,
    open: true,
    proof: 12,
    notice: true,
    note: {
      en: "No fixed number of years: it depends on how long the product can be expected to last.",
      el: "Δεν υπάρχει σταθερός αριθμός ετών: εξαρτάται από το πόσο αναμένεται να αντέξει το προϊόν.",
    },
  },
  {
    code: "PL",
    url: "https://prawakonsumenta.uokik.gov.pl/reklamacja/niezgodnosc/",
    source: "uokik.gov.pl",
    years: 2,
    proof: null,
    notice: true,
  },
  {
    code: "PT",
    url: "https://www.gov.pt/guias/garantia-de-produtos-comprados-em-portugal",
    source: "gov.pt",
    years: 3,
    // The page read does not name a start date. This cautious limit is the date Directive (EU) 2019/771 applies from.
    yearsFrom: "2022-01-01",
    proof: 24,
    notice: true,
    repair: {
      en: "Each repair adds six months of guarantee, for up to four repairs.",
      el: "Κάθε επισκευή προσθέτει έξι μήνες εγγύησης, για έως τέσσερις επισκευές.",
    },
    note: {
      en: "Used goods: 18 months can be agreed.",
      el: "Μεταχειρισμένα: μπορεί να συμφωνηθεί περίοδος 18 μηνών.",
    },
  },
  { code: "RO", url: null, source: null, years: null, proof: null, notice: true },
  {
    code: "SK",
    url: "https://www.slovensko.sk/en/life-situation/life-situation/_guarantees-related-to-buying-g",
    source: "slovensko.sk",
    years: 2,
    proof: null,
    notice: false,
    note: {
      en: "The page gives 12 months for used goods.",
      el: "Για τα μεταχειρισμένα η σελίδα αναφέρει 12 μήνες.",
    },
  },
  {
    code: "SI",
    url: "https://www.epc.si/en/consumer-rights/purchase-of-goods-and-services/legal-guarantee",
    source: "epc.si",
    years: null,
    proof: null,
    notice: true,
  },
  {
    code: "ES",
    url: "https://administracion.gob.es/en/tu-espacio-europeo/derechos-obligaciones/ciudadanos/consumidores/compraventa/garantias",
    source: "administracion.gob.es",
    years: 3,
    yearsFrom: "2022-01-01",
    proof: 24,
    notice: true,
    note: {
      en: "Three years for goods bought from 1 January 2022. Second-hand goods: at least one year can be agreed.",
      el: "Τρία έτη για αγαθά που αγοράστηκαν από την 1η Ιανουαρίου 2022. Μεταχειρισμένα: μπορεί να συμφωνηθεί τουλάχιστον ένα έτος.",
    },
  },
  {
    code: "SE",
    url: "https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/konsumentkoplag-2022260_sfs-2022-260/",
    source: "riksdagen.se (SFS 2022:260)",
    years: 3,
    yearsFrom: "2022-05-01",
    proof: 24,
    notice: true,
  },
];

export function nationalFor(code: string): NationalRecord | undefined {
  return NATIONAL.find((n) => n.code === code);
}
