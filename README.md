# 🥝 KIWIFRAME - Buscador por Imagen o Frame

Una aplicación web moderna para búsqueda inversa de imágenes de anime usando la API de Trace.moe.

## 🚀 Características

- **Búsqueda inversa de imágenes**: Sube un screenshot o frame de anime y encuentra información detallada
- **Carga flexible**: Sube archivos desde tu dispositivo o pega una URL de imagen
- **Recorte dinámico**: Selecciona el área exacta de la imagen que quieres buscar
- **Procesamiento optimizado**: Utiliza Web Workers para procesar imágenes sin bloquear la UI
- **Resultados detallados**: Muestra el anime, capítulo, momento exacto, video preview y más información
- **Interfaz moderna**: UI atractiva y responsive diseñada para una gran experiencia de usuario

## 🛠️ Tecnologías

- **React 18** - Biblioteca de UI
- **Vite** - Build tool y dev server
- **ReactCrop** - Componente de recorte de imágenes
- **Trace.moe API** - API de búsqueda inversa de anime
- **Web Workers** - Procesamiento de imágenes en segundo plano

## 📦 Instalación

1. Clona el repositorio o descarga los archivos
2. Instala las dependencias:

```bash
npm install
```

## 🏃 Ejecución

Para iniciar el servidor de desarrollo:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

Para crear una build de producción:

```bash
npm run build
```

## 📖 Uso

1. **Sube una imagen**: Arrastra y suelta una imagen o haz clic para seleccionar un archivo
2. **O pega una URL**: Introduce la URL de una imagen directamente
3. **Recorta (opcional)**: Selecciona el área específica que quieres buscar
4. **Busca**: Haz clic en "Buscar" y espera los resultados
5. **Explora**: Haz clic en cualquier resultado para ver más detalles

## 🎯 API utilizada

Esta aplicación utiliza la [Trace.moe API](https://trace.moe), que analiza millones de frames de anime para encontrar coincidencias exactas.

## 📝 Notas

- La API de Trace.moe puede tener limitaciones de rate limiting
- Las imágenes se procesan localmente antes de enviarse para optimizar el rendimiento
- La aplicación es completamente cliente-side (no requiere backend)

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

---

Hecho con ❤️ para la comunidad de anime
