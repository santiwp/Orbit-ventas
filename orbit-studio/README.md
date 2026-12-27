# Orbit Studio

App comercial de Orbit para partners Finnegans. Incluye CRM, estudio de propuestas A4, agenda de enero 2027 y centro de recursos.

La versión publicada está en [Orbit Studio](https://orbit-studio.apps.grok.bot).

## Cómo correrla

1. `npm install`
2. `npm run dev`
3. Abrí la dirección local que muestra la terminal, en el puerto 3000

La base local es PGlite, embebida, sin un Postgres externo. En publicación usa la base de la app para no perder datos al reiniciar.

## Importar partners

Desde CRM Partners podés importar un `partners_lunes_master.json` o un `crm.json`. Hay un ejemplo en `public/samples/partners_lunes_master.json`.
