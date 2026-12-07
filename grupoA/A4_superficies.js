/*******************************************************************************
 * APAIT · Proyecto GEE · GRUPO A · Script A4  (basado en S3_1)
 * SUPERFICIE QUEMADA: TOTAL, POR SEVERIDAD, POR COBERTURA Y POR PROVINCIA
 *
 * Evento: incendio de Larouco–Quiroga (Ourense y Lugo), agosto de 2025.
 * Qué mide: superficie quemada total, por clase de severidad, por cobertura
 * (WorldCover) y por provincia (Ourense frente a Lugo).
 * La superficie se calcula sumando el área real de cada píxel (pixelArea),
 * nunca contando píxeles, y siempre con una escala explícita.
 ******************************************************************************/

// ===== 0. ZONA DE ESTUDIO Y PARÁMETROS ======================================
// >>> RELLENAR: el MISMO polígono y las MISMAS fechas que en A1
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
var PRE    = ['2025-07-01', '2025-08-12'];   // 1 jul – 11 ago 2025 (la fecha final no se incluye)
var POST   = ['2025-09-01', '2025-10-01'];   // septiembre de 2025: fuego extinguido (31 ago) y sin humo
var ESCALA = 20;                             // m
var MIN_PIXELES   = 25;                      // 25 píxeles de 20 m = 1 ha
var UMBRAL_SOMBRA = 60;                      // ver A3
var DNBR_SOMBRA   = 0.27;                    // ver A3

Map.centerObject(aoi, 11);
Map.addLayer(ee.Image().paint(aoi, 0, 2), {palette: ['yellow']}, '0. AOI');

// ===== 1. RESULTADO DE LOS SCRIPTS A1–A3 =====================================
// Composites → dNBR → umbral de Otsu → limpieza → máscaras (agua, cobertura, sombra).
// Es la misma cadena de A2 y A3, condensada.
var S2 = ee.ImageCollection('COPERNICUS/S2_SR_HARMONIZED');
var CS = ee.ImageCollection('GOOGLE/CLOUD_SCORE_PLUS/V1/S2_HARMONIZED');
var BANDAS = ['B2', 'B3', 'B4', 'B8', 'B11', 'B12'];

function mascaraS2(img) {
  return img.select(BANDAS).divide(10000)
    .updateMask(img.select('cs_cdf').gte(0.60))
    .set('system:time_start', img.get('system:time_start'));
}
function coleccionS2(fechas) {
  return S2.filterBounds(aoi).filterDate(fechas[0], fechas[1]);
}
function compositeS2(fechas) {
  return coleccionS2(fechas).linkCollection(CS, ['cs_cdf']).map(mascaraS2).median().clip(aoi);
}
function otsu(histograma) {
  histograma = ee.Dictionary(histograma);
  var cuentas = ee.Array(histograma.get('histogram'));
  var medias  = ee.Array(histograma.get('bucketMeans'));
  var n       = medias.length().get([0]);
  var total   = cuentas.reduce(ee.Reducer.sum(), [0]).get([0]);
  var suma    = medias.multiply(cuentas).reduce(ee.Reducer.sum(), [0]).get([0]);
  var media   = suma.divide(total);
  var varEntre = ee.List.sequence(1, n.subtract(1)).map(function (i) {
    var cA = cuentas.slice(0, 0, i);
    var nA = cA.reduce(ee.Reducer.sum(), [0]).get([0]);
    var mA = medias.slice(0, 0, i).multiply(cA)
      .reduce(ee.Reducer.sum(), [0]).get([0]).divide(nA);
    var nB = total.subtract(nA);
    var mB = suma.subtract(nA.multiply(mA)).divide(nB);
    return nA.multiply(mA.subtract(media).pow(2))
      .add(nB.multiply(mB.subtract(media).pow(2)));
  });
  return medias.slice(0, 0, n.subtract(1)).sort(varEntre).get([-1]);
}

