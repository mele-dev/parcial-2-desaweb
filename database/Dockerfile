FROM postgres:alpine

ENV LANG es_ES.utf8
ENV TZ=America/Montevideo

# copiamos los scripts de q estan en la carpeta
COPY ./*.sql /docker-entrypoint-initdb.d/