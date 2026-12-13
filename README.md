# APAIT · Proyecto GEE · Grupo A
Incendio Larouco y Quiroga
Los scripts se ejecutan en Google Earth Engine en este orden:

1. `A1_datos_indices.js`: gráfico de nubosidad, composites pre y post, mapas de NDVI, NBR, dNDVI y dNBR, serie temporal de NBR.
2. `A2_umbral_severidad.js`: histograma de dNBR, mapa de comparación entre Otsu y el umbral 0.10, mapa y gráfico de severidad sin limpieza.
3. `A3_limpieza_mascaras.js`: mapas de los pasos de limpieza y de las máscaras, gráfico de hectáreas tras cada paso.
4. `A4_superficies.js`: superficie quemada total, gráficos de hectáreas por severidad, por cobertura, por cobertura y severidad, y por provincia.
5. `A5_validacion.js`: matriz de confusión, mapas de comparación con MODIS, con el perímetro oficial y con Random Forest.
En el A5 , para configurar los asset , la carpeta de GEE en el apartado assets debe llamarse perimetro_larouco y la ruta se modifica 
en la variable RUTA_PERIMETRO depentiendo del nombre de la carpeta de proyecto usada , en nuestro caso: 
RUTA_PERIMETRO = 'projects/apait-509012/assets/perimetro_larouco';
6. `A6_mapa_final.js`: mapa final de severidad con leyenda, gráficos por severidad y por provincia.


Assets de A5:

- Perímetro oficial: `projects/astral-pipe-509916-j4/assets/perimetro_larouco`. Los archivos originales están en la carpeta `perimetro_larouco/`.
Enlace del video de ejecución del script: https://drive.google.com/file/d/12DM75qk9ewDVrBibiNrM00fW2T4SvOA6/view?usp=drive_link
