import { refrigerants } from './refrigerant-data.js';
import { readNumber, saturationReading } from './field-readings.js';

// International avoirdupois pound in grams.
const gramsPerPound = 453.59237;
const weight = new Intl.NumberFormat('es-PR', { useGrouping: false, maximumSignificantDigits: 15 });
const reading = new Intl.NumberFormat('es-PR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function bindWeightConversion(fields, result) {
  const hint = result.textContent;
  for (const [source, sourceUnit, sourceInGrams] of fields) {
    if (!source) continue;
    source.addEventListener('input', () => {
      const input = readNumber(source.value);
      const valid = Number.isFinite(input) && input >= 0;
      if (source.value.trim() && !valid) source.setAttribute('aria-invalid', 'true');
      else source.removeAttribute('aria-invalid');
      const conversions = [];
      for (const [target, targetUnit, targetInGrams] of fields) {
        if (!target || target === source) continue;
        target.removeAttribute('aria-invalid');
        target.value = valid ? weight.format(input * (sourceInGrams / targetInGrams)) : '';
        if (valid) conversions.push(target.value + ' ' + targetUnit);
      }
      result.textContent = valid
        ? weight.format(input) + ' ' + sourceUnit + ' = ' + conversions.join(' · ')
        : source.value.trim() ? 'Ingresa un número positivo o cero. Usa punto o coma decimal.' : hint;
    });
  }
}

export function setupRefrigerants($) {
  bindWeightConversion([
    [$('refrigerantOunces'), 'oz', gramsPerPound / 16],
    [$('refrigerantPounds'), 'lb', gramsPerPound],
    [$('refrigerantGrams'), 'g', 1],
    [$('refrigerantKilograms'), 'kg', 1000],
  ], $('refrigerantWeightResult'));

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
    lookup();
  }

  function formatReading(value, isTemperature) {
    return reading.format(isTemperature && unit.value === 'C' ? (value - 32) * 5 / 9 : value);
  }

  function lookup() {
    const output = $('refrigerantLookupResult');
    const raw = $('refrigerantLookupValue')?.value;
    if (!output) return;
    if (!raw.trim()) {
      output.textContent = '';
      return;
    }
    const from = $('refrigerantLookupMode').value;
    const isTemperature = from === 'temperature';
    const isCelsius = unit.value === 'C';
    const input = readNumber(raw);
    const converted = isTemperature && isCelsius ? input * 9 / 5 + 32 : input;
    const liquid = saturationReading(select.value, converted, from, 'liquid');
    const vapor = saturationReading(select.value, converted, from, 'vapor');
    const isBlend = refrigerants[select.value].rows[0].length === 3;
    const outputUnit = isTemperature ? 'psig' : '°' + unit.value;
    const format = result => result ? formatReading(result.value, !isTemperature) + ' ' + outputUnit : 'fuera de rango';
    if (!Number.isFinite(input)) output.textContent = 'Ingresa una lectura válida.';
    else if (!liquid && !vapor) output.textContent = 'La lectura está fuera del rango de esta tabla.';
    else {
      const labels = isBlend ? 'Líquido ' + format(liquid) + ' · Vapor ' + format(vapor) : format(liquid);
      output.textContent = labels + (liquid?.estimated || vapor?.estimated ? ' · Interpolación aproximada.' : '');
    }
  }

  $('refrigerantLookupMode')?.addEventListener('change', lookup);
  $('refrigerantLookupValue')?.addEventListener('input', lookup);
  $('refrigerantCharge')?.addEventListener('input', () => {
    const fields = ['refrigerantFactoryOz', 'refrigerantIncludedFeet', 'refrigerantInstalledFeet', 'refrigerantOzPerFoot'];
    const raw = fields.map(id => $(id).value.trim());
    const output = $('refrigerantChargeResult');
    if (raw.some(value => !value)) {
      output.textContent = '';
      return;
    }
    const [factory, included, installed, rate] = raw.map(readNumber);
    if (![factory, included, installed, rate].every(value => Number.isFinite(value) && value >= 0) || !factory || !installed) {
      output.textContent = 'Revisa las cantidades y la longitud instalada.';
      return;
    }
    if (installed < included) {
      output.textContent = 'La longitud instalada es menor al tramo incluido. Consulta en el manual si requiere un ajuste.';
      return;
    }
    const extra = (installed - included) * rate;
    output.textContent = 'Carga adicional: ' + weight.format(extra) + ' oz · Total calculado: ' + weight.format(factory + extra) + ' oz.';
  });

  select.addEventListener('change', renderTable);
  unit.addEventListener('change', renderTable);
  renderTable();
}
