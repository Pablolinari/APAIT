/*******************************************************************************
 * APAIT · Proyecto GEE · GRUPO A · Script A6  (basado en S3_4)
 * MAPA FINAL, PANEL DE RESULTADOS Y EXPORTACIÓN
 *
 * Evento: incendio de Larouco–Quiroga (Ourense y Lugo), agosto de 2025.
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
var CRS = 'EPSG:25829';                      // ETRS89 / UTM 29N (Galicia)

Map.centerObject(aoi, 11);

// ===== 1. RESULTADO DE LOS SCRIPTS A1–A3 =====================================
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

// ===== 2. MAPA LIMPIO PARA PRESENTAR ========================================
Map.setOptions('SATELLITE');
Map.addLayer(post, {bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4}, '2a. Composite POST (SWIR)', false);
Map.addLayer(severidad.selfMask(), {min: 0, max: 4, palette: PALETA_SEV}, '2b. Severidad');

// Límite provincial (el Sil separa Ourense y Lugo)
var provincias = ee.FeatureCollection('FAO/GAUL/2015/level2').filterBounds(aoi);
Map.addLayer(ee.Image().paint(provincias, 0, 2).clip(aoi), {palette: ['ffffff']}, '2c. Límite provincial');

// ===== 3. PERÍMETRO VECTORIAL ===============================================
var perimetro = afectado.selfMask().toInt().reduceToVectors({
  geometry: aoi, scale: ESCALA, geometryType: 'polygon',
  eightConnected: true, labelProperty: 'afectado', maxPixels: 1e10, tileScale: 4
});
print('3. Nº de polígonos del perímetro:', perimetro.size());
Map.addLayer(perimetro.style({color: '000000', fillColor: '00000000', width: 1}), {}, '3. Perímetro');
Map.addLayer(ee.Image().paint(aoi, 0, 2), {palette: ['ffff00']}, '3b. AOI', false);

// ===== 4. LEYENDA ===========================================================
var leyenda = ui.Panel({style: {position: 'bottom-left', padding: '8px 12px'}});
leyenda.add(ui.Label('Severidad (dNBR, USGS)', {fontWeight: 'bold', margin: '0 0 6px 0'}));
NOMBRES_SEV.slice(1).forEach(function (nombre, i) {
  leyenda.add(ui.Panel([
    ui.Label('', {backgroundColor: '#' + PALETA_SEV[i + 1], padding: '8px', margin: '0 6px 4px 0'}),
    ui.Label(nombre, {margin: '0 0 4px 0'})
  ], ui.Panel.Layout.flow('horizontal')));
});
leyenda.add(ui.Panel([
  ui.Label('', {border: '2px solid black', padding: '6px', margin: '0 6px 4px 0'}),
  ui.Label('Perímetro', {margin: '0 0 4px 0'})
], ui.Panel.Layout.flow('horizontal')));
leyenda.add(ui.Panel([
  ui.Label('', {border: '2px solid white', backgroundColor: '#888888', padding: '6px', margin: '0 6px 4px 0'}),
  ui.Label('Límite provincial', {margin: '0 0 4px 0'})
], ui.Panel.Layout.flow('horizontal')));
leyenda.add(ui.Label('Sentinel-2 L2A · 20 m', {fontSize: '11px', color: '555555'}));
Map.add(leyenda);

// ===== 5. PANEL LATERAL CON TÍTULO, DATOS, CIFRAS Y GRÁFICOS =================
var HA = ee.Image.pixelArea().divide(1e4);
var panel = ui.Panel({style: {width: '340px', padding: '10px'}});
panel.add(ui.Label('Incendio de Larouco–Quiroga (agosto de 2025)',
  {fontSize: '18px', fontWeight: 'bold'}));
panel.add(ui.Label('Sentinel-2 L2A · pre ' + PRE.join(' a ') + ' · post ' + POST.join(' a ')));
panel.add(ui.Label('Método: dNBR, umbral de Otsu, limpieza morfológica y máscaras de agua, ' +
  'cobertura y sombra del relieve.', {fontSize: '12px', color: '555555'}));

var etiquetaArea = ui.Label('Calculando superficie...', {fontSize: '16px', color: 'a50026'});
panel.add(etiquetaArea);

afectado.multiply(HA).rename('ha').reduceRegion({
  reducer: ee.Reducer.sum(), geometry: aoi, scale: ESCALA, maxPixels: 1e10, tileScale: 4
}).get('ha').evaluate(function (v, error) {
  etiquetaArea.setValue(error ? 'Error: ' + error
    : 'Superficie quemada: ' + Math.round(v).toLocaleString('es-ES') + ' ha (' +
      (v / 100).toFixed(1) + ' km²)');
});

// Hectáreas por clase de severidad
var grupos = ee.List(HA.addBands(severidad.selfMask()).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'clase'}),
  geometry: aoi, scale: ESCALA, maxPixels: 1e10, tileScale: 4
}).get('groups'));
var haSev = ee.FeatureCollection(grupos.map(function (g) {
  g = ee.Dictionary(g);
  return ee.Feature(null, {
    clase: ee.List(NOMBRES_SEV).get(ee.Number(g.get('clase'))),
    ha: ee.Number(g.get('sum')).round()
  });
}));
panel.add(ui.Chart.feature.byFeature({features: haSev, xProperty: 'clase', yProperties: ['ha']})
  .setChartType('ColumnChart')
  .setOptions({title: 'Hectáreas por severidad', legend: {position: 'none'}, colors: ['f46d43']}));

// Hectáreas por provincia
var haProv = afectado.multiply(HA).rename('ha').reduceRegions({
  collection: provincias, reducer: ee.Reducer.sum(), scale: ESCALA, tileScale: 4
}).map(function (f) { return f.set('ha', ee.Number(f.get('sum')).round()); });
panel.add(ui.Chart.feature.byFeature({features: haProv, xProperty: 'ADM2_NAME', yProperties: ['ha']})
  .setChartType('PieChart')
  .setOptions({title: 'Hectáreas por provincia', colors: ['a50026', 'fdae61', '999999']}));

panel.add(ui.Label('APAIT · Grupo A · Grado en Ingeniería Informática', {fontSize: '11px', color: '888888'}));
ui.root.insert(0, panel);

// ===== 6. EXPORTACIONES =====================================================
// 6a. Ráster de clases de severidad (GeoTIFF, 1 byte por píxel)
Export.image.toDrive({
  image: severidad, description: 'A_severidad_larouco', folder: 'APAIT',
  region: aoi, scale: ESCALA, crs: CRS, maxPixels: 1e10
});

// 6b. dNBR continuo (GeoTIFF en coma flotante)
Export.image.toDrive({
  image: dNBR.toFloat(), description: 'A_dNBR_larouco', folder: 'APAIT',
  region: aoi, scale: ESCALA, crs: CRS, maxPixels: 1e10
});

// 6c. Perímetro (Shapefile)
Export.table.toDrive({
  collection: perimetro, description: 'A_perimetro_larouco', folder: 'APAIT', fileFormat: 'SHP'
});

// 6d. Tablas de hectáreas por severidad y por provincia (CSV)
Export.table.toDrive({
  collection: haSev, description: 'A_ha_severidad_larouco', folder: 'APAIT',
  fileFormat: 'CSV', selectors: ['clase', 'ha']
});
Export.table.toDrive({
  collection: haProv, description: 'A_ha_provincia_larouco', folder: 'APAIT',
  fileFormat: 'CSV', selectors: ['ADM2_NAME', 'ha']
});

// 6e. Composite post en color SWIR, como imagen RGB de 8 bits para figuras
Export.image.toDrive({
  image: post.visualize({bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4}),
  description: 'A_composite_post_rgb', folder: 'APAIT',
  region: aoi, scale: ESCALA, crs: CRS, maxPixels: 1e10
});

print('6. Exportaciones preparadas: abrid la pestaña Tasks y pulsad Run en cada una.');
