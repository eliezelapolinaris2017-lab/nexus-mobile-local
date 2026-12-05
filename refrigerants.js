import { refrigerants } from './refrigerant-data.js';

const ouncesPerPound = 16;
const weight = new Intl.NumberFormat('es-PR', { useGrouping: false, maximumSignificantDigits: 15 });
const reading = new Intl.NumberFormat('es-PR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function bindWeightConversion(ounces, pounds, result) {
  const hint = result.textContent;

  function convert(source, target, factor, unit) {
    const raw = source.value.trim();
    const number = Number(raw.replace(',', '.'));
    const valid = /^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(raw) && Number.isFinite(number);

    target.removeAttribute('aria-invalid');
    if (raw && !valid) source.setAttribute('aria-invalid', 'true');
    else source.removeAttribute('aria-invalid');
    target.value = valid ? weight.format(number * factor) : '';

    if (valid) {
      const sourceUnit = unit === 'lb' ? 'oz' : 'lb';
      result.textContent = `${weight.format(number)} ${sourceUnit} = ${target.value} ${unit}`;
    } else {
      result.textContent = raw ? 'Ingresa un número positivo o cero. Usa punto o coma decimal.' : hint;
    }
  }

  ounces.addEventListener('input', () => convert(ounces, pounds, 1 / ouncesPerPound, 'lb'));
  pounds.addEventListener('input', () => convert(pounds, ounces, ouncesPerPound, 'oz'));
}

export function setupRefrigerants($) {
  bindWeightConversion($('refrigerantOunces'), $('refrigerantPounds'), $('refrigerantWeightResult'));

  const select = $('refrigerantSelect');
  const unit = $('refrigerantTemperatureUnit');
  const body = $('refrigerantRows');
  const source = $('refrigerantSource');
  for (const name of Object.keys(refrigerants)) select.add(new Option(name, name));

  function renderTable() {
    const { rows, sourceName, url, byPressure = false } = refrigerants[select.value];
    const blend = rows[0].length === 3;
    const temperature = `°${unit.value}`;
    const inputUnit = byPressure ? 'psig' : temperature;
    const outputUnit = byPressure ? temperature : 'psig';
    const headings = [byPressure ? `Presión (${inputUnit})` : `Temp. (${inputUnit})`];
    headings.push(...(blend ? [`Líquido (${outputUnit})`, `Vapor (${outputUnit})`]
      : [`Presión (${outputUnit})`]));

    $('refrigerantCaption').textContent = `${select.value} · Referencia de saturación`;
    $('refrigerantHead').innerHTML = headings.map(label => `<th scope="col">${label}</th>`).join('');
    body.innerHTML = rows.map(([first, ...values]) => {
      const cells = values.map(value => `<td>${formatReading(value, byPressure)}</td>`).join('');
      return `<tr><th scope="row">${formatReading(first, !byPressure)}</th>${cells}</tr>`;
    }).join('');
    body.closest('.refrigerant-scroll').scrollTop = 0;
    source.href = url;
    source.textContent = `Fuente: ${sourceName}`;
  }

  function formatReading(value, isTemperature) {
    return reading.format(isTemperature && unit.value === 'C' ? (value - 32) * 5 / 9 : value);
  }

  select.addEventListener('change', renderTable);
  unit.addEventListener('change', renderTable);
  renderTable();
}