var pre  = compositeS2(PRE);
var post = compositeS2(POST);
var dNBR = pre.normalizedDifference(['B8', 'B12'])
  .subtract(post.normalizedDifference(['B8', 'B12'])).rename('dNBR');
var umbral = ee.Number(otsu(dNBR.reduceRegion({
  reducer: ee.Reducer.histogram(255, 0.01),
  geometry: aoi, scale: ESCALA, maxPixels: 1e10, bestEffort: true
}).get('dNBR')));

var moda = dNBR.gt(umbral).unmask(0).clip(aoi)
  .focalMode({radius: 1, kernelType: 'square', units: 'pixels'});
var tam = moda.selfMask().connectedPixelCount({maxSize: 100, eightConnected: true});
var limpia = moda.updateMask(tam.gte(MIN_PIXELES)).unmask(0);

var aguaPerm = ee.Image('JRC/GSW1_4/GlobalSurfaceWater').select('occurrence').gt(80).unmask(0);
var wc = ee.ImageCollection('ESA/WorldCover/v200').first().select('Map').clip(aoi);
var combustible = wc.eq(10).or(wc.eq(20)).or(wc.eq(30)).or(wc.eq(40));

var colPost   = coleccionS2(POST);
var azimut    = ee.Number(colPost.aggregate_mean('MEAN_SOLAR_AZIMUTH_ANGLE'));
var elevacion = ee.Number(90).subtract(colPost.aggregate_mean('MEAN_SOLAR_ZENITH_ANGLE'));
var sombreado = ee.Terrain.hillshade(ee.Image('USGS/SRTMGL1_003'), azimut, elevacion);
var sombraFalsa = sombreado.lt(UMBRAL_SOMBRA).and(dNBR.lt(DNBR_SOMBRA)).unmask(0);

// Máscara final 0/1 (1 = quemado) y clases de severidad USGS
var afectado = limpia.and(aguaPerm.not()).and(combustible).and(sombraFalsa.not())
  .rename('afectado').clip(aoi);
var severidad = ee.Image(0)
  .where(dNBR.gte(0.10), 1).where(dNBR.gte(0.27), 2)
  .where(dNBR.gte(0.44), 3).where(dNBR.gte(0.66), 4)
  .updateMask(afectado).unmask(0).rename('severidad').toByte().clip(aoi);

var PALETA_SEV  = ['ffffff', 'fee08b', 'fdae61', 'f46d43', 'a50026'];
var NOMBRES_SEV = ['Sin afectar', 'Baja', 'Moderada-baja', 'Moderada-alta', 'Alta'];
print('1. Umbral de Otsu (dNBR):', umbral);
Map.addLayer(post, {bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4}, '1a. Composite POST (SWIR)', false);
Map.addLayer(dNBR, {min: -0.2, max: 0.8,
  palette: ['1a9850', 'ffffbf', 'fdae61', 'd73027', '7b3294']}, '1b. dNBR', false);
Map.addLayer(afectado.selfMask(), {palette: ['a50026']}, '1c. Quemado (resultado de A3)');

// ===== 2. QUÉ SE SUMA: EL ÁREA DE CADA PÍXEL ================================
print('2. Área media de un píxel a ' + ESCALA + ' m (m²):', ee.Image.pixelArea().reduceRegion({
  reducer: ee.Reducer.mean(), geometry: aoi, scale: ESCALA, maxPixels: 1e10
}).get('area'));

// Imagen de hectáreas por píxel: se multiplica por cualquier máscara 0/1
var HA = ee.Image.pixelArea().divide(1e4).rename('ha');

// ===== 3. SUPERFICIE TOTAL ==================================================
var haTotal = ee.Number(afectado.multiply(HA).rename('ha').reduceRegion({
  reducer: ee.Reducer.sum(), geometry: aoi, scale: ESCALA, maxPixels: 1e10, tileScale: 4
}).get('ha'));
print('3. SUPERFICIE QUEMADA TOTAL (ha):', haTotal.round());
print('3. SUPERFICIE QUEMADA TOTAL (km²):', haTotal.divide(100));

