#!/usr/bin/env bash

set -Eeuo pipefail

CERTIFICATE_DIR="/home/ubuntu/cloudops-tls"
HOST="${1:-}"

if [[ -z "$HOST" ]]; then
  echo "Usage: $0 <public-ip-or-hostname>" >&2
  exit 1
fi

if ! command -v openssl >/dev/null 2>&1; then
  echo "openssl is required to generate the certificate." >&2
  exit 1
fi

if [[ "$HOST" =~ ^([0-9]{1,3}\.){3}[0-9]{1,3}$ ]]; then
  SUBJECT_ALT_NAME="IP:${HOST}"
else
  SUBJECT_ALT_NAME="DNS:${HOST}"
fi

install -d -o ubuntu -g ubuntu -m 700 "$CERTIFICATE_DIR"

openssl req -x509 -newkey rsa:4096 -sha256 -nodes \
  -keyout "$CERTIFICATE_DIR/tls.key" \
  -out "$CERTIFICATE_DIR/tls.crt" \
  -days 365 \
  -subj "/CN=${HOST}" \
  -addext "subjectAltName=${SUBJECT_ALT_NAME}"

chown ubuntu:ubuntu "$CERTIFICATE_DIR/tls.key" "$CERTIFICATE_DIR/tls.crt"
chmod 600 "$CERTIFICATE_DIR/tls.key"
chmod 644 "$CERTIFICATE_DIR/tls.crt"

echo "Created a self-signed certificate for ${HOST} in ${CERTIFICATE_DIR}."
