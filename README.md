# Príncipe de Brasas · Navidad

Juego de plataformas 2D con 30 habitaciones, dos saltos seguidos, guardianes, cinemáticas de un minuto y batallas online para dos personas.

- **Jugar:** [GitHub Pages](https://nicolasllisovillalba.github.io/plataformas/)
- **Historia:** supera las 30 habitaciones para recibir 200 monedas la primera vez. La partida, las monedas y la skin elegida se guardan en el navegador.
- **Arena online:** pulsa **Buscar rival** para una partida rápida o **Crear sala** para jugar con un amigo. Comparte el código de seis caracteres para que pueda unirse. Si la búsqueda rápida llega a 10 segundos, empieza un entrenamiento contra un rival automático.
- **Rondas y monedas:** cada duelo consta de cinco rondas de hasta 40 segundos. Al ganar un duelo recibes 10 monedas. Al perder se descuentan 7, con un mínimo de 0 en el saldo. El empate no cambia el saldo. Las mismas reglas se aplican en práctica.
- **Skins:** el príncipe clásico usa Brasas. Andrea combate con puños y patadas y cuesta 100 monedas. Halfbloodwiz cuesta 200 monedas y encadena un corte, un revés y una estocada de mayor alcance.

## Controles

Flechas o A/D para moverte. Espacio, W o flecha arriba para el doble salto. F o X para atacar. También hay controles táctiles. En la historia, Q cambia el siguiente ataque de Andrea, R reintenta y Esc pausa o salta una cinemática.

## Ejecutarlo

Abre `index.html` o visita GitHub Pages. El modo historia es un juego estático que no requiere servidor. Las batallas utilizan conexiones WebRTC mediante la biblioteca PeerJS distribuida bajo licencia MIT y el servicio público de señalización de PeerJS Cloud. Los dos navegadores deben estar conectados a Internet; las redes que bloquean WebRTC pueden impedir una batalla.
