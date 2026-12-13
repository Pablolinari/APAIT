// ===== PUNTOS DE VALIDACIÓN FOTOINTERPRETADOS (longitud, latitud) ============
function puntosDesde(coordenadas) {
  return ee.FeatureCollection(coordenadas.map(function (c, i) {
    return ee.Feature(ee.Geometry.Point(c), {'system:index': String(i)});
  }));
}
var puntosAfectado = puntosDesde([      // 76 puntos quemados
  [-7.104003222194009, 42.52568426036708],
  [-7.095763476100259, 42.50645177440785],
  [-7.108123095240884, 42.50695796829021],
  [-7.057997973170571, 42.49227668157882],
  [-7.084777147975259, 42.48468156000822],
  [-7.071730883326821, 42.46746253700815],
  [-7.044265063014321, 42.474046840540424],
  [-7.040831835475259, 42.49632703600379],
  [-7.000319750514321, 42.48468156000822],
  [-6.987960131373696, 42.50645177440785],
  [-7.040145189967446, 42.530238455880024],
  [-7.057997973170571, 42.46442339407646],
  [-7.027098925319009, 42.44770547070005],
  [-7.044265063014321, 42.447198797291826],
  [-7.077910692897134, 42.423887390538106],
  [-7.104003222194009, 42.41679089345044],
  [-7.148635180201821, 42.42996946306623],
  [-7.150008471217446, 42.42135301949282],
  [-7.145201952662759, 42.40969359320547],
  [-7.152068407740884, 42.39651076198643],
  [-6.974913866725259, 42.461890662261965],
  [-6.954314501490884, 42.47100801728494],
  [-6.979033739772134, 42.45226534695692],
  [-6.962554247584634, 42.51303197516369],
  [-6.965987475123696, 42.4948081838349],
  [-6.959121020045571, 42.49531447198994],
  [-6.986586840358071, 42.49227668157882],
  [-7.105376513209634, 42.47961763330051],
  [-7.105376513209634, 42.461890662261965],
  [-7.140395434108071, 42.48113685434784],
  [-7.108123095240884, 42.50037712810846],
  [-6.999633105006509, 42.520117570504034],
  [-7.085463793483071, 42.35542341652527],
  [-7.065551073756509, 42.376224074557584],
  [-7.022292406764321, 42.37165866643554],
  [-6.998946459498696, 42.402088451704685],
  [-7.010619433131509, 42.366078272488956],
  [-6.974913866725259, 42.3569456494246],
  [-7.002379687037759, 42.376224074557584],
  [-7.077224047389321, 42.35593083158867],
  [-7.068297655787759, 42.367092926444144],
  [-7.068984301295571, 42.3508564965934],
  [-7.161681444850259, 42.357453052197116],
  [-7.185027392115884, 42.375209568099685],
  [-7.171981127467446, 42.36557093936576],
  [-7.111556322779946, 42.332077894928304],
  [-7.112242968287759, 42.3483191754624],
  [-7.112242968287759, 42.3483191754624],
  [-7.130782396998696, 42.36658560151509],
  [-6.950881273951821, 42.383325160872175],
  [-6.967360766139321, 42.39955319965911],
  [-6.924788744654946, 42.46999504341222],
  [-6.940581591334634, 42.469488550328215],
  [-7.061431200709634, 42.46037097399341],
  [-7.105376513209634, 42.45581168788014],
  [-7.130095751490884, 42.42135301949282],
  [-7.136962206569009, 42.45175871043219],
  [-7.199446947779946, 42.449225466335825],
  [-7.176101000514321, 42.48214964788657],
  [-7.124602587428384, 42.51455038465583],
  [-7.149321825709634, 42.51201968167411],
  [-7.066924364772134, 42.52315400827927],
  [-7.023665697779946, 42.53529828369467],
  [-7.018172533717446, 42.47809837536627],
  [-7.018172533717446, 42.49025140599725],
  [-7.027785570826821, 42.470501532397776],
  [-7.040831835475259, 42.46847555186499],
  [-6.998259813990884, 42.465436458113835],
  [-7.009932787623696, 42.47100801728494],
  [-7.078597338404946, 42.4532786077118],
  [-7.093703539576821, 42.43655770906076],
  [-6.970107348170571, 42.488732406274956],
  [-7.093703539576821, 42.474046840540424],
  [-7.100569994654946, 42.32903218780591],
  [-7.104689867701821, 42.316847884559444],
  [-7.101943285670571, 42.31786333328596]
]);
var puntosNoAfectado = puntosDesde([    // 61 puntos no quemados
  [-7.117049486842446, 42.39651076198643],
  [-7.102629931178384, 42.38383235059366],
  [-7.040145189967446, 42.417297812735114],
  [-7.043578417506509, 42.40462360131149],
  [-7.005126269069009, 42.438584722343236],
  [-7.027098925319009, 42.41222843549103],
  [-6.972853930201821, 42.431489888995685],
  [-7.003066332545571, 42.42794217112288],
  [-6.975600512233071, 42.42135301949282],
  [-6.984526903834634, 42.37723856462665],
  [-6.981093676295571, 42.39549658331562],
  [-6.946074755397134, 42.450238776268904],
  [-6.953627855983071, 42.43807797516963],
  [-6.919295580592446, 42.4542918520738],
  [-6.941954882350259, 42.42692850056386],
  [-6.893203051295571, 42.42287365441345],
  [-6.893203051295571, 42.43807797516963],
  [-6.915175707545571, 42.422366780204385],
  [-6.934401781764321, 42.36506360214547],
  [-7.028472216334634, 42.3417216611932],
  [-7.177474291529946, 42.32395568154226],
  [-7.118422777858071, 42.320909581150715],
  [-7.064864428248696, 42.341214131418084],
  [-7.167861254420571, 42.313801440066],
  [-7.214553148951821, 42.4355441778315],
  [-7.195327074733071, 42.35948262231751],
  [-6.933028490748696, 42.56615435623264],
  [-6.919295580592446, 42.52669633250841],
  [-6.976973803248696, 42.56413147455489],
  [-6.950881273951821, 42.54794605980052],
  [-7.086837084498696, 42.56716577247384],
  [-7.180220873561196, 42.51455038465583],
  [-7.203566820826821, 42.49126405198541],
  [-7.044265063014321, 42.571211273452974],
  [-7.005812914576821, 42.55199280703895],
  [-6.909682543483071, 42.508476525344],
  [-6.908309252467446, 42.39803199926151],
  [-6.928908617701821, 42.409186612455386],
  [-6.956374438014321, 42.34527425490945],
  [-7.012679369654946, 42.3371537457347],
  [-7.071730883326821, 42.40817263866231],
  [-7.048384936061196, 42.334108284410796],
  [-7.141768725123696, 42.31887876562669],
  [-7.155501635279946, 42.3442592486173],
  [-7.182967455592446, 42.31177039514264],
  [-7.055251391139321, 42.31989418158164],
  [-7.081343920436196, 42.32903218780591],
  [-7.132155688014321, 42.31075484810278],
  [-6.985213549342446, 42.3442592486173],
  [-6.934401781764321, 42.539851778243076],
  [-6.971480639186196, 42.560085514419306],
  [-6.968734057154946, 42.554016082271716],
  [-6.931655199733071, 42.35440857410771],
  [-6.904189379420571, 42.388904022455],
  [-6.911055834498696, 42.3858610685063],
  [-6.978347094264321, 42.339183971350195],
  [-7.089583666529946, 42.55199280703895],
  [-7.088210375514321, 42.3858610685063],
  [-7.215926439967446, 42.419325448896174],
  [-7.211806566920571, 42.388904022455],
  [-6.895949633326821, 42.50645177440785]
]);

