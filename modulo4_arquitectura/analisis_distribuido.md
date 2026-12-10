# Módulo 4: Arquitectura Distribuida, Escalabilidad y Teorema CAP

## 1. Selección de Shard Key para `playback_sessions`

La colección `playback_sessions` recibe un volumen masivo y continuo de eventos de telemetría (escrituras constantes por segundo desde múltiples países). Se evalúan dos estrategias de fragmentación horizontal (*Sharding*):

| Criterio de Evaluación | Candidata A: Clave Monótona (`{ timestamp: 1 }` o `{ _id: 1 }`) | Candidata B: Clave Compuesta (`{ country: 1, user_id: "hashed" }`) |
| :--- | :--- | :--- |
| **Distribución de Escrituras** | **Riesgo de hotspot.** Las nuevas claves caen en el rango superior activo, lo que puede concentrar escrituras en un *shard*. | El valor hash de `user_id` evita que los usuarios queden ordenados en un rango creciente. La distribución real depende de la cardinalidad y actividad de los usuarios y del balanceo de chunks; no garantiza uniformidad absoluta. |
| **Aislamiento de Consultas** | No es adecuada para consultas por usuario o país: pueden requerir *scatter-gather*. | Incluir `country` y `user_id` permite al enrutador acotar la búsqueda a la combinación correspondiente. Filtrar solo por `country` puede abarcar varios chunks o *shards*. |
| **Escalabilidad Horizontal** | Añadir *shards* no elimina el punto de escritura sobre el rango superior activo. | El hash puede repartir usuarios entre chunks y facilitar su redistribución al añadir *shards*. El aumento de capacidad depende del patrón de carga y no es necesariamente lineal. |

### Justificación de la Elección
Se propone la clave compuesta **`{ country: 1, user_id: "hashed" }`** porque combina el país con una dispersión hash por usuario y evita el patrón de crecimiento monotónico de `timestamp` o `_id`. Así, las sesiones de distintos usuarios de un mismo país pueden distribuirse entre varios chunks, mientras que las consultas que incluyan ambos campos pueden dirigirse con más precisión. Consultas solo por país pueden alcanzar varios chunks, y usuarios con volúmenes muy desiguales pueden producir una distribución desequilibrada; por ello, esta clave reduce el riesgo de hotspot, pero no garantiza una distribución perfectamente uniforme.

La clave por sí sola no configura *Zone Sharding* ni garantiza que los datos residan cerca de cada región. Para aplicar zonas se deben definir explícitamente rangos y asignarlos a *shards*. La elección también presupone una versión de MongoDB que admita claves compuestas con un campo hash.

---

## 2. Arquitectura de Replica Set (3 Nodos)

Para garantizar alta disponibilidad y tolerancia a fallos en MongoDB, cada *shard* (o la instancia principal) se despliega como un **Replica Set de 3 nodos** compuesto por un **Primario** y dos **Secundarios**:

```text
               [ Aplicación / Driver ]
                          │
                          │  1. Escritura con writeConcern: { w: "majority" }
                          ▼
               ┌─────────────────────┐
               │    NODO PRIMARIO    │ ◄── Recibe escrituras y registra en Oplog
               └──────────┬──────────┘
                          │
           ┌──────────────┴──────────────┐  2. Replicación asíncrona del Oplog
           ▼                             ▼
┌─────────────────────┐       ┌─────────────────────┐
│    SECUNDARIO 1     │       │    SECUNDARIO 2     │
│  (Votante / Réplica)│       │  (Votante / Réplica)│
└─────────────────────┘       └─────────────────────┘