// La escala importa: la misma máscara medida a otras escalas
[20, 60, 200].forEach(function (s) {
  print('3. Superficie a ' + s + ' m (ha):', afectado.multiply(HA).rename('ha').reduceRegion({
    reducer: ee.Reducer.sum(), geometry: aoi, scale: s, maxPixels: 1e10, tileScale: 4
  }).get('ha'));
});

// ===== 4. FUNCIÓN DE SUPERFICIE POR CLASE (reductor agrupado) ================
// Devuelve una FeatureCollection {clase, nombre, ha, pct} lista para tabla y gráfico
function areaPorClase(imgClases, banda, nombres) {
  var grupos = HA.addBands(imgClases.select(banda)).reduceRegion({
    reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'clase'}),
    geometry: aoi, scale: ESCALA, maxPixels: 1e10, tileScale: 4
  }).get('groups');
  return ee.FeatureCollection(ee.List(grupos).map(function (g) {
    g = ee.Dictionary(g);
    var clase = ee.Number(g.get('clase'));
    return ee.Feature(null, {
      clase: clase,
      nombre: ee.Dictionary(nombres).get(clase.format('%d'), clase.format('%d')),
      ha: ee.Number(g.get('sum')).round(),
      pct: ee.Number(g.get('sum')).divide(haTotal).multiply(100)
    });
  }));
}

// ===== 5. POR CLASE DE SEVERIDAD ============================================
Map.addLayer(severidad.selfMask(), {min: 0, max: 4, palette: PALETA_SEV}, '5. Severidad');
var nombresSev = {'1': 'Baja', '2': 'Moderada-baja', '3': 'Moderada-alta', '4': 'Alta'};
var haSev = areaPorClase(severidad.selfMask(), 'severidad', nombresSev);
print('5. Hectáreas por severidad:', haSev);
print(ui.Chart.feature.byFeature({features: haSev, xProperty: 'nombre', yProperties: ['ha']})
  .setChartType('ColumnChart')
  .setOptions({title: '5. Hectáreas por clase de severidad (dNBR, USGS)', legend: {position: 'none'},
               colors: ['f46d43'], vAxis: {title: 'ha'}}));

// ===== 6. POR COBERTURA DEL SUELO (antes del incendio) =======================
var nombresWC = {
  '10': 'Árboles', '20': 'Matorral', '30': 'Pastizal', '40': 'Cultivos', '50': 'Urbano',
  '60': 'Suelo desnudo', '70': 'Nieve', '80': 'Agua', '90': 'Humedal', '95': 'Manglar', '100': 'Musgo'
};
var wcAfectado = wc.updateMask(afectado);
Map.addLayer(wcAfectado, {}, '6. Cobertura del área quemada (WorldCover)', false);
var haWC = areaPorClase(wcAfectado, 'Map', nombresWC);
print('6. Hectáreas por cobertura:', haWC);
print(ui.Chart.feature.byFeature({features: haWC, xProperty: 'nombre', yProperties: ['ha']})
  .setChartType('PieChart')
  .setOptions({title: '6. Superficie quemada por cobertura del suelo (WorldCover 2021)'}));

// ===== 7. COBERTURA × SEVERIDAD ==============================================
// Una banda de hectáreas por clase de severidad: sirve para cruzar con cualquier
// otra variable (cobertura aquí, provincia en el apartado 8)
var CLASES = ['Baja', 'Moderada-baja', 'Moderada-alta', 'Alta'];
var haPorSev = ee.Image.cat(CLASES.map(function (nombre, i) {
  return HA.multiply(severidad.eq(i + 1)).rename(nombre);
}));