// ===== 0. ZONA DE ESTUDIO Y PARÁMETROS ======================================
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
var PRE    = ['2025-07-01', '2025-08-12'];   
var POST   = ['2025-09-01', '2025-10-01'];  

var INCENDIO = ['2025-08-13', '2025-09-01'];   
var RUTA_PERIMETRO = 'projects/apait-509012/assets/perimetro_larouco';
var ESCALA = 20;                             // m
var MIN_PIXELES   = 25;                      // 25 píxeles de 20 m = 1 ha
var UMBRAL_SOMBRA = 60;                      // ver A3
var DNBR_SOMBRA   = 0.27;                    // ver A3

Map.centerObject(aoi, 11);
Map.addLayer(ee.Image().paint(aoi, 0, 2), {palette: ['yellow']}, '0. AOI');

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
var mde = ee.Image('USGS/SRTMGL1_003');
var sombreado = ee.Terrain.hillshade(mde, azimut, elevacion);
var sombraFalsa = sombreado.lt(UMBRAL_SOMBRA).and(dNBR.lt(DNBR_SOMBRA)).unmask(0);

// Máscara final 0/1 (1 = quemado)
var afectado = limpia.and(aguaPerm.not()).and(combustible).and(sombraFalsa.not())
  .rename('afectado').clip(aoi);

