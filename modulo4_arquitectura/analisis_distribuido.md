# Módulo 4: Arquitectura Distribuida, Escalabilidad y Teorema CAP

## 1. Selección de Shard Key para `playback_sessions`

La colección `playback_sessions` recibe un volumen masivo y continuo de eventos de telemetría (escrituras constantes por segundo desde múltiples países). Se evalúan dos estrategias de fragmentación horizontal (*Sharding*):

| Criterio de Evaluación | Candidata A: Clave Monótona (`{ timestamp: 1 }` o `{ _id: 1 }`) | Candidata B: Clave Compuesta Zonal (`{ country: 1, user_id: "hashed" }`) |
| :--- | :--- | :--- |
| **Distribución de Escrituras** | **Deficiente (Cuello de botella / Hotspot).** Como los valores crecen de forma secuencial en el tiempo, el enrutador (`mongos`) dirige el 100% de las nuevas inserciones al último *chunk* ubicado en un único *shard*, saturando su disco y CPU. | **Óptima y balanceada.** El prefijo `country` agrupa por región y el componente `hashed` sobre `user_id` dispersa las escrituras de manera uniforme entre todos los *shards* asignados a esa zona. |
| **Aislamiento de Consultas** | Obliga a ejecutar operaciones *scatter-gather* (consultar todos los *shards* del clúster) cuando se filtran sesiones por usuario o país. | Permite *targeted queries* (consultas dirigidas a un solo *shard* o zona) al filtrar por `country` y `user_id`. |
| **Escalabilidad Horizontal** | Agregar más *shards* no alivia la carga de escritura inmediata porque el tráfico sigue concentrándose en el rango superior activo. | Agregar nuevos *shards* redistribuye los rangos *hash* y multiplica linealmente la capacidad de ingesta concurrente. |

### Justificación de la Elección
Se selecciona la clave compuesta zonal **`{ country: 1, user_id: "hashed" }`**. Al combinar un campo de baja cardinalidad con localidad geográfica (`country`) y un índice *hash* de alta cardinalidad (`user_id: "hashed"`), se eliminan los *hotspots* de escritura propios de las claves monótonas y se habilita el enrutamiento por zonas (*Zone Sharding*), manteniendo los datos de telemetría cerca de cada región sin sacrificar el paralelismo de inserción.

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