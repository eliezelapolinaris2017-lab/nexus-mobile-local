import { refrigerants } from './refrigerant-data.js';

export function saturationReading(name, input, from, phase) {
  const refrigerant = refrigerants[name];
  if (!refrigerant || !Number.isFinite(input)) return null;
  const { rows, byPressure = false } = refrigerant;
  const phaseColumn = rows[0].length === 3 && phase === 'vapor' ? 2 : 1;
  const inputColumn = (from === 'pressure') === byPressure ? 0 : phaseColumn;
  const outputColumn = inputColumn === 0 ? phaseColumn : 0;
  const last = rows.findIndex(row => row[inputColumn] >= input);
  if (last < 0) return null;
  const upper = rows[last];
  if (upper[inputColumn] === input) return { value: upper[outputColumn], estimated: false };
  if (last === 0) return null;
  const lower = rows[last - 1];
  const fraction = (input - lower[inputColumn]) / (upper[inputColumn] - lower[inputColumn]);
  return {
    value: lower[outputColumn] + fraction * (upper[outputColumn] - lower[outputColumn]),
    estimated: true,
  };
}

export function lineTemperatureDifference(name, mode, pressure, lineTemperature) {
  const saturation = saturationReading(name, pressure, 'pressure', mode === 'superheat' ? 'vapor' : 'liquid');
  if (!saturation || !Number.isFinite(lineTemperature)) return null;
  const sign = mode === 'superheat' ? 1 : -1;
  return { ...saturation, difference: sign * (lineTemperature - saturation.value) };
}

export const checklists = {
  'Mantenimiento preventivo': ['Inspeccionar filtros y serpentines', 'Verificar drenaje', 'Comprobar funcionamiento y temperatura'],
  'Limpieza profunda': ['Limpiar evaporador y turbina', 'Limpiar bandeja y desagüe', 'Comprobar drenaje y funcionamiento'],
  'Diagnóstico': ['Verificar alimentación y protecciones', 'Tomar lecturas de operación', 'Documentar hallazgos y próximos pasos'],
  'Instalación': ['Verificar placa y montaje', 'Registrar pruebas de presión y vacío', 'Comprobar drenaje y puesta en marcha'],
};

export const readings = [
  ['suction', 'Succión (psig)'], ['liquid', 'Línea líquida (psig)'],
  ['suctionLine', 'Temp. línea de succión (°F)'], ['liquidLine', 'Temp. línea líquida (°F)'],
  ['return', 'Temp. retorno (°F)'], ['supply', 'Temp. descarga de aire (°F)'],
  ['voltage', 'Voltaje (V)'], ['amps', 'Corriente (A)'],
  ['superheat', 'Sobrecalentamiento (°F)'], ['subcooling', 'Subenfriamiento (°F)'],
];

export const installationReadings = [
  ['pressureStart', 'Presión inicial (psig)'], ['pressureEnd', 'Presión final (psig)'],
  ['pressureMinutes', 'Duración prueba de presión (min)'],
  ['vacuum', 'Vacío final (micrones)'], ['isolatedVacuum', 'Vacío tras aislar (micrones)'],
  ['vacuumMinutes', 'Tiempo tras aislar (min)'],
];

export const refrigerantLog = [
  ['recovered', 'Refrigerante recuperado (oz)'], ['added', 'Refrigerante añadido (oz)'],
  ['cylinder', 'Identificación del cilindro'],
];

export function readNumber(value) {
  const raw = String(value ?? '').trim().replace(',', '.');
  if (!/^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(raw)) return NaN;
  return Number(raw);
}
