/*******************************************************************************
 * APAIT · Proyecto GEE · GRUPO A · Script A1  (basado en S2_1)
 * DATOS, NUBOSIDAD, ÍNDICES (NBR, dNBR) Y SERIE TEMPORAL
 *
 * Evento: incendio de Larouco–Quiroga (agosto de 2025). Empezó en Larouco
 *         (Ourense) y cruzó el Sil hasta Quiroga (Lugo).
 * Objetivo: ¿cuántas hectáreas quemó, con qué severidad y qué coberturas afectó?
 *
 * Este script justifica los DATOS (diapositiva 2): nº de imágenes, fechas,
 * nubosidad dentro del AOI, % de píxeles válidos y ausencia de humo en el post.
 ******************************************************************************/

// ===== 0. ZONA DE ESTUDIO Y PARÁMETROS ======================================
// >>> RELLENAR: polígono que engloba el área quemada (de Larouco hasta Quiroga,
//     a ambos lados del Sil). Ajustadlo para que NO entren otros incendios
//     grandes de agosto de 2025 cercanos (Ourense y León).
var aoi = ee.Geometry.Polygon([[
  [-7.234007659050463, 42.44871054024255],
  [-7.192122283073901, 42.30465293781188],
  [-7.093931975456713, 42.302621597687065],
  [-6.909910979362963, 42.34881836973518],
  [-6.879698577019213, 42.4613758402959],
  [-6.903731169792651, 42.56766322517846],
  [-7.050673308464526, 42.58182121776879],
  [-7.179762663933276, 42.53731384676328],
  [-7.234007659050463, 42.44871054024255]
]]);
// >>> RELLENAR: fechas en formato 'AAAA-MM-DD' (la fecha final no se incluye)
var PRE    = ['2025-07-01', '2025-08-12'];   // 1 jul – 11 ago 2025 (la fecha final no se incluye)
var POST   = ['2025-09-01', '2025-10-01'];   // septiembre de 2025: fuego extinguido (31 ago) y sin humo
var SERIE  = ['2024-08-01', '2026-11-28'];   // un año antes del incendio → hoy
var ESCALA = 20;   // m (resolución de B11 y B12)

Map.centerObject(aoi, 11);
Map.addLayer(ee.Image().paint(aoi, 0, 2), {palette: ['yellow']}, '0. AOI');

// ===== 1. DATOS: IMÁGENES DISPONIBLES Y NUBOSIDAD ============================
var S2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED');
var CS = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var BANDAS = ['B2', 'B3', 'B4', 'B8', 'B11', 'B12'];
var UMBRAL_CS = 0.60;   // Cloud Score+: cs_cdf ≥ 0.60 = píxel despejado

function coleccionS2(fechas) {
  return S2.filterBounds(aoi).filterDate(fechas[0], fechas[1])
    .linkCollection(CS, ['cs_cdf']);
}
var colPre  = coleccionS2(PRE);
var colPost = coleccionS2(POST);
print('1. Nº de imágenes PRE:',  colPre.size());
print('1. Nº de imágenes POST:', colPost.size());

// Para cada imagen: fecha, tesela, % de nubes de la escena y % despejado en el AOI
function resumen(col, periodo) {
  return ee.FeatureCollection(col.map(function (img) {
    var despejado = img.select('cs_cdf').gte(UMBRAL_CS).reduceRegion({
      reducer: ee.Reducer.mean(), geometry: aoi, scale: 100, maxPixels: 1e9
    }).get('cs_cdf');
    return ee.Feature(null, {
      periodo: periodo,
      fecha: img.date().format('YYYY-MM-dd'),
      tesela: img.get('MGRS_TILE'),
      nubes_escena: img.get('CLOUDY_PIXEL_PERCENTAGE'),
      despejado_aoi: ee.Number(despejado).multiply(100)
    });
  }));
}
var tablaDatos = resumen(colPre, 'pre').merge(resumen(colPost, 'post'));
print('1. Imágenes usadas (fecha, tesela, % nubes escena, % despejado AOI):', tablaDatos);
print(ui.Chart.feature.byFeature({
  features: tablaDatos, xProperty: 'fecha', yProperties: ['despejado_aoi', 'nubes_escena']
}).setChartType('ColumnChart').setOptions({
  title: '1. Sentinel-2 L2A: % despejado en el AOI y % de nubes de la escena',
  vAxis: {title: '%', viewWindow: {min: 0, max: 100}}, colors: ['1b7837', '999999']
}));

// ===== 2. COMPOSITES PRE Y POST (Sentinel-2 L2A + Cloud Score+) ==============
function mascaraS2(img) {
  return img.select(BANDAS).divide(10000)                 // reflectancia 0–1
    .updateMask(img.select('cs_cdf').gte(UMBRAL_CS))      // fuera nubes y sombras
    .set('system:time_start', img.get('system:time_start'));
}
function compositeS2(fechas) {
  return coleccionS2(fechas).map(mascaraS2).median().clip(aoi);
}
var pre  = compositeS2(PRE);
var post = compositeS2(POST);

// % del AOI con dato válido en cada composite (debe ser ~100 %)
function pctValido(img) {
  return ee.Number(img.select('B8').mask().reduceRegion({
    reducer: ee.Reducer.mean(), geometry: aoi, scale: 100, maxPixels: 1e9
  }).get('B8')).multiply(100);
}
print('2. % del AOI con dato válido PRE:',  pctValido(pre));
print('2. % del AOI con dato válido POST:', pctValido(post));