print('1. Umbral de Otsu (dNBR):', umbral);
Map.addLayer(post, {bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4}, '1a. Composite POST (SWIR)', false);
Map.addLayer(dNBR, {min: -0.2, max: 0.8,
  palette: ['1a9850', 'ffffbf', 'fdae61', 'd73027', '7b3294']}, '1b. dNBR', false);
Map.addLayer(afectado.selfMask(), {palette: ['a50026']}, '1c. Quemado (resultado de A3)');

// ===== 2. PUNTOS DE VALIDACIÓN ==============================================
Map.addLayer(pre,  {bands: ['B12', 'B8', 'B4'], min: 0, max: 0.4}, '2a. Composite PRE (SWIR)', false);
Map.addLayer(post, {bands: ['B4', 'B3', 'B2'],  min: 0, max: 0.3}, '2b. Composite POST (color natural)', false);

var pred = afectado.rename('pred');   // predicción 0/1 que se va a validar
var validacion;

if (typeof puntosAfectado !== 'undefined' && typeof puntosNoAfectado !== 'undefined') {
  validacion = ee.FeatureCollection(puntosAfectado).map(function (f) { return f.set('clase', 1); })
    .merge(ee.FeatureCollection(puntosNoAfectado).map(function (f) { return f.set('clase', 0); }));
  print('2. Validación con puntos DIBUJADOS (fotointerpretados).');
} else {
  var seguroQuemado = dNBR.gt(0.44).and(post.select('B8').lt(0.15));
  var seguroIntacto = dNBR.abs().lt(0.05)
    .and(pre.normalizedDifference(['B8', 'B4']).gt(0.5));
  var claseRef = ee.Image(0).where(seguroQuemado, 1).rename('clase').toInt()
    .updateMask(seguroQuemado.or(seguroIntacto)).clip(aoi);
  validacion = claseRef.stratifiedSample({
    numPoints: 50, classBand: 'clase', region: aoi, scale: ESCALA,
    seed: 7, geometries: true, tileScale: 4
  });
  print('2. AVISO: validación con PSEUDO-REFERENCIA automática (NO vale para el proyecto).');
}

print('2. Nº de puntos por clase:', validacion.aggregate_histogram('clase'));
Map.addLayer(validacion.filter(ee.Filter.eq('clase', 1)), {color: 'ff0000'}, '2c. Referencia: quemado');
Map.addLayer(validacion.filter(ee.Filter.eq('clase', 0)), {color: '00ff00'}, '2d. Referencia: no quemado');

// Puntos propuestos por muestreo estratificado sobre la predicción: guía para
// fotointerpretar (se revisan uno a uno con el Inspector)
var candidatos = pred.stratifiedSample({
  numPoints: 40, classBand: 'pred', region: aoi, scale: ESCALA,
  seed: 42, geometries: true, tileScale: 4
});
Map.addLayer(candidatos, {color: 'ffff00'}, '2e. Puntos propuestos para fotointerpretar', false);

// ===== 3. VALOR PREDICHO EN CADA PUNTO ======================================
// Además de la predicción se guardan variables para analizar los errores
var pendiente = ee.Terrain.slope(mde).rename('pendiente');
var muestras = pred
  .addBands(dNBR)
  .addBands(wc.rename('cobertura'))
  .addBands(pendiente)
  .addBands(sombreado.rename('sombreado'))
  .sampleRegions({collection: validacion, properties: ['clase'], scale: ESCALA,
                  geometries: true, tileScale: 4});
print('3. Muestras (clase = referencia, pred = mapa):', muestras.limit(10));

var iguales = ee.Filter.equals({leftField: 'clase', rightField: 'pred'});
Map.addLayer(muestras.filter(iguales),       {color: 'ffffff'}, '3a. Aciertos (blanco)');
Map.addLayer(muestras.filter(iguales.not()), {color: '000000'}, '3b. Errores (negro)');

