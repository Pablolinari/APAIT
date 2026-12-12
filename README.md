# APAIT · Proyecto GEE · Grupo A

**Incendio de Larouco–Quiroga (Ourense y Lugo), agosto de 2025**

Pregunta: ¿cuántas hectáreas quemó el incendio que empezó en Larouco (Ourense) y cruzó el Sil hasta Quiroga (Lugo), con qué severidad y qué coberturas afectó?

- Sensor: Sentinel-2 L2A (`COPERNICUS/S2_SR_HARMONIZED`) con máscara de nubes Cloud Score+ (`cs_cdf ≥ 0.60`).
- Índice: dNBR = NBR(pre) − NBR(post), con NBR = (B8 − B12) / (B8 + B12), a 20 m.
- Umbral: Otsu sobre el histograma de dNBR, comparado con el umbral de la bibliografía (0.10, USGS).
- Limpieza: moda 3×3 y eliminación de grupos de menos de 1 ha (25 píxeles).
- Máscaras: agua permanente (JRC GSW, más del 80 %), coberturas que no arden (ESA WorldCover) y falso quemado por sombra del relieve (sombreado del SRTM con el sol de las imágenes post, `< 60` y dNBR `< 0.27`).
- Severidad: clases USGS (0.10 / 0.27 / 0.44 / 0.66).
- Validación: puntos fotointerpretados, perímetro de EFFIS / Copernicus EMS y MODIS MCD64A1.

## Parámetros comunes (bloque 0 de cada script)

Todos los scripts tienen el **mismo** bloque 0. Copiad en todos el mismo AOI y las mismas fechas:

| Parámetro | Valor |
|---|---|
| `aoi` | Polígono `[[-7.234008, 42.448711], [-7.192122, 42.304653], [-7.093932, 42.302622], [-6.909911, 42.348818], [-6.879699, 42.461376], [-6.903731, 42.567663], [-7.050673, 42.581821], [-7.179763, 42.537314], [-7.234008, 42.448711]]` (coordenadas exactas en los scripts) |
| `PRE` | `['2025-07-01', '2025-08-12']` (1 jul – 11 ago 2025) |
| `POST` | `['2025-09-01', '2025-10-01']` (septiembre de 2025, fuego ya extinguido) |
| `SERIE` (solo A1) | `['2024-08-01', '2026-11-28']` (un año antes → hoy) |
| `INCENDIO` (solo A5) | `['2025-08-13', '2025-09-01']` (inicio 13 ago, extinción 31 ago) |
| `RUTA_PERIMETRO` (solo A5) | *(rellenar)*: ruta del asset |
| `ESCALA` | 20 m |
| `MIN_PIXELES` | 25 (1 ha) |
| `UMBRAL_SOMBRA` / `DNBR_SOMBRA` | 60 / 0.27 |
| CRS de exportación | EPSG:25829 (ETRS89 / UTM 29N) |

## Orden de ejecución y qué genera cada script

| Script | Base | Diapositiva | Figuras y cifras |
|---|---|---|---|
| `A1_datos_indices.js` | S2_1 | 2. Datos | Nº de imágenes pre/post, tabla y gráfico de nubosidad, % de píxeles válidos, composites (color natural para comprobar el humo, SWIR), NBR, dNBR y serie temporal de NBR |
| `A2_umbral_severidad.js` | S2_3 | 3. Método | Histograma de dNBR, umbral de Otsu frente a 0.10, ha con cada umbral, mapa de comparación y severidad sin limpieza |
| `A3_limpieza_mascaras.js` | S2_4a | 3. Método | ha tras cada paso de limpieza, máscaras de agua, cobertura y sombra del relieve, ha descartadas por sombra y gráfico resumen |
| `A4_superficies.js` | S3_1 | 4. Resultados | **Superficie quemada total (ha y km²)**, ha por severidad, por cobertura, cobertura × severidad y **por provincia (Ourense / Lugo)**, más los CSV |
| `A5_validacion.js` | S3_3 | 5. Validación | Matriz de confusión, exactitud global, kappa, exactitud del productor y del usuario, análisis de errores, comparación con MCD64A1 y con el perímetro oficial (IoU), Random Forest frente al umbral |
| `A6_mapa_final.js` | S3_4 | 4. Resultados | Mapa final con leyenda y panel (cifra total, gráfico por severidad y por provincia) y exportaciones (GeoTIFF, SHP, CSV) |

Las cifras de A4, A5 y A6 salen de la misma cadena de procesado, así que deben coincidir.

## Validación

1. **Puntos fotointerpretados**: en `A5_validacion.js` dibujad dos capas de puntos (FeatureCollection) llamadas `puntosAfectado` y `puntosNoAfectado`, con 30–50 puntos por clase. Sin ellas, el script usa una pseudo-referencia que **no** vale para el proyecto.
2. **Perímetro oficial**: asset `RUTA_PERIMETRO` *(rellenar y compartir en lectura)*.
3. **MODIS MCD64A1** (`MODIS/061/MCD64A1`): solo los píxeles cuya fecha de quemado está dentro de `INCENDIO`.

## Assets

| Asset | Ruta | Fuente |
|---|---|---|
| Perímetro oficial | *(rellenar)* | EFFIS / Copernicus EMS |
