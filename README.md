# Aura Studio · Exhibición interactiva de productos

Experiencia web interactiva a pantalla completa (`100vw × 100dvh`) construida con **Next.js 16.2.1 (App Router)**, **TypeScript 5.9** estricto y **Tailwind CSS v4**. Permite explorar cuatro dispositivos sobre una mesa de estudio, elevar cada uno mediante video sincronizado sin parpadeos, inspeccionar su ficha técnica con zoom y devolverlo suavemente a la escena con reproducción en reversa a `60 fps`.

## Requisitos

- **Node.js** `>= 20` (probado con `v26.7.0`)
- **npm** (probado con `11.19.0`)

## Cómo abrirlo paso a paso

1. **Clonar y entrar al repositorio:**
   ```bash
   git clone https://github.com/Elvis-Fullstack/imagenes-de-productos.git
   cd imagenes-de-productos
   ```

2. **Instalar las dependencias:**
   ```bash
   npm install
   ```

3. **Iniciar la aplicación:**
   - **Modo desarrollo** (recarga instantánea):
     ```bash
     npm run dev
     ```
   - **Modo producción** (compilado y optimizado):
     ```bash
     npm run build
     npm run start
     ```

4. **Abrir en el navegador:**
   - Visita [http://localhost:3000](http://localhost:3000) en tu navegador favorito.
   - En macOS puedes abrirlo directamente en **Safari** desde la terminal:
     ```bash
     open -a Safari "http://localhost:3000"
     ```

5. **Modo de calibración de zonas interactivas:**
   - Abre [http://localhost:3000/?debug=hotspots](http://localhost:3000/?debug=hotspots) o pulsa el botón **Calibrar** en la barra superior izquierda para ver los límites y coordenadas porcentuales de cada dispositivo.

## Controles e interacciones

- **Previsualización rápida:** pasa el ratón o navega con `Tab` sobre cualquiera de los productos de la mesa o del dock inferior para ver su tarjeta flotante y precargar su video.
- **Elevar dispositivo:** haz clic sobre un producto (o selecciónalo en el dock inferior) para iniciar la animación de elevación.
- **Ficha técnica y zoom:** cuando el producto finaliza la elevación, pulsa **Ver especificaciones** para abrir el panel lateral. En las láminas de alta resolución puedes hacer clic o usar los controles para ampliar (`1.0x`, `1.5x`, `2.1x`) y mover el puntero para inspeccionar detalles.
- **Descender en reversa:** pulsa **Volver a la escena**, **Descender** o la tecla `Escape`. Si seleccionas otro dispositivo desde el dock mientras uno está abierto, ejecutará un retorno acelerado antes de elevar el siguiente.
- **Teclado:** `←` / `→` para cambiar entre productos y `Escape` para cerrar primero la ficha técnica (sin perder el producto elevado) o volver a la mesa.

## Verificación rápida

```bash
npm run typecheck
node --test tests/showcase.test.mjs
```