// ===== 4. MATRIZ DE CONFUSIÓN Y MÉTRICAS ====================================
var matriz = muestras.errorMatrix('clase', 'pred');
print('4. Matriz de confusión (filas = referencia, columnas = mapa; 0 = no quemado, 1 = quemado):', matriz);
print('4. Exactitud global:', matriz.accuracy());
print('4. Kappa:', matriz.kappa());
print('4. Exactitud del productor por clase (1 − omisión):', matriz.producersAccuracy());
print('4. Exactitud del usuario por clase (1 − comisión):', matriz.consumersAccuracy());

// Análisis de errores: dónde están las omisiones y las comisiones
var omisiones  = muestras.filter(ee.Filter.and(ee.Filter.eq('clase', 1), ee.Filter.eq('pred', 0)));
var comisiones = muestras.filter(ee.Filter.and(ee.Filter.eq('clase', 0), ee.Filter.eq('pred', 1)));
print('4. Omisiones (quemado no detectado): dNBR, cobertura, pendiente, sombreado',
  omisiones.select(['dNBR', 'cobertura', 'pendiente', 'sombreado'], null, false));
print('4. Comisiones (falso quemado): dNBR, cobertura, pendiente, sombreado',
  comisiones.select(['dNBR', 'cobertura', 'pendiente', 'sombreado'], null, false));

var HA = ee.Image.pixelArea().divide(1e4);
function haDe(img, escala) {
  return ee.Number(img.rename('v').multiply(HA).reduceRegion({
    reducer: ee.Reducer.sum(), geometry: aoi, scale: escala, maxPixels: 1e10, tileScale: 4
  }).get('v')).round();
}
var haNuestro = haDe(pred, ESCALA);
print('5. Superficie según nuestro mapa (ha):', haNuestro);

// ===== 5. PRODUCTO DE REFERENCIA: MODIS MCD64A1 (área quemada, 500 m) ========
// Se cogen los meses del incendio y se conservan solo los píxeles cuya fecha de
// quemado (día del año) cae entre INCENDIO[0] e INCENDIO[1]: así se excluyen
// otros incendios del mismo mes dentro del AOI.
var ini = ee.Date(INCENDIO[0]);
var fin = ee.Date(INCENDIO[1]);
var mcd = ee.ImageCollection('MODIS/061/MCD64A1')
  .filterDate(ini.update({day: 1}), fin.advance(1, 'month'));
print('5. Nº de imágenes MCD64A1 (comprobad que no es 0):', mcd.size());
var diaQuemado = mcd.select('BurnDate').max();
var ref = diaQuemado.gte(ini.getRelative('day', 'year').add(1))
  .and(diaQuemado.lte(fin.getRelative('day', 'year').add(1)))
  .unmask(0).rename('ref').clip(aoi);
Map.addLayer(ref.selfMask(), {palette: ['0000ff']}, '5a. Referencia MCD64A1 (500 m)', false);

// Mapa de acuerdo: 1 = solo referencia, 2 = solo nuestro mapa, 3 = ambos
var acuerdo = pred.multiply(2).add(ref).selfMask();
Map.addLayer(acuerdo, {min: 1, max: 3, palette: ['0000ff', 'ff0000', '800080']},
  '5b. Acuerdo con MODIS (azul: solo MODIS · rojo: solo nuestro · morado: ambos)', false);
print('5. Superficie según MCD64A1 (ha):', haDe(ref, 500));

var haAcuerdo = ee.List(HA.addBands(acuerdo.rename('acuerdo')).reduceRegion({
  reducer: ee.Reducer.sum().group({groupField: 1, groupName: 'acuerdo'}),
  geometry: aoi, scale: ESCALA, maxPixels: 1e10, tileScale: 4
}).get('groups'));
print('5. Hectáreas por combinación con MODIS (1 solo MODIS · 2 solo nuestro · 3 ambos):', haAcuerdo);

