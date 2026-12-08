// Contenido en español de las guías, las novedades y la página de privacidad. build-pages.mjs los convierte en HTML.
// Mismos slugs, fechas y estructura que en.ts.

import type { Content } from './types';

const guides: Content['guides'] = [
  {
    slug: 'tv-setup',
    title: 'Un muro de frecuencia cardiaca en directo en la TV del gimnasio',
    description: 'Dónde poner el portátil, HDMI o envío de pantalla, ajustes de imagen de la TV, cómo evitar que la pantalla se apague y qué tamaño tienen los números desde el fondo de la sala.',
    updated: '2026-12-08',
    body: `
<p>HR Wall funciona en una pestaña de Chrome o Edge. El portátil se comunica con las bandas por Bluetooth y envía la imagen a la TV. Deja bien configuradas estas cinco cosas una vez y, a partir de ahí, cada clase son dos clics.</p>

<h2>1. Pon el portátil en la sala, no detrás de una pared</h2>
<p>Las bandas Bluetooth emiten con muy poca potencia, y los cuerpos y las paredes bloquean la señal con facilidad. Un portátil en una estantería del despacho del fondo perderá bandas que funcionan bien desde la parte delantera de la sala. Colócalo cerca del centro del espacio, a la altura del pecho o más arriba, con línea directa hacia donde se entrena. Si un carril sigue diciendo Reconectando mientras el atleta está en el otro extremo, mueve el portátil antes de culpar a la banda.</p>

<h2>2. HDMI si puedes, envío de pantalla si no queda otra</h2>
<p>Un cable HDMI es la conexión más fiable. Enviar la pestaña a la TV también funciona, y el retraso que añade importa poco porque las bandas mandan más o menos una lectura por segundo. Si envías la pantalla, comprueba que el portátil no pause la pestaña al cerrar la tapa. Lo más sencillo: tapa abierta, cargador enchufado y salida HDMI.</p>
<p>En un portátil Mac o Windows, elige <strong>duplicar</strong> si también quieres ver el muro en el portátil, o <strong>extender</strong> y arrastra la ventana a la TV. Luego pulsa <kbd>F</kbd> en HR Wall para la pantalla completa. Los botones desaparecen tras tres segundos sin mover el cursor.</p>

<h2>3. Ajusta la imagen de la TV una vez</h2>
<ul>
  <li>Pon la entrada de la TV en modo <strong>PC</strong> o <strong>Juego</strong>. Los modos de cine suelen ampliar un poco la imagen, y eso recorta el reloj y los bordes de cada carril.</li>
  <li>Desactiva el suavizado de movimiento. Emborrona los números cuando cambian.</li>
  <li>Usa en el portátil la resolución nativa de la TV, normalmente 1920 por 1080 o 3840 por 2160.</li>
</ul>

<h2>4. Evita que la pantalla se apague</h2>
<p>Mientras hay una clase en curso, HR Wall pide al navegador que mantenga la pantalla encendida. Algunos portátiles aun así la atenúan con batería o cuando entra en juego un ajuste de energía. Enchufa el cargador y configura la pantalla para que no se suspenda nunca mientras esté enchufado. Si el bloqueo de suspensión falla, HR Wall te avisa una vez con un mensaje.</p>

<h2>5. Compruébalo desde el fondo de la sala</h2>
<p>Estos son los tamaños de texto que usa el muro en una pantalla de 1920 por 1080 a pantalla completa, medidos en Chrome:</p>
<table>
  <thead><tr><th scope="col">En pantalla</th><th scope="col">4 atletas</th><th scope="col">6 atletas</th></tr></thead>
  <tbody>
    <tr><th scope="row">Frecuencia cardiaca</th><td>151 px</td><td>123 px</td></tr>
    <tr><th scope="row">Nombre</th><td>73 px</td><td>49 px</td></tr>
    <tr><th scope="row">Zona y % de la máxima</th><td>57 px</td><td>39 px</td></tr>
    <tr><th scope="row">Minutos en Z3 o más</th><td>73 px</td><td>53 px</td></tr>
  </tbody>
</table>
<p>Una TV de 55 pulgadas en 16:9 mide unos 1218 mm de ancho, así que cada píxel de una imagen de 1920 de ancho mide unos 0.63 mm. La frecuencia cardiaca usa un tamaño de fuente de 151 px. En las fuentes del sistema, las cifras miden alrededor del 70% del tamaño de fuente, así que tienen unos 105 px de alto, es decir, unos 67 mm. Es el número que la gente mira de reojo en mitad de una serie. Los nombres y las etiquetas de zona son más pequeños, así que ponte donde entrena tu atleta más alejado y comprueba que se leen. Si no, usa una TV más grande o menos atletas por pantalla.</p>

<h2>Antes de la primera clase</h2>
<ol>
  <li>Abre <a href="/es/">la página de inicio</a> en ese portátil y haz la comprobación del portátil.</li>
  <li>Empareja tu propia banda y camina hasta cada esquina de la sala.</li>
  <li>Pon <a href="/app/?demo&lang=es">la demo</a> en la TV durante un minuto para revisar la imagen.</li>
</ol>
`,
  },
  {
    slug: 'heart-rate-zones-for-hiit',
    title: 'Zonas de frecuencia cardiaca para HIIT y clases en grupo',
    description: 'El modelo de cinco zonas que usa HR Wall, cómo se estima la FC máxima, por qué la fórmula por edad puede fallar en una persona y cómo leer el muro durante los intervalos.',
    updated: '2026-12-08',
    body: `
<p>Una zona es un rango de frecuencia cardiaca expresado como porcentaje de la máxima de cada persona. Las zonas permiten que alguien de 25 años y alguien de 60 trabajen al mismo esfuerzo relativo aunque muestren números distintos. HR Wall usa un modelo habitual de cinco zonas.</p>

<table>
  <thead><tr><th scope="col">Zona</th><th scope="col">% de la FC máxima</th><th scope="col">Cómo se suele sentir</th></tr></thead>
  <tbody>
    <tr><th scope="row"><span class="zchip z1">Z1</span> Calentamiento</th><td>50 a 59%</td><td>Movimiento suave, se puede conversar con normalidad</td></tr>
    <tr><th scope="row"><span class="zchip z2">Z2</span> Suave</th><td>60 a 69%</td><td>Ritmo constante, se puede hablar con frases completas</td></tr>
    <tr><th scope="row"><span class="zchip z3">Z3</span> Aeróbica</th><td>70 a 79%</td><td>Esfuerzo notable, frases cortas</td></tr>
    <tr><th scope="row"><span class="zchip z4">Z4</span> Umbral</th><td>80 a 89%</td><td>Duro, unas pocas palabras seguidas</td></tr>
    <tr><th scope="row"><span class="zchip z5">Z5</span> Máxima</th><td>90% o más</td><td>Al máximo, de unos segundos a uno o dos minutos</td></tr>
  </tbody>
</table>
<p>Por debajo del 50% el carril muestra Reposo. La columna de sensaciones es una guía aproximada que varía según la persona y su forma física. No es una prueba.</p>

<h2>De dónde sale la FC máxima</h2>
<p>Si solo introduces la edad, HR Wall estima la FC máxima con la fórmula de Tanaka: 208 menos 0.7 por la edad. Tanaka, Monahan y Seals la publicaron en 2001 en el Journal of the American College of Cardiology tras combinar muchos estudios, y vieron que se ajustaba mejor a los valores medidos que la antigua fórmula de 220 menos la edad.</p>
<p>Cualquier fórmula por edad describe una media. En una persona concreta puede desviarse mucho hacia arriba o hacia abajo. Si un atleta tiene una máxima de una prueba exigente reciente o de una competición, escríbela en FC máx. en su carril. Un dato real siempre es mejor que la fórmula.</p>
<p>Señales de que la estimación no encaja con alguien: pasa intervalos enteros en Z5 y sigue hablando, o nunca pasa de Z3 aunque se nota que lo está dando todo. Pregúntale y ajusta su máxima.</p>

<h2>Cómo leer el muro durante los intervalos</h2>
<ul>
  <li><strong>La frecuencia cardiaca va por detrás del esfuerzo.</strong> Al empezar un intervalo duro, el número tarda en subir. En un intervalo de 20 segundos puede llegar al pico cuando el trabajo ya ha terminado. Valora los intervalos cortos por el pico, no por el número que ves al dar la salida.</li>
  <li><strong>Los intervalos de trabajo</strong> en la mayoría de formatos HIIT buscan Z4 y Z5. Si todo el mundo se queda en Z3, el trabajo es demasiado corto, el descanso demasiado largo o el esfuerzo demasiado bajo.</li>
  <li><strong>La recuperación dice mucho de la forma física.</strong> Lo rápido que baja un carril de Z5 a Z3 durante el descanso suele mejorar a medida que la persona está más en forma. Observa al mismo cliente durante unas semanas.</li>
  <li><strong>El marcador de la barra</strong> muestra en qué punto exacto de su zona está cada persona. Un marcador en el borde derecho de Z4 está a un empujón de Z5.</li>
</ul>

<h2>Minutos en Z3 o más</h2>
<p>El número grande a la derecha de cada carril cuenta los minutos en las zonas 3, 4 y 5 mientras corre el reloj de la clase. Es un número que los clientes entienden y quieren superar. El resumen al final de la clase ordena a las personas por este número y muestra los minutos en cada zona.</p>
<p>HR Wall es una pantalla de entrenamiento, no un dispositivo médico. Las zonas son una guía, y nadie debe forzar hasta Z5 si su médico se lo desaconseja.</p>
`,
  },
  {
    slug: 'pair-bluetooth-heart-rate-strap',
    title: 'Cómo solucionar el emparejamiento de bandas de frecuencia cardiaca Bluetooth en Chrome',
    description: 'Una banda que no aparece en la lista, que conecta y se desconecta, o que desaparece al recargar. Soluciones por síntoma para bandas Polar, Wahoo, Garmin y Coospo en Chrome o Edge.',
    updated: '2026-12-08',
    body: `
<p>HR Wall usa Web Bluetooth, que funciona en Chrome y Edge en Windows, macOS, Linux y ChromeOS. No funciona en Safari ni en ningún navegador de iPhone o iPad. La mayoría de los problemas de emparejamiento son uno de estos cinco.</p>

<h2>La banda no aparece en la lista de Chrome</h2>
<ol>
  <li><strong>Despierta la banda.</strong> La mayoría de las bandas pectorales solo se encienden cuando los electrodos tocan piel húmeda. Humedece los electrodos, ponte la banda y espera diez segundos.</li>
  <li><strong>Libérala de otras apps.</strong> Muchas bandas solo aceptan una conexión Bluetooth a la vez. Si el teléfono del atleta tiene abierta Strava, Zwift, Peloton o la app de la marca, puede que la banda esté ocupada. Cierra la app o desactiva el Bluetooth del teléfono. La Polar H10 admite dos conexiones, así que normalmente aparece de todos modos.</li>
  <li><strong>Comprueba que use Bluetooth.</strong> Las bandas que solo usan ANT+ nunca aparecen en un navegador. Las Garmin HRM-Dual y HRM-Pro usan los dos; HR Wall usa la parte Bluetooth.</li>
  <li><strong>Revisa el portátil.</strong> Bluetooth tiene que estar activado y Chrome necesita permiso para usarlo. En macOS, mira en Configuración del Sistema, en Privacidad y seguridad, Bluetooth. Haz la comprobación del portátil en la página de inicio para ver qué indica el navegador.</li>
</ol>

<h2>Conecta y luego se desconecta una y otra vez</h2>
<ul>
  <li><strong>Distancia y cuerpos.</strong> Acerca el portátil a donde se entrena, a la altura del pecho. Consulta <a href="/es/guides/tv-setup/">la guía de configuración de la TV</a>.</li>
  <li><strong>Contacto seco.</strong> Si el carril dice Revisa el contacto de la banda, la banda está puesta pero no puede leer el latido. Humedece los electrodos y aprieta un poco la banda.</li>
  <li><strong>El portátil está en su límite.</strong> Cada chip Bluetooth admite un número limitado de conexiones. Los casos publicados lo sitúan entre unas 4 y 7: <a href="https://learn.microsoft.com/en-us/answers/questions/452987/how-many-ble-bonding-connection-are-supported-by-w">Microsoft Q&amp;A</a> para Windows, un <a href="https://github.com/orgs/espruino/discussions/1966">hilo de Espruino</a> y la <a href="https://github.com/WebBluetoothCG/web-bluetooth/issues/342">incidencia abierta en la especificación de Web Bluetooth</a>. En Windows, las bandas de más pueden dejar de actualizarse sin mostrar ningún error. Si la que falla es la última banda que añadiste, probablemente has encontrado el techo de tu portátil. HR Wall te avisa cuando una banda nueva no consigue conectar y ya hay 4 o más en el muro.</li>
</ul>
<p>Cuando una banda se desconecta, HR Wall sigue reintentando solo, con esperas cada vez más largas, y nunca se rinde. Tras un minuto más o menos sin datos, el carril dice Perdida y puedes hacer clic para reintentar al momento o quitarla.</p>

<h2>Todo desaparece al recargar</h2>
<p>Chrome olvida qué bandas puede usar una página al recargarla, salvo que esté activado el permiso experimental para recordar dispositivos. Haz clic en Añadir banda y vuelve a elegir cada una. Los nombres, las edades, los pesos y las FC máximas se recuperan solos, porque HR Wall los guarda en el portátil para cada banda.</p>

<h2>El nombre de la lista no es el del atleta</h2>
<p>Chrome muestra el nombre propio de la banda, por ejemplo Polar H10 6A7B8C9D. Los últimos dígitos vienen impresos en el sensor. Escribe el nombre del atleta en la funda de la banda, o ponle nombre al carril una vez y HR Wall lo recordará para esa banda.</p>

<h2>Notas por marca</h2>
<table>
  <thead><tr><th scope="col">Banda</th><th scope="col">Qué debes saber</th></tr></thead>
  <tbody>
    <tr><th scope="row">Polar H9, H10</th><td>Frecuencia cardiaca Bluetooth estándar. Polar indica que la H10 acepta dos conexiones Bluetooth a la vez, así que una app del teléfono y HR Wall deberían poder leerla al mismo tiempo.</td></tr>
    <tr><th scope="row">Wahoo TICKR</th><td>Frecuencia cardiaca Bluetooth estándar. Las luces del sensor indican que está despierta.</td></tr>
    <tr><th scope="row">Garmin HRM-Dual, HRM-Pro</th><td>Elige la entrada Bluetooth. ANT+ no es visible para un navegador.</td></tr>
    <tr><th scope="row">Coospo y otras bandas económicas</th><td>Normalmente usan frecuencia cardiaca Bluetooth estándar. Si funciona con Zwift por Bluetooth, es muy probable que funcione aquí.</td></tr>
  </tbody>
</table>
<p>Estas notas se basan en que cada banda usa el perfil estándar Bluetooth Heart Rate y en las especificaciones de cada fabricante. Todavía no se ha probado ninguna de estas bandas en HR Wall, así que empareja una antes de planificar una clase con ella.</p>
`,
  },
  {
    slug: 'pulses-myzone-alternative',
    title: 'HR Wall, Pulses, Myzone y Polar Club comparados',
    description: 'Una comparación honesta de pantallas de frecuencia cardiaca en grupo para gimnasios pequeños y entrenadores: qué necesita cada una, cuánto cuesta y cuándo HR Wall no es la opción adecuada.',
    updated: '2026-12-08',
    body: `
<p>Todas estas herramientas muestran la frecuencia cardiaca de un grupo en una pantalla. Se diferencian en el hardware que necesitan, cuántas personas admiten y quién paga. Los precios se consultaron en la página de cada proveedor en diciembre de 2026 y pueden cambiar: <a href="https://www.getpulsesapp.com/pricing">precios de Pulses</a>, la <a href="https://apps.apple.com/us/app/pulses-group-heart-rate/id6504866987">ficha de Pulses en el App Store</a>, <a href="https://www.polar.com/en/club">Polar Club</a> y <a href="https://www.myzone.org/">Myzone</a>.</p>

<table class="compare">
  <thead><tr><th scope="col"></th><th scope="col">HR Wall</th><th scope="col">Pulses</th><th scope="col">Myzone</th><th scope="col">Polar Club</th></tr></thead>
  <tbody>
    <tr><th scope="row">Funciona en</th><td>Chrome o Edge en un portátil</td><td>App de iPhone o iPad</td><td>App de Myzone y consola del club</td><td>App de Polar Club para iPad, enviada a una pantalla</td></tr>
    <tr><th scope="row">Bandas</th><td>Cualquier banda Bluetooth estándar</td><td>Bandas Bluetooth</td><td>Bandas Myzone</td><td>Sensores Polar</td></tr>
    <tr><th scope="row">Tamaño del grupo</th><td>Unas 4 a 7 por portátil</td><td>Hasta 20</td><td>Todo un club</td><td>Hasta 90</td></tr>
    <tr><th scope="row">Precio para empezar</th><td>Gratis para 4, Pro US$39 al año</td><td>US$149.99 al año en EE. UU.</td><td>Bandas más cuotas del club, presupuesto por club</td><td>Suscripción tras una prueba de 30 días, precio indicado al registrarte</td></tr>
    <tr><th scope="row">App para socios</th><td>No</td><td>No</td><td>Sí</td><td>Sí</td></tr>
    <tr><th scope="row">Los datos salen de la sala</th><td>No, se quedan en el portátil</td><td>Consulta al proveedor</td><td>Sí, cuentas en la nube</td><td>Sí, cuentas en la nube</td></tr>
  </tbody>
</table>

<h2>Cuándo encaja HR Wall</h2>
<ul>
  <li>Eres entrenador o tienes un estudio pequeño, con pocos clientes a la vez y un portátil ya conectado a una TV.</li>
  <li>Tus clientes tienen bandas de marcas distintas, o tú tienes unas cuantas baratas.</li>
  <li>Quieres probar una pantalla de frecuencia cardiaca esta semana sin contrato ni cuenta.</li>
</ul>

<h2>Cuándo es mejor otra opción</h2>
<ul>
  <li><strong>Clases de 10 personas o más todos los días.</strong> El Bluetooth de un portátil no aguanta tantas bandas. Pulses en un iPad admite hasta 20, y los sistemas para clubes usan receptores ANT+ pensados para salas grandes.</li>
  <li><strong>Solo tienes dispositivos Apple.</strong> Web Bluetooth no funciona en iPhone ni en iPad. Pulses está hecho para ese caso.</li>
  <li><strong>Quieres que los socios registren sus entrenamientos entre visitas.</strong> Myzone y Polar Club dan a cada socio una app y un historial. HR Wall no tiene nada de eso, a propósito.</li>
  <li><strong>Colegios que necesitan informes por alumno en muchas clases.</strong> Los productos de Polar para educación están pensados para eso.</li>
</ul>

<h2>Lo que HR Wall hace y los demás no</h2>
<p>Funciona en una pestaña del navegador, así que no hay nada que instalar en el portátil de recepción. Mezcla marcas de bandas. La frecuencia cardiaca nunca sale del portátil y no hay cuentas. El resumen al final de la clase es un CSV y una imagen que puedes mandar al grupo.</p>
`,
  },
  {
    slug: 'how-the-numbers-work',
    title: 'Cómo calcula HR Wall las zonas, los minutos y las calorías',
    description: 'Las fórmulas exactas detrás del % de la máxima, las zonas, los minutos en cada zona y las calorías, con sus fuentes y los límites de cada una.',
    updated: '2026-12-08',
    body: `
<p>Cada número del muro sale de la frecuencia cardiaca, el perfil del atleta y el reloj de la clase. No se envía nada a ningún servidor. Esta página recoge las reglas exactas, para que un entrenador pueda explicarle los números a un cliente.</p>

<h2>Frecuencia cardiaca</h2>
<p>La banda envía una medición Bluetooth Heart Rate Measurement, la característica 0x2A37, aproximadamente una vez por segundo. HR Wall lee de ella la frecuencia cardiaca de 8 o 16 bits, los bits de contacto con la piel, el campo de energía y los intervalos RR. Las lecturas por debajo de 25 o por encima de 250 bpm se descartan como ruido. Si no llega ninguna lectura en 5 segundos, el carril muestra Sin señal en lugar de un número congelado.</p>

<h2>FC máxima</h2>
<p>Si en el carril hay una máxima de prueba, se usa esa. Si no, HR Wall usa Tanaka et al. 2001: <code>max = 208 - 0.7 x age</code>, redondeado. Sin edad, asume 190 bpm, así que conviene indicarla.</p>

<h2>% de la máxima y zona</h2>
<p><code>% of max = floor(heart rate / max x 100)</code>. Redondea hacia abajo para que el porcentaje nunca contradiga la zona: 89.6% se muestra como 89 y se queda en la zona 4. Las zonas empiezan en 50, 60, 70, 80 y 90%.</p>

<h2>Minutos en cada zona</h2>
<p>El tiempo solo cuenta mientras corre el reloj de la clase. El tiempo entre dos lecturas se asigna a la zona de la primera. Un hueco de más de 5 segundos no se cuenta, así que una banda que se desconecta un minuto no le suma un minuto a nadie. Al pausar el reloj o cuando una banda se reconecta, el conteo empieza un tramo nuevo. <strong>Minutos en Z3 o más</strong> es la suma de las zonas 3, 4 y 5.</p>

<h2>Calorías</h2>
<p>Las calorías usan las ecuaciones basadas en frecuencia cardiaca de Keytel et al., 2005, publicadas en el Journal of Sports Sciences. Por minuto:</p>
<ul>
  <li>Hombres: <code>(-55.0969 + 0.6309 x HR + 0.1988 x weight kg + 0.2017 x age) / 4.184</code></li>
  <li>Mujeres: <code>(-20.4022 + 0.4472 x HR - 0.1263 x weight kg + 0.074 x age) / 4.184</code></li>
</ul>
<p>Si el sexo no está indicado, HR Wall hace la media de las dos. Si falta la edad o el peso, asume 35 años y 70 kg, y el carril pone un ~ delante del número para indicar que es aproximado. Por debajo de la zona 1 cuenta 0, porque la ecuación se ajustó con datos de ejercicio y sobreestima en reposo.</p>
<p>Las estimaciones de calorías por frecuencia cardiaca pueden desviarse bastante en una persona concreta. Úsalas para comparar una clase con la siguiente en el mismo cliente, no como una medición.</p>

<h2>Media y pico</h2>
<p>La frecuencia cardiaca media del resumen es la media ponderada por tiempo sobre los segundos contados. El pico es la lectura aceptada más alta mientras corría el reloj.</p>

<h2>Modo demo</h2>
<p>Los atletas de la demo son simulados. La demo genera paquetes 0x2A37 reales y los pasa por el mismo analizador que una banda real, así que pone a prueba el mismo código. Todo lo que sale del modo demo va marcado como DEMO, también el CSV y la imagen.</p>
<p>El código está abierto en <a href="https://github.com/zyziyun/hr-wall">GitHub</a>. Los cálculos están en <code>src/core/hr/zones.ts</code> y <code>src/core/hr/session.ts</code>, con pruebas unitarias para cada regla.</p>
`,
  },
];