var visRGB  = {bands: ['B4', 'B3', 'B2'],  min: 0, max: 0.3};
var visSWIR = {bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4};
Map.addLayer(pre,  visRGB,  '2a. Composite PRE (color natural)', false);
Map.addLayer(post, visRGB,  '2b. Composite POST (color natural: comprobad que no hay humo)', false);
Map.addLayer(pre,  visSWIR, '2c. Composite PRE (SWIR)');
Map.addLayer(post, visSWIR, '2d. Composite POST (SWIR)');

// ===== 3. CÁLCULO DE ÍNDICES ================================================
function indices(img) {
  var ndvi = img.normalizedDifference(['B8', 'B4']).rename('NDVI');
  var nbr  = img.normalizedDifference(['B8', 'B12']).rename('NBR');   // NIR y SWIR2
  return img.addBands([ndvi, nbr]);
}
var preI  = indices(pre);
var postI = indices(post);

var visNDVI = {bands: ['NDVI'], min: -0.2, max: 0.9, palette: ['8c510a', 'f6e8c3', '1b7837']};
var visNBR  = {bands: ['NBR'],  min: -0.5, max: 0.8, palette: ['000000', 'e66101', 'ffffff', '1b7837']};
Map.addLayer(preI,  visNDVI, '3a. NDVI pre',  false);
Map.addLayer(postI, visNDVI, '3b. NDVI post', false);
Map.addLayer(preI,  visNBR,  '3c. NBR pre',   false);
Map.addLayer(postI, visNBR,  '3d. NBR post',  false);

// ===== 4. IMÁGENES DIFERENCIA ===============================================
// dNBR es el índice elegido: el NBR combina NIR (cae al morir la vegetación) y
// SWIR2 (sube con el suelo y la ceniza), así que es más sensible al quemado que NDVI.
var dNBR  = preI.select('NBR').subtract(postI.select('NBR')).rename('dNBR');
var dNDVI = preI.select('NDVI').subtract(postI.select('NDVI')).rename('dNDVI');
var visDif = {min: -0.2, max: 0.8, palette: ['1a9850', 'ffffbf', 'fdae61', 'd73027', '7b3294']};
Map.addLayer(dNDVI, visDif, '4a. dNDVI (pre − post)', false);
Map.addLayer(dNBR,  visDif, '4b. dNBR (pre − post)');

print('4. Estadísticos de dNBR en el AOI:', dNBR.reduceRegion({
  reducer: ee.Reducer.mean().combine(ee.Reducer.minMax(), '', true),
  geometry: aoi, scale: ESCALA, maxPixels: 1e10
}));

// ===== 5. PUNTOS PARA LA SERIE TEMPORAL =====================================
// Uno con quemado alto (dNBR > 0.44) y otro sin cambio con vegetación densa
var quemadoAlto = dNBR.gt(0.44);
var sinCambio   = dNBR.abs().lt(0.05).and(preI.select('NDVI').gt(0.5));
var claseMuestra = ee.Image(0).where(quemadoAlto, 1).rename('clase').toInt()
  .updateMask(quemadoAlto.or(sinCambio));

var puntos = claseMuestra.stratifiedSample({
  numPoints: 1, classBand: 'clase', region: aoi, scale: ESCALA,
  seed: 3, geometries: true
}).map(function (f) {
  return f.set('etiqueta', ee.Algorithms.If(
    ee.Number(f.get('clase')).eq(1), 'quemado', 'no quemado'));
});
print('5. Puntos de la serie:', puntos);
Map.addLayer(puntos.filter(ee.Filter.eq('clase', 1)), {color: 'ff0000'}, '5a. Punto quemado');
Map.addLayer(puntos.filter(ee.Filter.eq('clase', 0)), {color: '00ff00'}, '5b. Punto no quemado');

// ===== 6. SERIE TEMPORAL DE NBR (análisis multitemporal) =====================
var serie = coleccionS2(SERIE)
  .map(mascaraS2)
  .map(function (img) {
    return img.normalizedDifference(['B8', 'B12']).rename('NBR')
      .set('system:time_start', img.get('system:time_start'));
  });
print('6. Nº de imágenes en la serie:', serie.size());

print(ui.Chart.image.seriesByRegion({
  imageCollection: serie, regions: puntos, reducer: ee.Reducer.mean(),
  band: 'NBR', scale: ESCALA, seriesProperty: 'etiqueta'
}).setOptions({
  title: '6. NBR antes y después del incendio de Larouco–Quiroga (Sentinel-2 L2A)',
  vAxis: {title: 'NBR'}, lineWidth: 1, pointSize: 3,
  series: {0: {color: 'red'}, 1: {color: 'green'}}
}));

// ===== 7. SERIE AL HACER CLIC EN EL MAPA ====================================
var panel = ui.Panel({style: {width: '420px', position: 'bottom-right'}});
panel.add(ui.Label('7. Haz clic en el mapa para ver la serie de NBR de ese punto'));
Map.add(panel);

Map.onClick(function (c) {
  var p = ee.Geometry.Point([c.lon, c.lat]);
  Map.addLayer(p, {color: 'ff00ff'}, '7. Punto consultado');
  panel.widgets().reset([ui.Chart.image.series({
    imageCollection: serie, region: p, reducer: ee.Reducer.mean(), scale: ESCALA
  }).setOptions({
    title: 'NBR en ' + c.lon.toFixed(4) + ', ' + c.lat.toFixed(4),
    lineWidth: 1, pointSize: 3, legend: {position: 'none'}
  })]);
});
