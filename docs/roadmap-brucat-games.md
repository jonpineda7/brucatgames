# Roadmap de BruCat Games

La meta comercial es generar ingresos adicionales de $100.000 a $300.000 CLP mensuales. El presupuesto de alojamiento estático es $0 CLP mensuales mientras el plan gratuito cubra la operación. La migración es una decisión de infraestructura. El progreso comercial se medirá con ingresos mensuales, costos y tráfico, tomando como referencia Web Analytics y Search Console.

| Prioridad | Fase | Dependencia y resultado |
| --- | --- | --- |
| P0 | Mejoras SEO de la portada | Validar el build con el título estable, seis juegos descritos, robots y sitemap. Tras una publicación autorizada, comprobar la URL canónica y su renderizado en Search Console. |
| P1 | Migración GitHub Pages → Cloudflare Pages | Preparar y validar el entorno temporal. El cambio de dominio requiere autorización, un plan de reversión y que el plan Free cubra el proyecto. |
| P2 | URLs indexables por juego | Tras estabilizar el alojamiento, diseñar páginas con URL real, HTML descriptivo, canonical propia y respuesta directa. Mantener la compatibilidad con los enlaces hash compartidos e incluir solo las nuevas URLs canónicas verificadas en el sitemap. |

## Migración GitHub Pages → Cloudflare Pages

Mantener GitHub como repositorio y servir el build estático desde Cloudflare Pages Free. Conservar `brucatgames.cl` y Cloudflare Web Analytics. La migración de alojamiento precede al trabajo de URLs por juego.

