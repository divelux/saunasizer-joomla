#!/bin/sh
# Builds dist/mod_saunasizer-<version>.zip from mod_saunasizer/ and writes its sha256 into updates.xml.
set -e
cd "$(dirname "$0")"
V=$(sed -n 's:.*<version>\(.*\)</version>.*:\1:p' mod_saunasizer/mod_saunasizer.xml | head -1)
Z=dist/mod_saunasizer-$V.zip
mkdir -p dist
rm -f "$Z"
(cd mod_saunasizer && zip -qr -X "../$Z" . -x '.*')
S=$(sha256sum "$Z" | cut -d' ' -f1)
sed -i "s:<sha256>.*</sha256>:<sha256>$S</sha256>:" updates.xml
echo "$Z $S"
