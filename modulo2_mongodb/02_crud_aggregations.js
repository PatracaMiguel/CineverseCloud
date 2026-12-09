use("cineverse_db");

print("CRUD 1 película donde Timothée Chalamet interpreta a Paul Atreides");
printjson(
  db.media_catalog.find(
    { cast: { $elemMatch: { actor: "Timothée Chalamet", role: "Paul Atreides" } } },
    { title: 1, release_year: 1, cast: 1 }
  ).toArray()
);

print("CRUD 2 mantener solo las últimas 5 búsquedas de USR-01 ===");
db.users.updateOne(
  { _id: "USR-01" },
  {
    $push: {
      recent_searches: {
        $each: ["Project Hail Mary", "4K-HDR", "2026", "Dune 3"],
        $slice: -5
      }
    }
  }
);
printjson(db.users.findOne({ _id: "USR-01" }, { name: 1, recent_searches: 1 }));

print("Agregacion 1 top de 5 películas por minutos totales reproducidos ");
printjson(
  db.playback_sessions.aggregate([
    { $group: { _id: "$movie_id", total_minutes: { $sum: "$minutes_watched" } } },
    { $sort: { total_minutes: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: "media_catalog",
        localField: "_id",
        foreignField: "_id",
        as: "movie_details"
      }
    },
    { $unwind: "$movie_details" },
    {
      $project: {
        _id: 0,
        movie_id: "$_id",
        title: "$movie_details.title",
        total_minutes: 1
      }
    }
  ]).toArray()
);

print("Agregacion 2 Conteo de películas y calificación promedio por género");
printjson(
  db.media_catalog.aggregate([
    { $unwind: "$genres" },
    {
      $group: {
        _id: "$genres",
        movie_count: { $sum: 1 },
        avg_critic_rating: { $round: [{ $avg: "$critic_rating" }, 2] }
      }
    },
    { $sort: { avg_critic_rating: -1 } }
  ]).toArray()
);