var cruce = ee.List(haPorSev.addBands(wcAfectado).reduceRegion({
  reducer: ee.Reducer.sum().repeat(4).group({groupField: 4, groupName: 'clase'}),
  geometry: aoi, scale: ESCALA, maxPixels: 1e10, tileScale: 4
}).get('groups'));
var tablaCruce = ee.FeatureCollection(cruce.map(function (g) {
  g = ee.Dictionary(g);
  var sumas = ee.List(g.get('sum'));
  var clase = ee.Number(g.get('clase'));
  return ee.Feature(null, ee.Dictionary.fromLists(CLASES, sumas.map(function (v) {
    return ee.Number(v).round();
  })).set('nombre', ee.Dictionary(nombresWC).get(clase.format('%d'), clase.format('%d'))));
}));
print('7. Hectáreas por cobertura y severidad:', tablaCruce);
print(ui.Chart.feature.byFeature({features: tablaCruce, xProperty: 'nombre', yProperties: CLASES})
  .setChartType('ColumnChart')
  .setOptions({title: '7. Superficie quemada por cobertura y severidad (ha)', isStacked: true,
               colors: PALETA_SEV.slice(1), vAxis: {title: 'ha'}}));

// ===== 8. POR PROVINCIA: OURENSE FRENTE A LUGO (FAO GAUL) =====================
// En España, GAUL nivel 2 = provincias. El Sil hace de límite entre Ourense y Lugo.
var provincias = ee.FeatureCollection('FAO/GAUL/2015/level2').filterBounds(aoi);
var porProvincia = haPorSev.addBands(afectado.multiply(HA).rename('Total'))
  .reduceRegions({collection: provincias, reducer: ee.Reducer.sum(), scale: ESCALA, tileScale: 4})
  .map(function (f) {
    return f.set('pct', ee.Number(f.get('Total')).divide(haTotal).multiply(100));
  });
print('8. Hectáreas por provincia (total, % y por severidad):',
  porProvincia.select(['ADM2_NAME', 'Total', 'pct'].concat(CLASES), null, false));
print(ui.Chart.feature.byFeature({features: porProvincia, xProperty: 'ADM2_NAME', yProperties: CLASES})
  .setChartType('ColumnChart')
  .setOptions({title: '8. Superficie quemada por provincia y severidad (ha)', isStacked: true,
               colors: PALETA_SEV.slice(1), vAxis: {title: 'ha'}}));
Map.addLayer(ee.Image().paint(provincias, 0, 2).clip(aoi), {palette: ['000000']}, '8. Límite provincial');

// ===== 9. POR CELDAS DE UNA MALLA (distribución espacial) ===================
// Malla de 1 km en ETRS89 / UTM 29N (Galicia)
var malla = aoi.coveringGrid(ee.Projection('EPSG:25829'), 1000);
var porCelda = afectado.multiply(HA).rename('ha').reduceRegions({
  collection: malla, reducer: ee.Reducer.sum(), scale: ESCALA, tileScale: 4
});
Map.addLayer(ee.Image().float().paint(porCelda, 'sum').clip(aoi),
  {min: 0, max: 100, palette: ['fff5f0', 'fcbba1', 'fb6a4a', 'cb181d', '67000d']},
  '9. Hectáreas quemadas por celda de 1 km', false);

// ===== 10. EXPORTAR LAS TABLAS ==============================================
Export.table.toDrive({collection: haSev, description: 'A_ha_por_severidad',
  folder: 'APAIT', fileFormat: 'CSV', selectors: ['nombre', 'ha', 'pct']});
Export.table.toDrive({collection: haWC, description: 'A_ha_por_cobertura',
  folder: 'APAIT', fileFormat: 'CSV', selectors: ['nombre', 'ha', 'pct']});
Export.table.toDrive({collection: tablaCruce, description: 'A_ha_cobertura_x_severidad',
  folder: 'APAIT', fileFormat: 'CSV', selectors: ['nombre'].concat(CLASES)});
Export.table.toDrive({collection: porProvincia, description: 'A_ha_por_provincia',
  folder: 'APAIT', fileFormat: 'CSV', selectors: ['ADM2_NAME', 'Total', 'pct'].concat(CLASES)});
