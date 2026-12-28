// Catálogo ampliado a partir de manuales técnicos y tablas de fabricantes.
// Cada registro identifica la familia y su referencia; no se extrapola entre marcas.
export const HVAC_EXPANDED = [
  {
    "brand": "Gree",
    "series": "Mini-split compatible · guía oficial F0",
    "code": "F0",
    "category": "Refrigerante",
    "meaning": "Protección por refrigerante insuficiente o circulación deficiente; no confirma una fuga.",
    "source": "https://www.greecomfort.com/news-and-events/gree-f0-error-code-diagnosis-guide/",
    "checks": "Verifica la carga requerida para la longitud de tubería, fugas, flujo de aire y el termistor del evaporador (tabla Ω/temperatura del modelo). Descarta válvulas cerradas o restricciones en la expansión/filtro. No recargues sin identificar la causa; si procede, recupera y carga por peso según placa y manual. F0 lleva cero; Fo con letra o puede ser modo de servicio."
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E1",
    "category": "Refrigerante",
    "meaning": "Protección por presión alta",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E3",
    "category": "Refrigerante",
    "meaning": "Protección por presión baja",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E4",
    "category": "Compresor",
    "meaning": "Descarga del compresor a temperatura excesiva",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E5",
    "category": "Electricidad",
    "meaning": "Consumo de corriente por encima del límite",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E6",
    "category": "Comunicación",
    "meaning": "Comunicación entre unidades interrumpida",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E8",
    "category": "Refrigerante",
    "meaning": "Protección por temperatura elevada",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "EE",
    "category": "Tarjetas",
    "meaning": "Fallo de memoria EEPROM",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "EU",
    "category": "Inverter",
    "meaning": "Reducción de frecuencia por temperatura del módulo",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "C5",
    "category": "Tarjetas",
    "meaning": "Jumper de identificación incorrecto o ausente",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "Fo",
    "category": "Estado",
    "meaning": "Modo de servicio de recogida de refrigerante (letra o)",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F0",
    "category": "Refrigerante",
    "meaning": "Protección por refrigerante insuficiente o flujo restringido",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=72",
    "checks": "Verifica la carga requerida para la longitud de tubería, fugas, flujo de aire y el termistor del evaporador (tabla Ω/temperatura del modelo). Descarta válvulas cerradas o restricciones en la expansión/filtro. No recargues sin identificar la causa; si procede, recupera y carga por peso según placa y manual. F0 lleva cero; Fo con letra o puede ser modo de servicio."
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F1",
    "category": "Sensores",
    "meaning": "Termistor de aire interior abierto o en corto",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F2",
    "category": "Sensores",
    "meaning": "Termistor del evaporador abierto o en corto",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F3",
    "category": "Sensores",
    "meaning": "Termistor ambiente exterior abierto o en corto",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F4",
    "category": "Sensores",
    "meaning": "Termistor de condensación abierto o en corto",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F5",
    "category": "Sensores",
    "meaning": "Termistor de descarga abierto o en corto",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F6",
    "category": "Estado",
    "meaning": "Frecuencia limitada por sobrecarga",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F8",
    "category": "Estado",
    "meaning": "Reducción de frecuencia por exceso de corriente",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "F9",
    "category": "Estado",
    "meaning": "Frecuencia limitada por descarga caliente",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "FH",
    "category": "Estado",
    "meaning": "Frecuencia limitada para evitar escarcha",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "PH",
    "category": "Inverter",
    "meaning": "Bus de continua por encima de rango",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "PL",
    "category": "Inverter",
    "meaning": "Bus de continua por debajo de rango",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "P0",
    "category": "Estado",
    "meaning": "Prueba a frecuencia mínima",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "P1",
    "category": "Estado",
    "meaning": "Prueba a frecuencia nominal",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "P2",
    "category": "Estado",
    "meaning": "Prueba a frecuencia máxima",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "P3",
    "category": "Estado",
    "meaning": "Prueba a frecuencia intermedia",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "P5",
    "category": "Inverter",
    "meaning": "Protección de corriente de fase del compresor",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "PU",
    "category": "Inverter",
    "meaning": "Fallo de carga del capacitor",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "P7",
    "category": "Sensores",
    "meaning": "Circuito de temperatura del módulo",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "P8",
    "category": "Inverter",
    "meaning": "Módulo inversor demasiado caliente",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "H3",
    "category": "Compresor",
    "meaning": "Protección de sobrecarga del compresor",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "H5",
    "category": "Inverter",
    "meaning": "Protección del módulo IPM",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "H6",
    "category": "Ventiladores",
    "meaning": "Motor interior sin giro o realimentación",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "H7",
    "category": "Inverter",
    "meaning": "Compresor fuera de sincronismo",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "L3",
    "category": "Ventiladores",
    "meaning": "Motor exterior DC con avería",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "L9",
    "category": "Electricidad",
    "meaning": "Protección por potencia elevada",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "LP",
    "category": "Instalación",
    "meaning": "Combinación interior/exterior no compatible",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "LC",
    "category": "Compresor",
    "meaning": "Arranque del compresor fallido",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E9",
    "category": "Estado",
    "meaning": "Prevención de aire frío durante calefacción (no error)",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "E2",
    "category": "Estado",
    "meaning": "Prevención de congelación del evaporador (estado de protección)",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "U1",
    "category": "Inverter",
    "meaning": "Detección de intensidad de fase del compresor",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "U3",
    "category": "Inverter",
    "meaning": "Caída anómala de tensión del bus DC",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "U5",
    "category": "Electricidad",
    "meaning": "Medición de consumo total anómala",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "U7",
    "category": "Refrigerante",
    "meaning": "Anomalía de la válvula inversora de cuatro vías",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "U8",
    "category": "Electricidad",
    "meaning": "Circuito de cruce por cero defectuoso",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "JF",
    "category": "Comunicación",
    "meaning": "Fallo de enlace o placa Wi-Fi",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Livo GEN4 9–24k BTU",
    "code": "oE",
    "category": "Compresor",
    "meaning": "Parada exterior de causa no especificada",
    "source": "https://www.greecomfort.com/assets/our-products/livo-gen4/documents/livo-gen4-service-manual-9mbh-24mbh-a.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "F0",
    "category": "Refrigerante",
    "meaning": "Protección ante carga insuficiente o interrupción de circulación",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61",
    "checks": "Verifica la carga requerida para la longitud de tubería, fugas, flujo de aire y el termistor del evaporador (tabla Ω/temperatura del modelo). Descarta válvulas cerradas o restricciones en la expansión/filtro. No recargues sin identificar la causa; si procede, recupera y carga por peso según placa y manual. F0 lleva cero; Fo con letra o puede ser modo de servicio."
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "Fo",
    "category": "Estado",
    "meaning": "Recogida de refrigerante (modo de servicio; letra o)",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "C5",
    "category": "Tarjetas",
    "meaning": "Configuración por jumper interior errónea",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "C4",
    "category": "Tarjetas",
    "meaning": "Configuración por jumper exterior errónea",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "E6",
    "category": "Comunicación",
    "meaning": "Fallo de enlace entre interior y exterior",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "F1",
    "category": "Sensores",
    "meaning": "Sonda ambiente interior abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "F2",
    "category": "Sensores",
    "meaning": "Sonda de evaporador abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "H6",
    "category": "Ventiladores",
    "meaning": "Ausencia de señal de retorno del motor interior",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "LP",
    "category": "Instalación",
    "meaning": "Capacidad de las unidades no compatible",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "E4",
    "category": "Compresor",
    "meaning": "Protección por descarga demasiado caliente",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "E5",
    "category": "Electricidad",
    "meaning": "Exceso de corriente de entrada AC",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "E7",
    "category": "Instalación",
    "meaning": "Conflicto de funcionamiento en sistemas compatibles multizona",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "E8",
    "category": "Refrigerante",
    "meaning": "Protección por exceso de temperatura",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "EE",
    "category": "Tarjetas",
    "meaning": "Memoria exterior defectuosa",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "F3",
    "category": "Sensores",
    "meaning": "Sonda de aire exterior abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "F4",
    "category": "Sensores",
    "meaning": "Sonda de condensador abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "F5",
    "category": "Sensores",
    "meaning": "Sonda de descarga abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "FC",
    "category": "Instalación",
    "meaning": "Microinterruptor de posición defectuoso",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "H4",
    "category": "Refrigerante",
    "meaning": "Anomalía general del sistema",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "H7",
    "category": "Inverter",
    "meaning": "Compresor pierde sincronismo",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "HC",
    "category": "Inverter",
    "meaning": "Protección del corrector de factor de potencia",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "HE",
    "category": "Compresor",
    "meaning": "Protección por desmagnetización del compresor",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "UF",
    "category": "Comunicación",
    "meaning": "Comunicación con la placa de inspección defectuosa",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "L1",
    "category": "Sensores",
    "meaning": "Sensor de humedad defectuoso",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "L9",
    "category": "Electricidad",
    "meaning": "Protección de potencia",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "LC",
    "category": "Compresor",
    "meaning": "Fallo de arranque del compresor",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "LD",
    "category": "Compresor",
    "meaning": "Pérdida de fase del compresor",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "P5",
    "category": "Inverter",
    "meaning": "Corriente de fase excesiva",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "oE",
    "category": "Compresor",
    "meaning": "Fallo exterior sin especificar",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "P6",
    "category": "Comunicación",
    "meaning": "Comunicación placa de accionamiento y placa principal",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "P7",
    "category": "Sensores",
    "meaning": "Sensor térmico del módulo o su circuito",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "P8",
    "category": "Inverter",
    "meaning": "Sobretemperatura del módulo inverter",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "PF",
    "category": "Sensores",
    "meaning": "Sonda ambiente de la tarjeta driver",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "PH",
    "category": "Inverter",
    "meaning": "Tensión alta en el bus DC",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "PL",
    "category": "Inverter",
    "meaning": "Tensión baja en el bus DC",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "PU",
    "category": "Inverter",
    "meaning": "Carga del capacitor defectuosa",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "rF",
    "category": "Comunicación",
    "meaning": "Módulo RF defectuoso",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "U1",
    "category": "Inverter",
    "meaning": "Circuito de detección de corriente de fase",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "U2",
    "category": "Compresor",
    "meaning": "Protección por pérdida de fase del compresor",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "E2",
    "category": "Estado",
    "meaning": "Protección antiheladas en refrigeración",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "E9",
    "category": "Estado",
    "meaning": "Prevención de aire frío",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61"
  },
  {
    "brand": "Gree",
    "series": "Vireo R32",
    "code": "EA",
    "category": "Refrigerante",
    "meaning": "Alarma del detector de refrigerante (R32)",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/vireo-r32/documents/vireo-r32-service-manual-a.pdf?v=1794438177#page=61",
    "checks": "No ignores ni anules la detección: sigue las medidas de seguridad A2L y el manual del modelo; identifica la fuga con equipos compatibles antes de intervenir."
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "F0",
    "category": "Refrigerante",
    "meaning": "Protección ante pérdida o restricción de refrigerante",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27",
    "checks": "Verifica la carga requerida para la longitud de tubería, fugas, flujo de aire y el termistor del evaporador (tabla Ω/temperatura del modelo). Descarta válvulas cerradas o restricciones en la expansión/filtro. No recargues sin identificar la causa; si procede, recupera y carga por peso según placa y manual. F0 lleva cero; Fo con letra o puede ser modo de servicio."
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "Fo",
    "category": "Estado",
    "meaning": "Modo de servicio de recuperación (letra o)",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "E1",
    "category": "Refrigerante",
    "meaning": "Presión alta del sistema",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "E2",
    "category": "Refrigerante",
    "meaning": "Protección contra hielo interior",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "E4",
    "category": "Compresor",
    "meaning": "Descarga del compresor excesiva",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "E5",
    "category": "Electricidad",
    "meaning": "Protección por sobrecorriente",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "E8",
    "category": "Refrigerante",
    "meaning": "Protección por temperatura excesiva",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "EE",
    "category": "Tarjetas",
    "meaning": "Fallo de parámetros EEPROM",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "C5",
    "category": "Tarjetas",
    "meaning": "Configuración de placa o jumper",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "F1",
    "category": "Sensores",
    "meaning": "Sonda de aire interior",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "F2",
    "category": "Sensores",
    "meaning": "Sonda de serpentín interior",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "F3",
    "category": "Sensores",
    "meaning": "Sonda de aire exterior",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "F4",
    "category": "Sensores",
    "meaning": "Sonda de serpentín exterior",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "F5",
    "category": "Sensores",
    "meaning": "Sonda de descarga",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "PH",
    "category": "Inverter",
    "meaning": "Tensión alta de bus DC",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "PL",
    "category": "Inverter",
    "meaning": "Tensión baja de bus DC",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "P5",
    "category": "Inverter",
    "meaning": "Intensidad de fase del compresor",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "PU",
    "category": "Inverter",
    "meaning": "Fallo de carga del capacitor",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "P7",
    "category": "Sensores",
    "meaning": "Sensor térmico del módulo",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Vireo+ (manual instalación B)",
    "code": "P8",
    "category": "Inverter",
    "meaning": "Temperatura del módulo elevada",
    "source": "https://www.greecomfort.com/assets/our-products/vireo-plus/documents/vireo-plus-installation-manual-b.pdf#page=27"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "F0",
    "category": "Refrigerante",
    "meaning": "Protección por falta de refrigerante o circuito sin circulación",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=74",
    "checks": "Verifica la carga requerida para la longitud de tubería, fugas, flujo de aire y el termistor del evaporador (tabla Ω/temperatura del modelo). Descarta válvulas cerradas o restricciones en la expansión/filtro. No recargues sin identificar la causa; si procede, recupera y carga por peso según placa y manual. F0 lleva cero; Fo con letra o puede ser modo de servicio."
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E6",
    "category": "Comunicación",
    "meaning": "Pérdida de comunicación interior/exterior",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "H5",
    "category": "Inverter",
    "meaning": "Protección IPM",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "L3",
    "category": "Ventiladores",
    "meaning": "Motor ventilador exterior anómalo",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "LA",
    "category": "Ventiladores",
    "meaning": "Motor ventilador exterior anómalo",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "H6",
    "category": "Ventiladores",
    "meaning": "Problema de motor de la unidad interior",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "HC",
    "category": "Inverter",
    "meaning": "Protección PFC",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "H7",
    "category": "Inverter",
    "meaning": "Pérdida de sincronismo del compresor",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "PH",
    "category": "Inverter",
    "meaning": "Bus DC alto",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "PL",
    "category": "Inverter",
    "meaning": "Bus DC bajo",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E8",
    "category": "Refrigerante",
    "meaning": "Temperatura de intercambio elevada",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "C4",
    "category": "Tarjetas",
    "meaning": "Error del jumper",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "C5",
    "category": "Tarjetas",
    "meaning": "Error del jumper",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "U8",
    "category": "Electricidad",
    "meaning": "Señal de cruce por cero interior incorrecta",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E5",
    "category": "Electricidad",
    "meaning": "Protección por corriente excesiva",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E4",
    "category": "Compresor",
    "meaning": "Temperatura de descarga del compresor elevada",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E1",
    "category": "Refrigerante",
    "meaning": "Presostato de alta activado",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E3",
    "category": "Refrigerante",
    "meaning": "Presión de succión insuficiente",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E7",
    "category": "Instalación",
    "meaning": "Conflicto de modo",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "EE",
    "category": "Tarjetas",
    "meaning": "Lectura de memoria EEPROM fallida",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "LC",
    "category": "Compresor",
    "meaning": "Compresor no arranca",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "LD",
    "category": "Compresor",
    "meaning": "Fase del compresor ausente",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "oE",
    "category": "Compresor",
    "meaning": "Parada exterior sin causa específica",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "P7",
    "category": "Sensores",
    "meaning": "Sonda de temperatura del módulo o circuito",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "P8",
    "category": "Inverter",
    "meaning": "Módulo sobrecalentado",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "P11",
    "category": "Inverter",
    "meaning": "Carga del capacitor anormal",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "rF",
    "category": "Comunicación",
    "meaning": "Módulo RF anómalo",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "JF",
    "category": "Comunicación",
    "meaning": "Enlace con placa de detección/Wi-Fi",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "U2",
    "category": "Compresor",
    "meaning": "Pérdida de fase del compresor",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "U3",
    "category": "Inverter",
    "meaning": "Caída de tensión DC",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "U5",
    "category": "Electricidad",
    "meaning": "Medición de corriente total defectuosa",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E2",
    "category": "Estado",
    "meaning": "Protección del evaporador contra congelación",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "E9",
    "category": "Estado",
    "meaning": "Protección contra aire frío en calefacción",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "LP",
    "category": "Instalación",
    "meaning": "Capacidades interior y exterior incompatibles",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61"
  },
  {
    "brand": "Gree",
    "series": "Kea AI (manual junio 2025)",
    "code": "EA",
    "category": "Refrigerante",
    "meaning": "Alarma de fuga detectada",
    "source": "https://www.greeac.co.nz/storage/Downloads/KeaAI/Gree-KeaAI-Service%20Manual-062025.pdf#page=61",
    "checks": "No anular el sensor ni las medidas de seguridad: seguir el procedimiento del refrigerante y modelo con equipo compatible."
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "H2",
    "category": "Electricidad",
    "meaning": "Protección del sistema de limpieza electrostática",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123",
    "checks": "Confirma que el modelo incorpora el sistema electrostático; revisa su circuito conforme al manual con energía aislada. No extrapoles a otros modelos."
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "H1",
    "category": "Estado",
    "meaning": "Desescarche",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "H3",
    "category": "Compresor",
    "meaning": "Sobrecarga del compresor",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "H4",
    "category": "Refrigerante",
    "meaning": "Funcionamiento anormal del sistema",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "H5",
    "category": "Inverter",
    "meaning": "Protección IPM",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "F5",
    "category": "Sensores",
    "meaning": "Termistor de descarga exterior",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "F6",
    "category": "Estado",
    "meaning": "Frecuencia limitada por sobrecarga",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "F8",
    "category": "Estado",
    "meaning": "Reducción de frecuencia por corriente alta",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "F9",
    "category": "Estado",
    "meaning": "Reducción de frecuencia por descarga caliente",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "P5",
    "category": "Inverter",
    "meaning": "Exceso de corriente del compresor",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "PH",
    "category": "Inverter",
    "meaning": "Tensión DC alta",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "EVO 1 230 V (9–24k BTU, archivado)",
    "code": "U9",
    "category": "Electricidad",
    "meaning": "Fallo de detección de corriente total",
    "source": "https://www.greecomfort.com/assets/documents/archive/evo-1/service-manual-230v.pdf#page=123"
  },
  {
    "brand": "Gree",
    "series": "PTAC II (manual A)",
    "code": "F1",
    "category": "Sensores",
    "meaning": "Sonda ambiente interior abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/ptac-ii/documents/ptac-ii-service-manual-a.pdf#page=39"
  },
  {
    "brand": "Gree",
    "series": "PTAC II (manual A)",
    "code": "F2",
    "category": "Sensores",
    "meaning": "Sonda evaporador abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/ptac-ii/documents/ptac-ii-service-manual-a.pdf#page=39"
  },
  {
    "brand": "Gree",
    "series": "PTAC II (manual A)",
    "code": "F4",
    "category": "Sensores",
    "meaning": "Sonda ambiente exterior abierta o en corto",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/ptac-ii/documents/ptac-ii-service-manual-a.pdf#page=39"
  },
  {
    "brand": "Gree",
    "series": "PTAC II (manual A)",
    "code": "FP",
    "category": "Estado",
    "meaning": "Protección contra temperatura interior demasiado baja",
    "source": "https://tradewinds.greecomfort.com/assets/our-products/ptac-ii/documents/ptac-ii-service-manual-a.pdf#page=39"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "11",
    "category": "Comunicación",
    "meaning": "Comunicación serie interrumpida",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "12",
    "category": "Comunicación",
    "meaning": "Comunicación con mando cableado",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "14",
    "category": "Comunicación",
    "meaning": "Comunicación de red",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "15",
    "category": "Instalación",
    "meaning": "Prueba de puesta en marcha incompleta",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "16",
    "category": "Comunicación",
    "meaning": "Transmisión con periférico defectuosa",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "21",
    "category": "Instalación",
    "meaning": "Dirección del circuito frigorífico incorrecta",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "22",
    "category": "Instalación",
    "meaning": "Capacidad interior incompatible",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "23",
    "category": "Instalación",
    "meaning": "Combinación de unidades incorrecta",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "24",
    "category": "Instalación",
    "meaning": "Cantidad de unidades conectadas incorrecta",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "26",
    "category": "Instalación",
    "meaning": "Configuración de dirección errónea",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "27",
    "category": "Instalación",
    "meaning": "Configuración maestro/esclavo errónea",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "29",
    "category": "Instalación",
    "meaning": "Cantidad de unidades del control cableado incorrecta",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "31",
    "category": "Electricidad",
    "meaning": "Interrupción de alimentación",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "32",
    "category": "Tarjetas",
    "meaning": "Memoria de placa interior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "35",
    "category": "Electricidad",
    "meaning": "Interruptor manual/automático defectuoso",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "3A",
    "category": "Comunicación",
    "meaning": "Enlace interior con mando cableado",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "41",
    "category": "Sensores",
    "meaning": "Sonda de temperatura de aspiración de aire",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "42",
    "category": "Sensores",
    "meaning": "Sonda intermedia del serpentín interior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "51",
    "category": "Ventiladores",
    "meaning": "Motor del ventilador interior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "52",
    "category": "Refrigerante",
    "meaning": "Válvula electrónica de expansión interior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "53",
    "category": "Drenaje",
    "meaning": "Fallo de bomba de drenaje",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "57",
    "category": "Ventiladores",
    "meaning": "Mecanismo de compuerta",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "58",
    "category": "Ventiladores",
    "meaning": "Rejilla de admisión",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "5U",
    "category": "Tarjetas",
    "meaning": "Error general unidad interior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "62",
    "category": "Tarjetas",
    "meaning": "Placa exterior o su comunicación",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "63",
    "category": "Inverter",
    "meaning": "Fallo de inverter",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "64",
    "category": "Inverter",
    "meaning": "Filtro activo/circuito PFC",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "65",
    "category": "Inverter",
    "meaning": "Disparo de terminal L",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "6A",
    "category": "Comunicación",
    "meaning": "Comunicación con placa de display",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "71",
    "category": "Sensores",
    "meaning": "Sonda de temperatura de descarga exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "72",
    "category": "Sensores",
    "meaning": "Sonda térmica del compresor",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "73",
    "category": "Sensores",
    "meaning": "Sonda de líquido del intercambiador exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "74",
    "category": "Sensores",
    "meaning": "Sonda ambiente exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "75",
    "category": "Sensores",
    "meaning": "Sonda de succión de refrigerante",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "76",
    "category": "Sensores",
    "meaning": "Sonda de válvula de servicio",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "77",
    "category": "Sensores",
    "meaning": "Sonda del disipador exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "82",
    "category": "Sensores",
    "meaning": "Sondas entrada/salida de subenfriamiento",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "83",
    "category": "Sensores",
    "meaning": "Sonda línea de líquido exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "84",
    "category": "Sensores",
    "meaning": "Sensor de corriente exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "86",
    "category": "Sensores",
    "meaning": "Transductor o presostato de alta/baja",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "94",
    "category": "Electricidad",
    "meaning": "Disparo por corriente exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "95",
    "category": "Compresor",
    "meaning": "Detección de posición del rotor",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "97",
    "category": "Ventiladores",
    "meaning": "Motor exterior 1",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "98",
    "category": "Ventiladores",
    "meaning": "Motor exterior 2",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "99",
    "category": "Refrigerante",
    "meaning": "Válvula inversora",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "9A",
    "category": "Refrigerante",
    "meaning": "Bobina de válvula de expansión",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "9U",
    "category": "Tarjetas",
    "meaning": "Error general exterior",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "A1",
    "category": "Compresor",
    "meaning": "Descarga exterior fuera de temperatura normal",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "A3",
    "category": "Compresor",
    "meaning": "Temperatura de compresor anormal",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "A4",
    "category": "Refrigerante",
    "meaning": "Presión alta anormal",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "A5",
    "category": "Refrigerante",
    "meaning": "Presión baja anormal",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "J1",
    "category": "Instalación",
    "meaning": "Caja de distribución VRF",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "J2",
    "category": "Instalación",
    "meaning": "Caja de distribución multi de ocho vías",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "C0:15",
    "category": "Instalación",
    "meaning": "Unidad interior no compatible con controlador",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Fujitsu",
    "series": "Tabla general de autodiagnóstico · control cableado/LED (confirmar serie)",
    "code": "C0:12",
    "category": "Comunicación",
    "meaning": "Unidad interior sin comunicación con mando",
    "source": "https://webstore.uk.fujitsu-general.com/content/files/downloads/fujitsu%20error%20codes.pdf#page=1"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "P1",
    "category": "Sensores",
    "meaning": "Sonda de aire de entrada",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "P2",
    "category": "Sensores",
    "meaning": "Sonda TH2 de tubería",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "P9",
    "category": "Sensores",
    "meaning": "Sonda TH5 de tubería",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E6",
    "category": "Comunicación",
    "meaning": "Comunicación interior/exterior",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E7",
    "category": "Comunicación",
    "meaning": "Comunicación interior/exterior",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "P4",
    "category": "Drenaje",
    "meaning": "Sensor de drenaje o conector de flotador abierto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "P5",
    "category": "Drenaje",
    "meaning": "Bomba de condensado anómala",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "PA",
    "category": "Compresor",
    "meaning": "Detención forzada del compresor; consultar detalle del modelo",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "P6",
    "category": "Refrigerante",
    "meaning": "Protección de congelación o sobrecalentamiento",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "EE",
    "category": "Comunicación",
    "meaning": "Comunicación entre unidades defectuosa",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "P8",
    "category": "Sensores",
    "meaning": "Temperatura de tubería anómala",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E4",
    "category": "Comunicación",
    "meaning": "Recepción de señal del control remoto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "Pb",
    "category": "Ventiladores",
    "meaning": "Motor de ventilador interior",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "Fb",
    "category": "Tarjetas",
    "meaning": "Control o memoria de la unidad interior",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "PL",
    "category": "Refrigerante",
    "meaning": "Circuito refrigerante anómalo",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E0",
    "category": "Comunicación",
    "meaning": "Transmisión del mando remoto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E3",
    "category": "Comunicación",
    "meaning": "Transmisión del mando remoto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E1",
    "category": "Tarjetas",
    "meaning": "Placa del mando remoto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E2",
    "category": "Tarjetas",
    "meaning": "Placa del mando remoto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "E9",
    "category": "Comunicación",
    "meaning": "Transmisión exterior hacia interior",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "UP",
    "category": "Compresor",
    "meaning": "Sobrecorriente del compresor",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U3",
    "category": "Sensores",
    "meaning": "Termistores exteriores abiertos o en corto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U4",
    "category": "Sensores",
    "meaning": "Termistores exteriores abiertos o en corto",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "UF",
    "category": "Compresor",
    "meaning": "Sobrecorriente con compresor bloqueado",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U2",
    "category": "Compresor",
    "meaning": "Temperatura de descarga excesiva o carga insuficiente",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U1",
    "category": "Refrigerante",
    "meaning": "Presión alta o protección térmica",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "Ud",
    "category": "Refrigerante",
    "meaning": "Presión alta o protección térmica",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U5",
    "category": "Inverter",
    "meaning": "Temperatura del disipador anómala",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U8",
    "category": "Ventiladores",
    "meaning": "Protección del ventilador exterior",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U6",
    "category": "Inverter",
    "meaning": "Corriente del compresor o módulo de potencia",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U7",
    "category": "Refrigerante",
    "meaning": "Sobrecalentamiento anómalo por baja temperatura de descarga",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "U9",
    "category": "Electricidad",
    "meaning": "Tensión de alimentación o señal de sincronía anómala",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Mitsubishi Electric",
    "series": "Mr. Slim SLZ-M FA2 (cassette)",
    "code": "UH",
    "category": "Sensores",
    "meaning": "Sensor de corriente anómalo",
    "source": "https://confort.mitsubishielectric.fr/sites/default/files/imported/MRSLIM-SLZ-M-15-25-35-50-60-FA2-NOTICE-SAV-TCH067.pdf#page=17"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E101",
    "category": "Comunicación",
    "meaning": "Enlace indoor/outdoor",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E102",
    "category": "Comunicación",
    "meaning": "Enlace indoor/outdoor",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E121",
    "category": "Sensores",
    "meaning": "Sensor de temperatura ambiente interior",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E122",
    "category": "Sensores",
    "meaning": "Sonda de entrada al evaporador",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E154",
    "category": "Ventiladores",
    "meaning": "Ventilador de unidad interior",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E162",
    "category": "Tarjetas",
    "meaning": "EEPROM de unidad interior",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E163",
    "category": "Instalación",
    "meaning": "Configuración de opciones incorrecta",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E203",
    "category": "Comunicación",
    "meaning": "Comunicación entre inverter y control principal",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E221",
    "category": "Sensores",
    "meaning": "Termistor exterior ambiente",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E231",
    "category": "Sensores",
    "meaning": "Sonda de serpentín exterior",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E251",
    "category": "Sensores",
    "meaning": "Termistor de descarga",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E416",
    "category": "Compresor",
    "meaning": "Descarga del compresor demasiado caliente",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E440",
    "category": "Estado",
    "meaning": "Operación fuera de condiciones permitidas",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E441",
    "category": "Estado",
    "meaning": "Operación fuera de condiciones permitidas",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E458",
    "category": "Ventiladores",
    "meaning": "Ventilador exterior",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E461",
    "category": "Compresor",
    "meaning": "Arranque del compresor fallido",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E462",
    "category": "Inverter",
    "meaning": "Sobrecorriente del circuito PFC",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E464",
    "category": "Inverter",
    "meaning": "Protección de corriente IPM",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E465",
    "category": "Inverter",
    "meaning": "Límite de tensión del compresor",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E466",
    "category": "Inverter",
    "meaning": "Tensión de enlace DC fuera de rango",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E467",
    "category": "Compresor",
    "meaning": "Rotación del compresor anómala",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E468",
    "category": "Sensores",
    "meaning": "Detección de corriente",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E469",
    "category": "Sensores",
    "meaning": "Sensor de voltaje del bus DC",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E470",
    "category": "Tarjetas",
    "meaning": "EEPROM exterior",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E471",
    "category": "Tarjetas",
    "meaning": "Error de OTP",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E472",
    "category": "Electricidad",
    "meaning": "Detección de cruce por cero AC",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E474",
    "category": "Sensores",
    "meaning": "Sensor del disipador térmico",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E483",
    "category": "Inverter",
    "meaning": "Protección hardware del bus DC",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E484",
    "category": "Inverter",
    "meaning": "Sobrecarga PFC",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E485",
    "category": "Sensores",
    "meaning": "Detección de corriente de entrada",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E500",
    "category": "Inverter",
    "meaning": "Disipador de calor sobretemperatura",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E554",
    "category": "Refrigerante",
    "meaning": "Indicación de fuga de refrigerante",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Samsung",
    "series": "Aire acondicionado · tabla de soporte (confirmar modelo)",
    "code": "E556",
    "category": "Instalación",
    "meaning": "Capacidad de unidades no coincidente",
    "source": "https://www.samsung.com/mx/support/home-appliances/error-codes-in-air-conditioning/"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "E7",
    "category": "Comunicación",
    "meaning": "Pérdida de enlace entre interior y exterior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "E1",
    "category": "Sensores",
    "meaning": "Sensor de aire interior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "E2",
    "category": "Sensores",
    "meaning": "Sensor de serpentín interior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "E4",
    "category": "Tarjetas",
    "meaning": "Memoria EEPROM interior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "E14",
    "category": "Ventiladores",
    "meaning": "Motor interior defectuoso",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F12",
    "category": "Tarjetas",
    "meaning": "EEPROM exterior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F1",
    "category": "Inverter",
    "meaning": "Protección del IPM",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F22",
    "category": "Electricidad",
    "meaning": "Sobrecarga de entrada AC exterior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F3",
    "category": "Comunicación",
    "meaning": "Enlace entre IPM y tarjeta exterior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F19",
    "category": "Electricidad",
    "meaning": "Tensión excesiva o insuficiente",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F27",
    "category": "Compresor",
    "meaning": "Rotor bloqueado o se detiene",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F4",
    "category": "Compresor",
    "meaning": "Protección térmica de descarga",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F8",
    "category": "Ventiladores",
    "meaning": "Motor DC exterior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F21",
    "category": "Sensores",
    "meaning": "Sonda de desescarche",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F7",
    "category": "Sensores",
    "meaning": "Sonda de succión",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F6",
    "category": "Sensores",
    "meaning": "Sonda ambiente exterior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F25",
    "category": "Sensores",
    "meaning": "Sonda de descarga",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F11",
    "category": "Compresor",
    "meaning": "Compresor fuera de funcionamiento normal",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F28",
    "category": "Tarjetas",
    "meaning": "Error de control en bucle",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F2",
    "category": "Compresor",
    "meaning": "Sobrecarga de compresor",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F23",
    "category": "Compresor",
    "meaning": "Protección de sobrecarga de una fase",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Haier",
    "series": "Advanced Plus ductless",
    "code": "F36",
    "category": "Sensores",
    "meaning": "Sonda del serpentín exterior",
    "source": "https://www.haierappliances.com/content/downloads/ductless/Advanced-Plus-Series/Haier-Advanced_Plus_Service_Manual.pdf#page=92"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E1",
    "category": "Comunicación",
    "meaning": "Enlace entre placas de potencia, IPM, principal y display",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E2",
    "category": "Sensores",
    "meaning": "Sonda ambiente interior abierta o en corto",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E3",
    "category": "Sensores",
    "meaning": "Sonda evaporador abierta o en corto",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E4",
    "category": "Sensores",
    "meaning": "Sonda de descarga de aire interior o sobrecalentamiento de resistencia",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E5",
    "category": "Inverter",
    "meaning": "IPM en modo de protección",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E6",
    "category": "Sensores",
    "meaning": "Sonda ambiente exterior abierta o en corto",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E7",
    "category": "Sensores",
    "meaning": "Sonda condensador abierta o en corto",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "E8",
    "category": "Comunicación",
    "meaning": "Comunicación con termostato de pared",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "EC",
    "category": "Compresor",
    "meaning": "Compresor no logra arrancar",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "EH",
    "category": "Tarjetas",
    "meaning": "Error de EEPROM",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "EF",
    "category": "Instalación",
    "meaning": "Cable de potencia no permitido para PVH09",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "P1",
    "category": "Refrigerante",
    "meaning": "Sobrecarga durante frío o calor",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=48"
  },
  {
    "brand": "Friedrich",
    "series": "FreshAire PTAC PVH R32",
    "code": "P2",
    "category": "Inverter",
    "meaning": "Sobretemperatura o sobrecorriente del IPM",
    "source": "https://www.friedrich.com/hubfs/2024%20Literature%20PDFs/Service%20Manuals/94132000_00%20PTAC%20PVH%20R-32A%20%20Freshaire%20Service%20Manual.pdf?hsLang=en#page=49"
  }
];
