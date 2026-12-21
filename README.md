# Príncipe de Brasas · Navidad

Juego de plataformas 2D con 30 habitaciones, dos saltos seguidos, guardianes, cinemáticas de un minuto y batallas online para dos personas.

- **Jugar:** [GitHub Pages](https://nicolasllisovillalba.github.io/plataformas/)
- **Historia:** supera las 30 habitaciones para recibir 200 monedas la primera vez. La partida, las monedas y la skin elegida se guardan en el navegador.
- **Arena online:** pulsa **Buscar rival** para una partida rápida o **Crear sala** para jugar con un amigo. Comparte el código de seis caracteres y tu amigo puede usar **Unirme**. Cada duelo dura como máximo 90 segundos.
- **Skins:** el príncipe clásico y las dos imágenes proporcionadas se pueden equipar gratuitamente en el inicio.

## Controles

Flechas o A/D para moverte. Espacio, W o flecha arriba para saltar dos veces. F o X para disparar. También hay controles táctiles. En la historia, Q cambia de arma, R reintenta y Esc pausa o salta una cinemática.

## Ejecutarlo

Abre `index.html` o visita GitHub Pages. El modo historia es un juego estático que no requiere servidor. Las batallas utilizan conexiones WebRTC mediante la biblioteca PeerJS distribuida bajo licencia MIT y el servicio público de señalización de PeerJS Cloud. Los dos navegadores deben estar conectados a Internet; las redes que bloquean WebRTC pueden impedir una batalla.
