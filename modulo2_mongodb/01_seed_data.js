use("cineverse_db");

db.users.drop();
db.media_catalog.drop();
db.playback_sessions.drop();

db.users.insertMany([
  { _id: "USR-01", name: "Ana López", country: "MX", plan: "Ultra 4K", recent_searches: ["Sci-Fi", "Villeneuve"] },
  { _id: "USR-02", name: "Carlos Ruiz", country: "MX", plan: "Standard", recent_searches: ["Odyssey", "Action"] },
  { _id: "USR-03", name: "Sofía Méndez", country: "CO", plan: "Ultra 4K", recent_searches: ["Horror", "A24"] },
  { _id: "USR-04", name: "Diego Torres", country: "AR", plan: "Ultra 4K", recent_searches: ["Dune", "4K-HDR"] },
  { _id: "USR-05", name: "Valeria Gil", country: "MX", plan: "Basic", recent_searches: ["Drama"] },
  { _id: "USR-06", name: "Mateo Silva", country: "CL", plan: "Ultra 4K", recent_searches: ["Spider-Man"] },
  { _id: "USR-07", name: "Camila Rojas", country: "MX", plan: "Standard", recent_searches: ["Adventure"] },
  { _id: "USR-08", name: "Javier Ortiz", country: "ES", plan: "Ultra 4K", recent_searches: ["Mystery", "Nolan"] },
  { _id: "USR-09", name: "Elena Castro", country: "MX", plan: "Ultra 4K", recent_searches: ["Sci-Fi", "Space"] },
  { _id: "USR-10", name: "Luis Vega", country: "PE", plan: "Standard", recent_searches: ["Action", "2026"] }
]);

db.media_catalog.insertMany([
  {
    _id: "MV-101", title: "Project Hail Mary", release_year: 2026, genres: ["Sci-Fi", "Adventure"], critic_rating: 8.8,
    cast: [{ actor: "Ryan Gosling", role: "Ryland Grace" }, { actor: "Sandra Hüller", role: "Eva Stratt" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 145 }
  },
  {
    _id: "MV-102", title: "The Odyssey", release_year: 2026, genres: ["Fantasy", "Action"], critic_rating: 9.0,
    cast: [{ actor: "Matt Damon", role: "Odysseus" }, { actor: "Tom Holland", role: "Telemachus" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 162 }
  },
  {
    _id: "MV-103", title: "Dune: Part Three", release_year: 2026, genres: ["Sci-Fi", "Drama"], critic_rating: 9.1,
    cast: [{ actor: "Timothée Chalamet", role: "Paul Atreides" }, { actor: "Zendaya", role: "Chani" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 158 }
  },
  {
    _id: "MV-104", title: "Spider-Man: Brand New Day", release_year: 2026, genres: ["Sci-Fi", "Action"], critic_rating: 8.1,
    cast: [{ actor: "Tom Holland", role: "Peter Parker" }, { actor: "Sadie Sink", role: "Gwen" }],
    specs: { resolution: "4K-HDR", audio: ["en-US"], duration_min: 138 }
  },
  {
    _id: "MV-105", title: "Backrooms", release_year: 2026, genres: ["Horror", "Mystery"], critic_rating: 7.2,
    cast: [{ actor: "Chiwetel Ejiofor", role: "Dr. Vance" }],
    specs: { resolution: "1080p", audio: ["en-US", "es-MX"], duration_min: 104 }
  },
  {
    _id: "MV-106", title: "28 Years Later: The Bone Temple", release_year: 2026, genres: ["Horror", "Thriller"], critic_rating: 8.3,
    cast: [{ actor: "Ralph Fiennes", role: "Dr. Kelson" }, { actor: "Cillian Murphy", role: "Jim" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 126 }
  },
  {
    _id: "MV-107", title: "Supergirl: Woman of Tomorrow", release_year: 2026, genres: ["Sci-Fi", "Adventure"], critic_rating: 8.0,
    cast: [{ actor: "Milly Alcock", role: "Kara Zor-El" }, { actor: "Jason Momoa", role: "Lobo" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 134 }
  },
  {
    _id: "MV-108", title: "The Mandalorian and Grogu", release_year: 2026, genres: ["Sci-Fi", "Action"], critic_rating: 8.4,
    cast: [{ actor: "Pedro Pascal", role: "Din Djarin" }, { actor: "Sigourney Weaver", role: "Colonel Ward" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 130 }
  },
  {
    _id: "MV-109", title: "Toy Story 5", release_year: 2026, genres: ["Animation", "Comedy"], critic_rating: 8.6,
    cast: [{ actor: "Tom Hanks", role: "Woody" }, { actor: "Tim Allen", role: "Buzz Lightyear" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 102 }
  },
  {
    _id: "MV-110", title: "Avengers: Doomsday", release_year: 2026, genres: ["Sci-Fi", "Action"], critic_rating: 8.9,
    cast: [{ actor: "Robert Downey Jr.", role: "Victor von Doom" }, { actor: "Pedro Pascal", role: "Reed Richards" }],
    specs: { resolution: "4K-HDR", audio: ["en-US", "es-MX"], duration_min: 165 }
  }
]);

db.playback_sessions.insertMany([
  { user_id: "USR-01", movie_id: "MV-101", country: "MX", minutes_watched: 145, timestamp: new Date("2026-12-01T20:00:00Z") },
  { user_id: "USR-02", movie_id: "MV-103", country: "MX", minutes_watched: 158, timestamp: new Date("2026-12-01T21:15:00Z") },
  { user_id: "USR-03", movie_id: "MV-102", country: "CO", minutes_watched: 162, timestamp: new Date("2026-12-02T18:30:00Z") },
  { user_id: "USR-04", movie_id: "MV-103", country: "AR", minutes_watched: 150, timestamp: new Date("2026-12-02T22:00:00Z") },
  { user_id: "USR-05", movie_id: "MV-109", country: "MX", minutes_watched: 102, timestamp: new Date("2026-12-03T16:45:00Z") },
  { user_id: "USR-06", movie_id: "MV-110", country: "CL", minutes_watched: 165, timestamp: new Date("2026-12-04T20:10:00Z") },
  { user_id: "USR-07", movie_id: "MV-101", country: "MX", minutes_watched: 145, timestamp: new Date("2026-12-05T19:00:00Z") },
  { user_id: "USR-08", movie_id: "MV-102", country: "ES", minutes_watched: 162, timestamp: new Date("2026-12-05T23:00:00Z") },
  { user_id: "USR-09", movie_id: "MV-110", country: "MX", minutes_watched: 165, timestamp: new Date("2026-12-06T21:00:00Z") },
  { user_id: "USR-10", movie_id: "MV-108", country: "PE", minutes_watched: 130, timestamp: new Date("2026-12-07T17:20:00Z") },
  { user_id: "USR-01", movie_id: "MV-103", country: "MX", minutes_watched: 158, timestamp: new Date("2026-12-07T22:15:00Z") },
  { user_id: "USR-02", movie_id: "MV-101", country: "MX", minutes_watched: 90,  timestamp: new Date("2026-12-08T19:40:00Z") }
]);

print("Base de datos cineverse_db poblada con éxito.");