// ===== 6. PERÍMETRO OFICIAL (EFFIS / COPERNICUS EMS) ==========================
if (RUTA_PERIMETRO !== '') {
  var perimetroCompleto = ee.FeatureCollection(RUTA_PERIMETRO);

  // Seleccionar los dos polígonos del incendio
  var perimetro = perimetroCompleto
    .filter(ee.Filter.or(
      ee.Filter.eq('COMMUNE', 'Rúa, A'),
      ee.Filter.eq('COMMUNE', 'Barco de Valdeorras, O')
    ))
    .filter(ee.Filter.inList('FIREDATE', [
      '14/08/2025',
      '17/08/2025'
    ]));

  print('Perímetros oficiales seleccionados:', perimetro);
  print('Número de polígonos:', perimetro.size());

  var dentro = ee.Image(0).paint(perimetro, 1).rename('perim').clip(aoi);
  Map.addLayer(perimetro.style({color: '0000ff', fillColor: '00000000', width: 2}), {},
    '6a. Perímetro oficial (EFFIS / CEMS)');

  var haPerimetro = ee.Number(perimetro.geometry().area(1).divide(1e4)).round();
  print('6. Superficie del perímetro oficial (ha):', haPerimetro);
  print('6. Nuestra superficie / oficial (%):', haNuestro.divide(haPerimetro).multiply(100));

  // Matriz en superficie: nuestro mapa frente al perímetro
  var haAmbos      = haDe(pred.and(dentro), ESCALA);
  var haSoloNuestro = haDe(pred.and(dentro.not()), ESCALA);
  var haSoloOficial = haDe(dentro.and(pred.not()), ESCALA);
  print('6. ha quemadas DENTRO del perímetro:', haAmbos);
  print('6. ha quemadas FUERA del perímetro (posible comisión):', haSoloNuestro);
  print('6. ha del perímetro NO detectadas (islas sin quemar u omisión):', haSoloOficial);
  print('6. Índice de Jaccard (IoU):', haAmbos.divide(haAmbos.add(haSoloNuestro).add(haSoloOficial)));

  Map.addLayer(pred.multiply(2).add(dentro).selfMask(),
    {min: 1, max: 3, palette: ['0000ff', 'ff0000', '800080']},
    '6b. Acuerdo con perímetro (azul: solo oficial · rojo: solo nuestro · morado: ambos)');
} else {
  print('6. AVISO: sin perímetro oficial (RUTA_PERIMETRO vacía).');
}

// ===== 7. (MEJORA) RANDOM FOREST COMPARADO CON EL UMBRAL =====================
var predictores = post
  .addBands(post.normalizedDifference(['B8', 'B4']).rename('NDVI_post'))
  .addBands(post.normalizedDifference(['B8', 'B12']).rename('NBR_post'))
  .addBands(dNBR);

var datos = predictores.sampleRegions({
  collection: validacion, properties: ['clase'], scale: ESCALA, geometries: true, tileScale: 4
}).randomColumn('azar', 7);
var entrenamiento = datos.filter(ee.Filter.lt('azar', 0.7));
var prueba        = datos.filter(ee.Filter.gte('azar', 0.7));
print('7. Puntos de entrenamiento / prueba:', entrenamiento.size(), prueba.size());

var rf = ee.Classifier.smileRandomForest(100).train({
  features: entrenamiento, classProperty: 'clase', inputProperties: predictores.bandNames()
});
var clasificado = predictores.classify(rf).clip(aoi);
Map.addLayer(clasificado.selfMask(), {palette: ['ff00ff']}, '7a. Clasificación Random Forest', false);
Map.addLayer(pred.add(clasificado.multiply(2)).selfMask(),
  {min: 1, max: 3, palette: ['ffa500', 'ff00ff', '800000']},
  '7b. Umbral frente a RF (naranja: solo umbral · rosa: solo RF · granate: ambos)', false);

var matrizRF = prueba.classify(rf).errorMatrix('clase', 'classification');
var matrizUmbral = pred.sampleRegions({
  collection: prueba, properties: ['clase'], scale: ESCALA
}).errorMatrix('clase', 'pred');
print('7. Matriz RF (puntos de prueba):', matrizRF);
print('7. Exactitud RF / umbral (mismos puntos de prueba):', matrizRF.accuracy(), matrizUmbral.accuracy());
print('7. Superficie según RF (ha):', haDe(clasificado.unmask(0), ESCALA));
print('7. Importancia de las variables:', ee.Dictionary(rf.explain()).get('importance'));