const changelog: Content['changelog'] = [
  {
    date: '2026-12-08',
    title: 'Cuatro idiomas y un nuevo sistema de colores',
    items: [
      'El sitio y el muro ya están disponibles en inglés, chino, francés y español. Elige un idioma en la parte superior de cualquier página y se recordará tu elección.',
      'Los colores salen de las escalas de Radix Colors, con el contraste verificado con pruebas automáticas para que todo el texto y los botones cumplan WCAG.',
      'La lectura de la frecuencia cardiaca, el cálculo de zonas y todos los textos están ahora en un módulo central sin código de navegador, listo para una futura app de iPhone y iPad.',
      'Los carriles se adaptan a la pantalla: los nombres largos se reducen en lugar de cortarse a mitad de palabra, y la frecuencia cardiaca ya no se monta sobre el nombre de la zona.',
    ],
  },
  {
    date: '2026-12-08',
    title: 'Un muro pensado para la TV',
    items: [
      'Nuevo diseño de carriles: una fila por atleta con inicial, frecuencia cardiaca, zona, una barra de Z1 a Z5 con marcador y los minutos en cada zona.',
      'El texto se adapta a la pantalla. A 1920 por 1080 con 4 atletas, la frecuencia cardiaca mide 151 px y los nombres 73 px.',
      'La vista de clasificación del menú ordena los carriles por minutos en Z3 o más.',
      'El resumen ahora es una tarjeta por atleta con minutos por zona, media, pico y calorías, ordenadas por esfuerzo.',
      'En teléfonos se ven tarjetas apiladas con todos los números visibles.',
      'Cinco guías: configuración de la TV, zonas para HIIT, soluciones de emparejamiento, una comparación honesta y cómo funcionan los números.',
    ],
  },
  {
    date: '2026-12-08',
    title: 'Primera versión',
    items: [
      'Empareja bandas de frecuencia cardiaca Bluetooth estándar en Chrome o Edge y muéstralas en la TV.',
      'Zonas según la edad o una máxima de prueba, minutos por zona y estimación de calorías.',
      'Las bandas que se desconectan se reconectan solas.',
      'CSV e imagen de resumen al final de la clase. Modo demo, marcado en todas partes.',
      'Gratis para 4 atletas. Pro añade marca personalizada, historial y sin límite.',
    ],
  },
];

