use("cineverse_db");

db.playback_sessions.dropIndexes();

print(" Explain antes del índice");
const beforeIndex = db.playback_sessions
  .find({ country: "MX", movie_id: "MV-101" })
  .explain("executionStats");
printjson(beforeIndex.executionStats);

db.playback_sessions.createIndex({ country: 1, movie_id: 1 });
print("Índice compuesto creado { country: 1, movie_id: 1 }");

print("Explain despues del indice");
const afterIndex = db.playback_sessions
  .find({ country: "MX", movie_id: "MV-101" })
  .explain("executionStats");
printjson(afterIndex.executionStats);