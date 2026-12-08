#!/bin/sh
set -eu
mkdir -p dist
rm -f dist/pdf360-chrome-edge.zip dist/pdf360-google-drive.zip dist/SHA256SUMS
(cd extensions/chrome && zip -q -r ../../dist/pdf360-chrome-edge.zip .)
(cd extensions/google-drive && zip -q -r ../../dist/pdf360-google-drive.zip .)
(cd dist && sha256sum pdf360-chrome-edge.zip pdf360-google-drive.zip > SHA256SUMS)
unzip -t dist/pdf360-chrome-edge.zip
unzip -t dist/pdf360-google-drive.zip
