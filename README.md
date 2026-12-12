# APAIT · Proyecto GEE · Grupo A

Los scripts se ejecutan en Google Earth Engine en este orden:

1. `A1_datos_indices.js`: gráfico de nubosidad, composites pre y post, mapas de NDVI, NBR, dNDVI y dNBR, serie temporal de NBR.
2. `A2_umbral_severidad.js`: histograma de dNBR, mapa de comparación entre Otsu y el umbral 0.10, mapa y gráfico de severidad sin limpieza.
3. `A3_limpieza_mascaras.js`: mapas de los pasos de limpieza y de las máscaras, gráfico de hectáreas tras cada paso.
4. `A4_superficies.js`: superficie quemada total, gráficos de hectáreas por severidad, por cobertura, por cobertura y severidad, y por provincia.
5. `A5_validacion.js`: matriz de confusión, mapas de comparación con MODIS, con el perímetro oficial y con Random Forest.
6. `A6_mapa_final.js`: mapa final de severidad con leyenda, gráficos por severidad y por provincia.

Assets de A5:

- Perímetro oficial: `projects/astral-pipe-509916-j4/assets/perimetro_larouco`. Los archivos originales están en la carpeta `query/`.
