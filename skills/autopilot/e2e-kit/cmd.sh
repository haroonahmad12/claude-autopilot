#!/bin/sh
curl -s --max-time "${T:-300}" -X POST --data-binary @- "http://127.0.0.1:${PORT:-9333}/"
