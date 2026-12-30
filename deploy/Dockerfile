# Build from the project root: docker build -f deploy/Dockerfile -t mahila-sabha .
FROM python:3.12-slim
WORKDIR /app
COPY extract.py server.py ./
COPY data/REPRESENTATIVE.csv ./data/
COPY public/ ./public/
RUN mkdir -p /app/var && chown -R 65532:65532 /app
USER 65532:65532
ENV PRODUCTION=1 PORT=8000 HOST=0.0.0.0 DB_PATH=/app/var/app.db
VOLUME /app/var
EXPOSE 8000
CMD ["python3", "server.py"]