1. **Revisar requisitos y límites.** Comparar el tamaño máximo de los archivos, cantidad de archivos y frecuencia de builds con el plan Free. La documentación consultada indica 500 builds mensuales, 20.000 archivos por sitio y 25 MiB por archivo. Confirmar si el dominio raíz ya usa nameservers de Cloudflare y, si requiere una delegación, inventariar los registros de la zona. [Límites de Pages](https://developers.cloudflare.com/pages/platform/limits/) · [Dominios personalizados](https://developers.cloudflare.com/pages/configuration/custom-domains/)
2. **Crear el proyecto conectado a GitHub.** Autorizar solo el repositorio necesario y definir rama de producción y ramas de pruebas para controlar el consumo de builds. [Integración con Git](https://developers.cloudflare.com/pages/configuration/git-integration/)
3. **Configurar el build.** Usar la raíz del repositorio, una versión de Node compatible y validada, `npm run build` y salida `dist`. Ejecutar las pruebas, lint y `npm run check:build` sobre el artefacto a promover. [Configuración de build](https://developers.cloudflare.com/pages/configuration/build-configuration/)
4. **Probar en `pages.dev`.** Desplegar el commit candidato en el dominio temporal. Restringir su indexación mediante una configuración exclusiva del entorno de prueba y verificar que la restricción quede fuera del dominio público al activar el sitio.
5. **Verificar los seis juegos.** Probar apertura directa por hash, navegación, inicio de partida, controles principales y recursos de cada juego. Comparar tiempos de carga, tamaños transferidos y errores con GitHub Pages.
6. **Comprobar analítica, SEO y responsive.** Validar título, canonical, robots, sitemap, 404 y pantallas móviles y de escritorio. El beacon actual solo se carga en `https://brucatgames.cl`. Usar una configuración de prueba aislada si se necesitan datos de `pages.dev` y comprobar que producción envíe un solo beacon tras el cambio.
7. **Preparar la reversión.** Registrar los valores DNS, TTL, configuración del dominio y commit servido por GitHub Pages. Acordar responsable y procedimiento para restaurar los registros y la configuración previos si fallan HTTPS, recursos, juegos o rastreo. Incluir el plazo de propagación DNS.
8. **Migrar el dominio con autorización expresa.** Asociar el dominio en Pages y coordinar los cambios DNS en la ventana acordada. Mantener la redirección permanente de `www` y HTTP a `https://brucatgames.cl/`.
9. **Validar después del cambio.** Comprobar HTTPS, DNS y redirecciones, y revisar GitHub Actions para mantener los controles de calidad y evitar publicaciones paralelas durante la estabilización. Confirmar la recepción de analítica y verificar la portada y el sitemap en la propiedad existente de Search Console.
10. **Conservar el respaldo.** Retener temporalmente el último artefacto funcional y la configuración de GitHub Pages hasta confirmar estabilidad y aprobar el cierre de la ventana de reversión.

### Criterios para autorizar el cambio de dominio

- El entorno temporal supera las comprobaciones de los seis juegos, navegación hash, assets, 404 y responsive, con rendimiento comparable a la referencia de GitHub Pages.
- El build y la frecuencia prevista de despliegues caben en Free. Se comprueba la configuración que conservará la analítica y la canonical de producción.
- Se conoce el estado de DNS, se han documentado los valores a restaurar y existe una persona responsable de la ventana y de la decisión de revertir.
- Se cuenta con autorización explícita para el cambio del dominio y con el respaldo operativo de GitHub Pages.

### Estado de preparación · 28 de noviembre de 2026

Preparación local. La compilación con Node v22.14.0 y npm 11.6.2 generó 146 archivos. El mayor ocupa 3.419.174 bytes. Pasaron las 186 pruebas, lint y el verificador de `dist`. Vite instalado requiere Node `^20.19.0 || >=22.12.0`. El workflow de GitHub Pages se activa con pushes a `main` o manualmente, usa `lts/*`, realiza `npm ci` y publica `dist`. Su versión de Node es móvil y puede diferir de Pages. La configuración actual de Vite ya sirve para ambos hosts. Chromium abrió directamente las seis rutas hash en el build local. En la portada pública se observó un único script de Web Analytics por documento y en local, ninguno. Quedan pendientes la creación autorizada del proyecto y la validación en Linux sobre Pages, incluida la analítica tras el corte.

### Configuración para crear el proyecto

1. En **Workers & Pages → Create application → Pages → Connect to Git**, autorizar únicamente `jonpineda7/brucatgames`. Usar el plan Free y un proyecto estático, sin Functions.
2. Configurar la tabla siguiente y aplicar desde el primer build la regla por hostname descrita abajo. El asistente puede crear un primer despliegue en el host principal de Pages.
3. En **Settings → Build → Branch control**, desactivar despliegues automáticos de producción y permitir solo la rama de preview `cloudflare-preview`. Una vez autorizada, crear esa rama desde el commit candidato. Usar la URL de commit para QA.
4. Mantener GitHub Pages como origen de `brucatgames.cl`, sin asociar el dominio al proyecto de Cloudflare durante estas pruebas. [Integración con Git](https://developers.cloudflare.com/pages/get-started/git-integration/) · [Control de ramas](https://developers.cloudflare.com/pages/configuration/branch-build-controls/)

| Campo | Valor propuesto |
| --- | --- |
| Framework, raíz y salida | React (Vite), raíz del repositorio, `dist`. Mantener `base: '/'` en Vite. |
| Rama de producción | `main`. El entorno temporal se valida con `cloudflare-preview`. |
| Entorno de build | Pages v3, `NODE_VERSION=22.23.4` y `SKIP_DEPENDENCY_INSTALL=1` en Preview y Production. El pin propuesto corresponde a la versión documentada de Pages y debe confirmarse en el primer build. No se requieren secretos ni variables `VITE_*`. |
| Comando de build | El comando de abajo instala desde `package-lock.json`, compila y valida el artefacto. Registrar `node -v` y `npm -v` en el log. |

[Configuración de build](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Imagen de build](https://developers.cloudflare.com/pages/configuration/build-image/)

```sh
node -v && npm -v && npm ci && npm run build && npm run check:build && printf '%s\n' 'https://:project.pages.dev/*' '  X-Robots-Tag: noindex' > dist/_headers
```

La regla generada protege el host principal `<proyecto>.pages.dev`; Pages añade `X-Robots-Tag: noindex` de forma nativa a los previews de rama y commit. Verificar los tres tipos de URL antes de compartirlos y comprobar que `brucatgames.cl` carezca de esa cabecera tras un futuro corte. Conservar el HTML, robots y sitemap actuales. [Cabeceras de Pages](https://developers.cloudflare.com/pages/configuration/headers/) · [Preview deployments](https://developers.cloudflare.com/pages/configuration/preview-deployments/)

### Diferencias y riesgos a validar

| Área | Comportamiento esperado y riesgo |
| --- | --- |
| Rutas y 404 | Los fragmentos `/#/infantil/…` siguen solicitando `/` y el router los resuelve en el navegador. Conservar el `404.html` raíz, que en Cloudflare desactiva el fallback automático de SPA. Probar la redirección de HTML como `/index.html` y el estado real de rutas físicas y assets inexistentes. Un hash inválido sigue siendo un error de interfaz sobre HTTP 200. |
| Caché y rendimiento | Cloudflare puede aplicar compresión, ETag y cabeceras de caché distintas. Validar HTML y bundles tras dos despliegues consecutivos y descartar referencias a assets de un build anterior. Comparar tiempos y tamaños con la referencia de GitHub Pages. |
| Analítica y almacenamiento | Mantener el snippet manual y la inyección automática de Web Analytics desactivada en Pages y en cualquier regla del dominio que la duplique. El snippet actual solo se activa en el origen canónico. El almacenamiento de partidas del preview queda aislado por origen. Tras el corte al mismo origen HTTPS, comprobar que se conserve el progreso del navegador. |
| DNS, HTTPS y redirecciones | Pages requiere que la zona del dominio raíz esté en Cloudflare. Confirmar delegación, registros de correo y verificación, DNSSEC si aplica, emisión TLS y redirecciones de HTTP y `www`. Un cambio de proveedor DNS amplía el impacto potencial más allá del sitio web. |

[Servicio de archivos](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Web Analytics](https://developers.cloudflare.com/pages/how-to/web-analytics/) · [Dominios personalizados](https://developers.cloudflare.com/pages/configuration/custom-domains/)

### Checklist pendiente en el preview

- [ ] Confirmar SHA, Node/npm, instalación limpia y build exitoso. Verificar consumo Free de 500 builds mensuales, 20.000 archivos y 25 MiB por archivo. [Límites de Pages](https://developers.cloudflare.com/pages/platform/limits/)
- [ ] Comprobar `200` y MIME de portada, robots, sitemap y bundles JS/CSS, más `404` para una ruta física y un asset inexistentes. Revisar `/index.html`, título, canonical, las seis descripciones y `noindex` en host principal, rama y commit.
- [ ] Abrir directamente, recargar y navegar hacia atrás y hacia Inicio desde cada ruta de Memoria Gorila, Gorila Loco, Conecta los Colores, La Última Mordida, Detective BruCat y BruCat Math Adventure. Iniciar una partida de cada uno y probar controles principales, audio y guardado cuando corresponda.
- [ ] Probar móvil y escritorio. Revisar foco, tamaño de pantalla, errores de consola y red, recursos pesados, caché y rendimiento.
- [ ] En una sesión limpia, comprobar cero scripts y envíos al colector de producción en `pages.dev`. Tras un futuro corte, verificar un único script por documento en `brucatgames.cl`, aceptación del envío por el colector y recepción en el panel. Varias métricas de una sesión pueden corresponder al mismo script.

### Reversión del futuro corte DNS

1. Antes del corte autorizado, exportar los registros actuales de la zona, los valores de raíz y `www`, TTL, modo proxy, configuración TLS, reglas de redirección y, si se cambia de proveedor, NS y DS. Registrar el SHA y artefacto funcional de GitHub Pages, conservar su asociación de dominio y acordar responsable, plazo de observación y disparadores de reversión.
2. Si falla únicamente una versión de la aplicación y existe un despliegue de producción previo validado en Pages, revertir desde **Deployments**. Los previews no son destinos de rollback. Si falla TLS, DNS o el servicio y no se puede resolver dentro de la ventana acordada, revertir al origen anterior. [Rollback de Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)
3. Restaurar raíz y `www` según el inventario y revertir las reglas de proxy o redirección del corte. Si se cambió la delegación, coordinar la restitución de NS y DS compatibles con la zona restaurada en el registrador. Mantener los orígenes disponibles durante la propagación.
4. Consultar DNS autoritativo y resolutores públicos, comprobar certificado HTTPS y redirecciones, y repetir el smoke test de portada, recursos, juegos, robots, sitemap y analítica. Registrar la recuperación y conservar la configuración de respaldo hasta cerrar la ventana.

### Fase 2 · Resultado de preparación

- Candidato `90a566e7e09fb6310a4a54f5ef82f9d1f6ff8f84`, coincidente con `origin/main`. La rama remota `cloudflare-preview` todavía no existe. El workflow de GitHub Pages conserva sus disparadores de `main` y ejecución manual.
- Se descargó Node 22.23.4 del sitio oficial y se verificó SHA-256. En una copia limpia del candidato, Node 22.23.4 y npm 10.9.9 completaron `npm ci`, `npm run build` y `npm run check:build` sin credenciales de aplicación. `dist` contiene 147 archivos al generar `_headers`. La regla solo coincide con el host principal de `pages.dev`; las cabeceras reales requieren validación en Cloudflare.
- El navegador de la sesión no pudo abrir el panel de Cloudflare. Quedan pendientes el acceso al panel, la instalación o autorización de la integración oficial de GitHub limitada al repositorio, la creación del proyecto y el checklist completo del preview. Todavía no hay URL, SHA desplegado ni resultado de Cloudflare. Mantener el dominio en GitHub Pages.
