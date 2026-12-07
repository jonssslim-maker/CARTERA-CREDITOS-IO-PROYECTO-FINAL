# Sistema de Análisis de Cartera de Créditos · Cadenas de Markov (v5)
Aplicación web con HTML, CSS y JavaScript puros, sin librerías. Se abre con doble clic en `index.html` (no necesita Live Server ni internet; solo las tipografías usan Google Fonts y, sin conexión, se reemplazan por las del sistema).

## Modalidades (selector superior)
- **Por defecto:** viene con la matriz del docente ya cargada. No necesita datos.
- **Datos de CSV:** empieza vacía. Importa `datos/datos_ficticios.csv` (130 clientes ficticios) o registra créditos en *Gestión de créditos*. Cada análisis se recalcula con la matriz estimada.

## Archivos
- `js/core.js`: matemática (proyección, estados absorbentes, estimación, validaciones). `js/app.js`: interfaz, gráficos SVG y almacenamiento.
- `datos/`: `datos_ficticios.csv`, `plantilla_vacia.csv` y `LEEME-CSV.md` (explicación de cada columna).
- Persistencia: los datos y escenarios quedan en el navegador y se pueden exportar como `observaciones.csv`, `escenarios.csv` y `matrices.csv`.
Todos los datos son ficticios. Tolerancia numérica de las comprobaciones: 1e-9.
