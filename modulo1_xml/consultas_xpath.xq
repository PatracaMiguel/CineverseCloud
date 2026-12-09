// Títulos en resolución 4K-HDR con pista de audio es-MX
doc("syndication_feed.xml")/catalog_feed/movie[
  technical_specs/resolution = '4K-HDR' and 
  technical_specs/audio_tracks/track/@lang = 'es-MX'
]/title/text(),

// Directores con atributo de premio en películas del género Sci-Fi 
doc("syndication_feed.xml")/catalog_feed/movie[
  genres/genre = 'Sci-Fi'
]/director[@award]/text()