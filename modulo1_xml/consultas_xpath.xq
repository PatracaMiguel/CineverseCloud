doc("syndication_feed.xml")/catalog_feed/movie[
  technical_specs/resolution = '4K-HDR' and 
  technical_specs/audio_tracks/track/@lang = 'es-MX'
]/title/text(),

doc("syndication_feed.xml")/catalog_feed/movie[
  genres/genre = 'Sci-Fi'
]/director[@award]/text()