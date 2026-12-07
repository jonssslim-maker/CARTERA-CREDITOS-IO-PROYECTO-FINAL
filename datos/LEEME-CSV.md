# Archivos de datos
- `datos_ficticios.csv`: 130 clientes ficticios con sus observaciones mensuales (enero a octubre de 2026). Se carga desde **Datos de CSV → Importar archivo**.
- `plantilla_vacia.csv`: solo los encabezados, para armar tus propios datos.

| Atributo | Qué es | Valores |
|---|---|---|
| `id_credito` | Código interno del crédito | Texto, ej. `CR001` |
| `cliente` | Nombre del cliente (ficticio) | Texto |
| `mes_corte` | Mes de la observación | `AAAA-MM` |
| `dias_atraso` | Días de atraso | Entero ≥ 0 |
| `causal_cierre` | Motivo de cierre | `C` castigo, `P` pago total, vacío sin cierre |
| `estado` | Estado del mes | `G`, `A`, `C`, `P` (el sistema lo recalcula) |

Reglas: la causal de cierre manda sobre los días de atraso; sin cierre, 0 días es G y más de 0 es A. No se admiten dos filas del mismo crédito y mes, ni que un crédito cerrado (C o P) vuelva a G o A. Algunos créditos tienen un mes faltante a propósito: ese salto no cuenta como transición.