const privacy = `
    <h2>En pocas palabras</h2>
    <p>Los datos de frecuencia cardiaca van de la banda a tu navegador y se quedan en ese portátil. HR Wall no tiene cuentas ni ningún servidor que reciba frecuencias cardiacas, nombres o sesiones.</p>
    <h2>Qué se guarda en tu portátil</h2>
    <ul>
      <li>Los nombres, edades, pesos, sexo y FC máxima que escribes para cada banda, guardados junto con el identificador Bluetooth y el modelo de la banda, para que se recuperen en la siguiente clase.</li>
      <li>La configuración de tu temporizador de intervalos.</li>
      <li>Tu clave de licencia Pro y tu marca, si usas Pro.</li>
      <li>Los resúmenes de sesión, si usas el historial de Pro.</li>
    </ul>
    <p>Todo se guarda en el almacenamiento local del navegador para este sitio. Si borras los datos del sitio en Chrome o Edge, se elimina. Las exportaciones CSV e imagen son archivos que descargas y controlas tú.</p>
    <h2>Bluetooth</h2>
    <p>Chrome muestra su propio selector antes de que el sitio pueda comunicarse con cualquier banda. HR Wall solo pide el servicio de frecuencia cardiaca y, cuando está disponible, el nivel de batería. No puede ver otros dispositivos Bluetooth.</p>
    <h2>Analítica</h2>
    <p>Si la analítica está activada, el sitio usa Plausible, que no usa cookies ni recoge datos personales. Cuenta visitas a páginas y algunos eventos como "demo iniciada" o "sesión terminada", con el número de atletas y de minutos. Nunca nombres ni frecuencias cardiacas.</p>
    <h2>Alojamiento</h2>
    <p>El sitio está alojado en Vercel. Como cualquier proveedor de alojamiento, Vercel guarda registros breves de las solicitudes que incluyen direcciones IP y tipo de navegador. Esos registros nunca contienen frecuencias cardiacas ni nombres, porque la página nunca los envía.</p>
    <h2>Anuncios</h2>
    <p>La página principal tiene un espacio publicitario que hoy está desactivado. Si se activa, Google AdSense puede poner cookies en la página principal para mostrar y medir anuncios, según lo descrito en la política de privacidad de Google. Los anuncios nunca aparecen en el muro.</p>
    <h2>Pagos</h2>
    <p>Pro se paga a través de PayPal. PayPal gestiona el pago y comparte tu correo electrónico con el vendedor para que se te pueda enviar una clave de licencia. Los datos de tu tarjeta nunca llegan a HR Wall.</p>
    <h2>Datos de salud</h2>
    <p>HR Wall no es un dispositivo médico. Si entrenas a menores, consigue el consentimiento de los padres o del colegio antes de introducir nombres, y plantéate usar solo nombres de pila o números.</p>
    <h2>Contacto</h2>
    <p>Preguntas: abre una incidencia en <a href="https://github.com/zyziyun/hr-wall/issues">GitHub</a>.</p>
`;

export const content: Content = { guides, changelog, privacy, privacyUpdated: '2026-12-08' };
