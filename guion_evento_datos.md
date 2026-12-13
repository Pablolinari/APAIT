# Guion: evento y datos

**Tiempo:** 1 min 40 s (5 minutos entre tres)
**Diapositivas:** 1 (portada), 2 (El evento) y 3 (Datos)

---

## Diapositiva 1: portada (10 s)

> Buenos días, somos el grupo A y vamos a presentar el incendio de Larouco-Quiroga, de agosto de 2025.

*Pasar de diapositiva.*

---

## Diapositiva 2: El evento (40 s)

> En el verano de 2025 hubo varios incendios grandes en Ourense. *(señalar el mapa de arriba)* El nuestro es el que marca la flecha.
>
> Empezó el 13 de agosto en Larouco, en Ourense, cruzó el río Sil y llegó hasta Quiroga, ya en Lugo. *(señalar los dos puntos del mapa de abajo)* En unos diez días quemó más de 30.000 hectáreas.
>
> La línea amarilla es nuestra zona de estudio. La ajustamos a este incendio para no mezclarlo con los otros que ardieron cerca.

*Pasar de diapositiva.*

---

## Diapositiva 3: Datos (45 s)

> Hemos usado imágenes de Sentinel-2, nivel 2A, en Google Earth Engine, y comparamos dos periodos.
>
> El de antes va del 1 de julio al 11 de agosto, justo antes del fuego, con 24 imágenes. El de después es septiembre, con el incendio ya extinguido, y tiene 17.
>
> Para quitar las nubes usamos Cloud Score+ con un umbral de 0,60. Con los píxeles despejados calculamos la mediana y obtenemos una sola imagen limpia de cada periodo.
>
> *(señalar las imágenes de arriba)* En color natural la zona quemada casi no se distingue. *(señalar las de abajo)* En cambio, con el infrarrojo de onda corta, el SWIR, la vegetación sale en verde y lo quemado en rojo oscuro.

**Paso al compañero:**

> Esa diferencia es la que aprovecha el método, que os explica ahora mi compañero.

*(Di su nombre en lugar de "mi compañero" si lo prefieres.)*

---

## Si vas mal de tiempo

Quita estas dos frases:

1. "La ajustamos a este incendio para no mezclarlo con los otros que ardieron cerca."
2. "En color natural la zona quemada casi no se distingue."

---

## Posibles preguntas del profesor

**¿Por qué la imagen de antes termina el 11 de agosto?**
Porque el incendio empezó el 13 y así no entra ninguna imagen con fuego o humo. En el código pone 12 de agosto, pero `filterDate` no incluye el último día.

**¿Por qué septiembre para la de después?**
Porque el incendio se dio por extinguido el 31 de agosto. Ya no había fuego activo y la vegetación apenas había tenido tiempo de recuperarse.

**¿Qué significa el umbral de 0,60?**
Cloud Score+ puntúa cada píxel de 0 (tapado) a 1 (despejado). Nos quedamos con los que tienen 0,60 o más. Si se sube, hay menos nubes pero también menos datos.

**¿Por qué la mediana?**
Porque descarta los valores extremos, como restos de nubes o sombras que se le escapen a la máscara.

**¿Qué bandas lleva la composición SWIR?**
B12, B8 y B4. La vegetación sana refleja mucho en B8 (infrarrojo cercano) y lo quemado refleja más en B12 (SWIR).

**¿Por qué el nivel 2A?**
Porque ya trae la corrección atmosférica (reflectancia en superficie), y eso permite comparar fechas distintas.
