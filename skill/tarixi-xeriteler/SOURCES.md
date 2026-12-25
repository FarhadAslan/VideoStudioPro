# Atlas data and provenance

- [Natural Earth 1:50m](https://www.naturalearthdata.com/downloads/50m-physical-vectors/) land, lakes, river centerlines and populated places from [natural-earth-vector](https://github.com/nvkelso/natural-earth-vector/tree/master/geojson). The [shaded relief](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-shaded-relief/) is a local JPEG conversion of SR_50M. These [public-domain layers](https://www.naturalearthdata.com/about/terms-of-use/) are geographic reference data. They do not document historical sovereignty or historical coastline change.
- [Historical Basemaps](https://github.com/aourednik/historical-basemaps), André Ourednik and contributors. The atlas/world_*.geojson.gz files contain the original GeoJSON texts compressed with gzip. The complete corresponding data, original README and GPL-3.0 license are included in atlas. Names indexes extracted from those datasets are provided under the same terms. The project is a work in progress. Its boundaries are approximate and contested. No automatic verification is implied.
- Local testing found errors for the South Caucasus in several late 19th-century snapshots. See [Encyclopaedia Iranica on Baku](https://www.iranicaonline.org/articles/baku-pers/baku-ii-history-in-the-19-20th-centuries/). Always confirm the area and period independently before turning on border layers.

## Tiflis – Bakı nümunəsi

[AZƏRTAC](https://special.azertag.az/az/xeber/3065590) xəttin 1883-cü ilin mayında açıldığını, Tiflisdən çıxan ilk sərnişin qatarının mayın 9-da Bakıya çatdığını göstərir. [Tarixi araşdırma](https://special.azertag.az/az/xeber/3604191) Yelizavetpolun indiki Gəncə olduğunu qeyd edir. Tiflis və Bakı üçün Natural Earth, Gəncə üçün [GeoNames](https://www.geonames.org/586523/ganja.html) koordinatları yuvarlaqlaşdırılıb. Xətt üç şəhəri sxematik birləşdirir. 1883-cü ilin rels həndəsəsini göstərmir. Siyasi sərhədlər istifadə olunmayıb.

## Local folder layout

Video Studio Pro places the skill and engine in work/hm, compressed data in work/atlas and the Claude Code skill in work/.claude/skills/tarixi-xeriteler. Render from the app's work directory with its existing local Chromium, si/engine/node_modules/puppeteer-core, Node.js and FFmpeg. The renderer loads local assets without a map tile server, accounts or online geocoding.
