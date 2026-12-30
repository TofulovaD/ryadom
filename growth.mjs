const weightReference = 'https://journals.plos.org/plosmedicine/article/file?id=10.1371%2Fjournal.pmed.1002220&type=printable#page=21';
const week41WeightReference = 'https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/3rd-trimester/week-41/';
const week41LengthReference = 'https://www.londonpregnancy.com/week-41-of-pregnancy/';
const week42Reference = 'https://www.londonpregnancy.com/week-42-of-pregnancy/';
const weeks9To10Reference = 'https://www.pregnancyparenting.org.au/node/47';
const weeks11To12Reference = 'https://www.mayoclinic.org/healthy-lifestyle/pregnancy-week-by-week/in-depth/prenatal-care/art-20045302';

const earlyWeights = {
  8: [1, 'https://www.pregnancyparenting.org.au/pregnancy/4-8-weeks'],
  9: [2, weeks9To10Reference],
  10: [4, weeks9To10Reference],
  11: [8, weeks11To12Reference],
  12: [14, weeks11To12Reference],
  13: [30, 'https://rotunda.ie/antenatal-care/'],
};

// WHO fetal growth charts, Table 11, 50th percentile for weeks 14–40.
const medianGrams = [
  90, 114, 144, 179, 222, 272, 330, 398, 476, 565, 665, 778, 902,
  1039, 1189, 1350, 1523, 1707, 1901, 2103, 2312, 2527, 2745, 2966,
  3186, 3403, 3617,
];

const terms = {
  en: { locale: 'en-GB', g: 'g', kg: 'kg', cm: 'cm', heel: 'from head to heel', unavailable: 'No reference data' },
  ru: { locale: 'ru-RU', g: 'г', kg: 'кг', cm: 'см', heel: 'от макушки до пяток', unavailable: 'Нет справочных данных' },
  uk: { locale: 'uk-UA', g: 'г', kg: 'кг', cm: 'см', heel: 'від маківки до п’ят', unavailable: 'Немає довідкових даних' },
};

export function getGrowth(week, language) {
  const words = terms[language];
  const format = new Intl.NumberFormat(words.locale, { maximumFractionDigits: 2 });
  const earlyWeight = earlyWeights[week];
  if (earlyWeight) {
    const [grams, source] = earlyWeight;
    return { weight: `≈ ${grams} ${words.g}`, length: '', source };
  }

  if (week === 41 || week === 42) {
    const week41 = week === 41;
    return {
      weight: `≈ ${format.format(week41 ? 3 : 3.5)}–4 ${words.kg}`,
      length: `≈ 50–${week41 ? 52 : 53} ${words.cm} · ${words.heel}`,
      source: week41 ? week41WeightReference : week42Reference,
      lengthSource: week41 ? week41LengthReference : week42Reference,
    };
  }

  const grams = medianGrams[week - 14];
  if (grams === undefined) {
    return { weight: words.unavailable, length: '', source: weightReference };
  }

  const useGrams = grams < 1000;
  const value = format.format(useGrams ? grams : grams / 1000);
  const unit = useGrams ? words.g : words.kg;
  return { weight: `≈ ${value} ${unit}`, length: '', source: weightReference };
}
