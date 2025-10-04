# 👁️ Detector de Ojos - Drowsiness Detection

Una aplicación web que utiliza inteligencia artificial para detectar cuando los ojos están cerrados y reproducir una alerta sonora para prevenir la somnolencia.

## 🚀 Características

- **Detección en tiempo real**: Utiliza el modelo de Teachable Machine para detectar ojos abiertos y cerrados
- **Alerta sonora**: Reproduce un sonido fuerte cuando detecta ojos cerrados
- **Interfaz moderna**: Diseño responsivo y fácil de usar
- **Controles personalizables**: Ajusta la sensibilidad y habilita/deshabilita el sonido
- **Estadísticas**: Muestra contador de veces que se cerraron los ojos y tiempo total
- **Sin dependencias externas**: Funciona completamente en el navegador

## 📋 Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- Cámara web
- Permisos para acceder a la cámara
- Conexión a internet (para cargar el modelo de IA)

## 🛠️ Instalación y Uso

1. **Descarga los archivos**:
   - `index.html`
   - `styles.css`
   - `script.js`
   - `alert-sound.js`

2. **Abre la aplicación**:
   - Abre el archivo `index.html` en tu navegador web
   - O sirve los archivos desde un servidor web local

3. **Configuración inicial**:
   - Permite el acceso a la cámara cuando se solicite
   - Haz clic en "Iniciar Detección"
   - Ajusta la sensibilidad según tus necesidades

4. **Uso**:
   - La aplicación detectará automáticamente tus ojos
   - Cuando detecte ojos cerrados, reproducirá una alerta sonora
   - Puedes ajustar la sensibilidad y desactivar el sonido si es necesario

## ⚙️ Configuración

### Sensibilidad
- **Baja (0.1-0.3)**: Más sensible, detecta parpadeos rápidos
- **Media (0.4-0.6)**: Equilibrio entre precisión y sensibilidad
- **Alta (0.7-1.0)**: Menos sensible, solo detecta cierres prolongados

### Sonido
- Puedes activar/desactivar las alertas sonoras
- Usa el botón "Probar Sonido" para verificar que funciona
- El sonido se genera usando Web Audio API (no requiere archivos externos)

## 🔧 Personalización

### Cambiar el modelo de IA
Para usar tu propio modelo de Teachable Machine:

1. Entrena tu modelo en [Teachable Machine](https://teachablemachine.withgoogle.com/)
2. Actualiza la URL en `script.js`:
   ```javascript
   const modelURL = 'URL_DE_TU_MODELO/model.json';
   const metadataURL = 'URL_DE_TU_MODELO/metadata.json';
   ```

### Agregar archivo de sonido personalizado
1. Coloca tu archivo de audio en la carpeta del proyecto
2. Actualiza el elemento `<audio>` en `index.html`:
   ```html
   <audio id="alertSound" preload="auto">
       <source src="tu-archivo.mp3" type="audio/mpeg">
   </audio>
   ```

## 🐛 Solución de Problemas

### La cámara no funciona
- Verifica que tengas permisos para acceder a la cámara
- Asegúrate de que no haya otras aplicaciones usando la cámara
- Prueba en un navegador diferente

### El modelo no carga
- Verifica tu conexión a internet
- El modelo se carga desde los servidores de Teachable Machine
- Si el problema persiste, intenta recargar la página

### No se reproduce el sonido
- Verifica que el sonido esté habilitado en tu navegador
- Haz clic en "Probar Sonido" para verificar
- Algunos navegadores requieren interacción del usuario antes de reproducir audio

## 📱 Compatibilidad

- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+
- ✅ Dispositivos móviles (iOS/Android)

## 🔒 Privacidad

- **No se almacenan datos**: Toda la detección se realiza localmente en tu navegador
- **No se envían imágenes**: La cámara solo se usa para detección en tiempo real
- **Sin cookies**: La aplicación no utiliza cookies ni tracking

## 🤝 Contribuciones

¡Las contribuciones son bienvenidas! Puedes:
- Reportar bugs
- Sugerir nuevas características
- Mejorar el código
- Añadir documentación

## 📄 Licencia

Este proyecto es de código abierto. Úsalo libremente para proyectos personales y educativos.

## 🙏 Agradecimientos

- [Teachable Machine](https://teachablemachine.withgoogle.com/) por la plataforma de IA
- [TensorFlow.js](https://www.tensorflow.org/js) por el framework de machine learning
- La comunidad de desarrolladores web por las herramientas y recursos

---

**⚠️ Advertencia**: Esta aplicación es para fines educativos y de demostración. No debe usarse como sustituto de medidas de seguridad reales en situaciones que requieran vigilancia constante.
